"use client";

import {
    createContext,
    useContext,
    useEffect,
    useId,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { Snowflake } from "lucide-react";

const WinterThemeContext = createContext<{
    enabled: boolean;
    toggle: () => void;
}>({ enabled: true, toggle: () => {} });

export const useWinterTheme = () => useContext(WinterThemeContext);

export function WinterThemeProvider({ children }: { children: ReactNode }) {
    const [enabled, setEnabled] = useState(true);

    return (
        <WinterThemeContext.Provider
            value={{ enabled, toggle: () => setEnabled((value) => !value) }}
        >
            {children}
            {enabled && <FallingSnow />}
            <WinterToggle />
        </WinterThemeContext.Provider>
    );
}

function WinterToggle() {
    const { enabled, toggle } = useWinterTheme();

    return (
        <button
            type="button"
            onClick={toggle}
            aria-pressed={enabled}
            title={enabled ? "Turn winter theme off" : "Turn winter theme on"}
            className="fixed bottom-4 right-4 z-[80] flex cursor-pointer items-center gap-2 rounded-full bg-gray-950/85 px-4 py-2.5 text-sm font-semibold text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-gray-950"
        >
            <Snowflake className="h-4 w-4" />
            Winter {enabled ? "On" : "Off"}
        </button>
    );
}

/** Reserves space above the announcement bar so its snow cap is not clipped. */
export function WinterTopSpacer() {
    const { enabled } = useWinterTheme();
    if (!enabled) return null;
    return <div aria-hidden="true" className="h-7 bg-background" />;
}

/**
 * Announcement bar shell: while the winter theme is on it reserves space
 * above the bar for the cap and extra top padding so the frozen droplets
 * never cut into the text; while off it renders exactly like the original.
 */
export function WinterAnnouncementBar({ children }: { children: ReactNode }) {
    const { enabled } = useWinterTheme();
    return (
        <>
            <WinterTopSpacer />
            <div
                className={`relative bg-linear-to-r from-primary-600 to-primary-500 text-center text-sm font-medium text-white ${
                    enabled ? "pb-3 pt-8" : "py-2"
                }`}
            >
                <SnowCap
                    r={0}
                    t={16}
                    svgHeight={30}
                    dropCount={22}
                    minDropLength={9}
                    maxDropLength={26}
                    minDropHalfWidth={2.6}
                    maxDropHalfWidth={4.6}
                />
                {children}
            </div>
        </>
    );
}

function snowPath(w: number, r: number, t: number) {
    const s = r * 0.29;
    return `M${s} ${s}A${r} ${r} 0 0 1 ${r} 0H${w - r}A${r} ${r} 0 0 1 ${w - s} ${s}C${w - s + 4} ${s - t} ${w - r * 0.6} ${-t} ${w - r} ${-t}C${w * 0.7} ${-t - 5} ${w * 0.6} ${-t + 4} ${w * 0.5} ${-t}C${w * 0.35} ${-t - 4} ${w * 0.3} ${-t + 3} ${r} ${-t}C${r * 0.6} ${-t} ${s - 4} ${s - t} ${s} ${s}Z`;
}

type Droplet = { fx: number; length: number; halfWidth: number };

function bottomY(x: number, w: number, r: number) {
    if (r === 0) return 0;
    if (x < r) return r - Math.sqrt(Math.max(0, r * r - (r - x) * (r - x)));
    if (x > w - r)
        return r - Math.sqrt(Math.max(0, r * r - (x - (w - r)) * (x - (w - r))));
    return 0;
}

function dropletPath(cx: number, top: number, length: number, half: number) {
    const tip = top + length;
    return (
        `M${cx - half} ${top}` +
        `C${cx - half} ${top + length * 0.35} ${cx - half * 0.55} ${top + length * 0.72} ${cx} ${tip}` +
        `C${cx + half * 0.55} ${top + length * 0.72} ${cx + half} ${top + length * 0.35} ${cx + half} ${top}Z`
    );
}

type SnowCapProps = {
    /** The card's real top border radius in px. */
    r: number;
    /** Cap thickness in px. */
    t: number;
    dropCount?: number;
    minDropLength?: number;
    maxDropLength?: number;
    minDropHalfWidth?: number;
    maxDropHalfWidth?: number;
    /** SVG height override; needed when r is 0 so droplets are not clipped. */
    svgHeight?: number;
};

/**
 * Accumulated snow sitting on a card's top edge. Must be rendered as a
 * direct child of the (position: relative, non-clipping) card element so it
 * inherits the card's tilt and measures the card's width.
 */
export function SnowCap({
    r,
    t,
    dropCount = 7,
    minDropLength = 4,
    maxDropLength = 15,
    minDropHalfWidth = 1.8,
    maxDropHalfWidth = 3.6,
    svgHeight,
}: SnowCapProps) {
    const { enabled } = useWinterTheme();
    const svgRef = useRef<SVGSVGElement>(null);
    const [width, setWidth] = useState(0);
    const [droplets, setDroplets] = useState<Droplet[]>([]);
    const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
    const gradientId = `snow-gradient-${uid}`;
    const grainId = `snow-grain-${uid}`;

    useEffect(() => {
        const card = svgRef.current?.parentElement;
        if (!card) return;
        const measure = () => setWidth(card.offsetWidth);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(card);
        return () => observer.disconnect();
    }, [enabled]);

    useEffect(() => {
        const random = (min: number, max: number) =>
            min + Math.random() * (max - min);
        setDroplets(
            Array.from({ length: dropCount }, () => ({
                fx: random(0.03, 0.97),
                length: random(minDropLength, maxDropLength),
                halfWidth: random(minDropHalfWidth, maxDropHalfWidth),
            })).sort((a, b) => a.fx - b.fx),
        );
    }, [dropCount, minDropLength, maxDropLength, minDropHalfWidth, maxDropHalfWidth]);

    if (!enabled) return null;

    const d = width > 0 ? snowPath(width, r, t) : "";

    return (
        <svg
            ref={svgRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10 w-full overflow-visible [filter:drop-shadow(0_3px_3px_rgba(0,0,0,0.25))]"
            style={{ height: svgHeight ?? r }}
        >
            <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#dbe4ee" />
                </linearGradient>
                <pattern
                    id={grainId}
                    width="11"
                    height="11"
                    patternUnits="userSpaceOnUse"
                >
                    <circle cx="3" cy="4" r="1" fill="#b8c4d4" opacity="0.35" />
                    <circle cx="8" cy="9" r="0.7" fill="#9fb0c4" opacity="0.28" />
                </pattern>
            </defs>
            {width > 0 && (
                <>
                    <g fill={`url(#${gradientId})`}>
                        {droplets.map((drop, index) => {
                            const cx = drop.fx * width;
                            const top = bottomY(cx, width, r) - 1;
                            return (
                                <path
                                    key={index}
                                    d={dropletPath(
                                        cx,
                                        top,
                                        drop.length,
                                        drop.halfWidth,
                                    )}
                                />
                            );
                        })}
                    </g>
                    <path fill={`url(#${gradientId})`} d={d} />
                    <path fill={`url(#${grainId})`} d={d} />
                </>
            )}
        </svg>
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
            radius: random(1, 2),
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
