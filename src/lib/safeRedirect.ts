export const getSafeRedirect = (redirectTo: string | null) => {
    if (
        redirectTo &&
        redirectTo.startsWith("/") &&
        !redirectTo.startsWith("//")
    ) {
        return redirectTo;
    }
    return "/";
};
