import { getSafeRedirect } from "@/lib/safeRedirect";

const COOKIE_NAME = "next_redirect";

export const setStoredRedirect = (value: string) => {
    if (typeof document === "undefined") return;

    const safeRedirect = getSafeRedirect(value);

    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(safeRedirect)}; path=/; max-age=600; sameSite=lax`;

    return;
};

const getStoredRedirect = (): string => {
    if (typeof document === "undefined") return "/";

    const match = document.cookie.match(
        new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`),
    );

    const value = match ? decodeURIComponent(match[1]) : null;

    return getSafeRedirect(value);
};

const clearStoredRedirect = () => {
    if (typeof document === "undefined") return;
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
};
