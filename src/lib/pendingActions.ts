import { TPendingActions } from "@/types";

const PENDING_ACTION_KEY = "pending-action";

const MAX_AGE_MS = 10 * 60 * 1000;

export const setPendingAction = (action: TPendingActions) => {
    sessionStorage.setItem(
        PENDING_ACTION_KEY,
        JSON.stringify({ action, createdAt: Date.now() }),
    );
};

export const getPendingAction = (): TPendingActions | null => {
    try {
        const raw = sessionStorage.getItem(PENDING_ACTION_KEY);
        if (!raw) return null;
        const { action, createdAt } = JSON.parse(raw);
        if (!action || Date.now() - createdAt > MAX_AGE_MS) {
            sessionStorage.removeItem(PENDING_ACTION_KEY);
            return null;
        }
        return action as TPendingActions;
    } catch {
        sessionStorage.removeItem(PENDING_ACTION_KEY);
        return null;
    }
};

export const clearPendingAction = () => {
    sessionStorage.removeItem(PENDING_ACTION_KEY);
};
