"use client";

import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { Snowflake } from "lucide-react";

/**
 * Winter theme: light falling snow across the whole site, with a simple
 * on/off toggle (default on). About a third of the flakes are hexagonal
 * snow crystals mixed in among the round ones. No accumulated snow
 * anywhere; the existing design, colors, and layout are unchanged.
 */
const WinterThemeContext = createContext(true);

export function WinterThemeProvider({ children }: { children: ReactNode }) {
    const [enabled, setEnabled] = useState(true);

    return (
        <WinterThemeContext.Provider value={enabled}>
            {children}
            {enabled && <FallingSnow />}
            <button
                type="button"
                onClick={() => setEnabled((value) => !value)}
                aria-pressed={enabled}
                title={enabled ? "Turn winter theme off" : "Turn winter theme on"}
                className="fixed bottom-4 right-4 z-[80] flex cursor-pointer items-center gap-2 rounded-full bg-gray-950/85 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-gray-950"
            >
                <Snowflake className="h-4 w-4" />
                Winter {enabled ? "On" : "Off"}
            </button>
        </WinterThemeContext.Provider>
    );
}

/**
 * Temporary Christmas decoration: a frosty edge around the whole
 * viewport. Rendered once in the root layout; remove that one line
 * (and this component) to take it away. Follows the winter toggle,
 * so turning the theme off removes it too.
 */
export function FrostyEdge() {
    const enabled = useContext(WinterThemeContext);
    if (!enabled) return null;
    return (
        <>
            <style>{`
                @keyframes frosty-edge-cycle {
                    0%, 12.5% { opacity: 0; }
                    50%, 62.5% { opacity: 1; }
                    100% { opacity: 0; }
                }
                .frosty-edge {
                    animation: frosty-edge-cycle 16s ease-in-out infinite;
                }
                @media (prefers-reduced-motion: reduce) {
                    .frosty-edge {
                        animation: none;
                        opacity: 0.55;
                    }
                }
            `}</style>
            <div
                aria-hidden="true"
                className="frosty-edge pointer-events-none fixed inset-0 z-[2147483647] shadow-[inset_0_0_28px_6px_rgba(70,160,255,0.95),inset_0_0_8px_2px_rgba(56,189,248,0.9)]"
            />
        </>
    );
}

type Flake = {
    x: number;
    y: number;
    radius: number;
    speed: number;
    phase: number;
    sway: number;
    opacity: number;
    squash: number;
    crystal: boolean;
    rotation: number;
    spin: number;
};

/**
 * One hexagonal snow crystal as a unit-radius path, built once and reused
 * for every crystal flake: six symmetric arms, each with two pairs of
 * small branches, around a tiny hexagon center.
 */
function crystalPath(): Path2D {
    const path = new Path2D();
    for (let arm = 0; arm < 6; arm++) {
        const angle = (arm * Math.PI) / 3;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        path.moveTo(0, 0);
        path.lineTo(dx, dy);
        for (const [at, length] of [
            [0.52, 0.34],
            [0.78, 0.22],
        ] as const) {
            for (const side of [-1, 1]) {
                const branchAngle = angle + (side * Math.PI) / 3;
                path.moveTo(dx * at, dy * at);
                path.lineTo(
                    dx * at + Math.cos(branchAngle) * length,
                    dy * at + Math.sin(branchAngle) * length,
                );
            }
        }
    }
    for (let corner = 0; corner < 6; corner++) {
        const angle = (corner * Math.PI) / 3 + Math.PI / 6;
        const x = Math.cos(angle) * 0.16;
        const y = Math.sin(angle) * 0.16;
        if (corner === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
    }
    path.closePath();
    return path;
}

function FallingSnow() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
        );
        if (reducedMotion.matches) return;

        const random = (min: number, max: number) =>
            min + Math.random() * (max - min);
        let width = window.innerWidth;
        let height = window.innerHeight;
        let raf = 0;

        const crystal = crystalPath();
        const makeFlake = (anywhere: boolean, isCrystal: boolean): Flake => ({
            x: Math.random() * width,
            y: anywhere ? Math.random() * height : -10,
            // Crystals are 8-14px across so the shape reads; dots 3-5.5px.
            radius: isCrystal ? random(4, 7) : random(1.5, 2.75),
            // 7-14 seconds to fall one screen height.
            speed: height / (random(7, 14) * 60),
            phase: Math.random() * Math.PI * 2,
            sway: random(0.05, 0.22),
            opacity: isCrystal ? random(0.55, 0.9) : random(0.35, 0.75),
            squash: random(0.65, 1.25),
            crystal: isCrystal,
            rotation: Math.random() * Math.PI * 2,
            spin: random(-0.0015, 0.0015),
        });

        let flakes: Flake[] = [];
        const setup = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            // Roughly a third of the flakes are hexagonal crystals.
            flakes = Array.from({ length: 30 }, (_, index) =>
                makeFlake(true, index % 3 === 0),
            );
        };

        const tick = () => {
            ctx.clearRect(0, 0, width, height);
            flakes = flakes.map((flake) => {
                const next = {
                    ...flake,
                    y: flake.y + flake.speed,
                    phase: flake.phase + 0.008,
                    x: flake.x + Math.sin(flake.phase) * flake.sway,
                    rotation: flake.rotation + flake.spin,
                };
                if (next.y > height + 10) return makeFlake(false, flake.crystal);
                if (next.crystal) {
                    ctx.save();
                    ctx.translate(next.x, next.y);
                    ctx.rotate(next.rotation);
                    ctx.scale(next.radius, next.radius);
                    ctx.lineWidth = 1.1 / next.radius;
                    ctx.lineCap = "round";
                    ctx.strokeStyle = `rgba(176, 186, 200, ${next.opacity})`;
                    ctx.stroke(crystal);
                    ctx.restore();
                } else {
                    ctx.beginPath();
                    ctx.ellipse(
                        next.x,
                        next.y,
                        next.radius,
                        next.radius * next.squash,
                        next.phase,
                        0,
                        Math.PI * 2,
                    );
                    ctx.fillStyle = `rgba(153, 153, 153, ${next.opacity})`;
                    ctx.fill();
                }
                return next;
            });
            raf = requestAnimationFrame(tick);
        };

        setup();
        tick();
        window.addEventListener("resize", setup);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", setup);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
        />
    );
}
