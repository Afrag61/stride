"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Snowflake } from "lucide-react";

/**
 * Winter theme: light falling snow across the whole site, with a simple
 * on/off toggle (default on). No accumulated snow anywhere; the existing
 * design, colors, and layout are unchanged.
 */
export function WinterThemeProvider({ children }: { children: ReactNode }) {
    const [enabled, setEnabled] = useState(true);

    return (
        <>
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
};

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

        const makeFlake = (anywhere: boolean): Flake => ({
            x: Math.random() * width,
            y: anywhere ? Math.random() * height : -6,
            radius: random(1.5, 2.75),
            // 7-14 seconds to fall one screen height.
            speed: height / (random(7, 14) * 60),
            phase: Math.random() * Math.PI * 2,
            sway: random(0.05, 0.22),
            opacity: random(0.35, 0.75),
            squash: random(0.65, 1.25),
        });

        let flakes: Flake[] = [];
        const setup = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
            flakes = Array.from({ length: 30 }, () => makeFlake(true));
        };

        const tick = () => {
            ctx.clearRect(0, 0, width, height);
            flakes = flakes.map((flake) => {
                const next = {
                    ...flake,
                    y: flake.y + flake.speed,
                    phase: flake.phase + 0.008,
                    x: flake.x + Math.sin(flake.phase) * flake.sway,
                };
                if (next.y > height + 6) return makeFlake(false);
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
