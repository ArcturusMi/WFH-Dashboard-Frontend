import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { ApiError, getMe, login as loginRequest } from "../api/client";
import type { AuthenticatedUser } from "../types";

const TOKEN_STORAGE_KEY = "dexa_wfh_access_token";

type AuthStatus = "checking" | "authenticated" | "unauthenticated";

type AuthContextValue = {
    status: AuthStatus;
    token: string | null;
    user: AuthenticatedUser | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    handleAuthError: (error: unknown) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<AuthStatus>("checking");
    const [token, setToken] = useState<string | null>(() =>
        localStorage.getItem(TOKEN_STORAGE_KEY),
    );
    const [user, setUser] = useState<AuthenticatedUser | null>(null);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
        setStatus("unauthenticated");
    }, []);

    useEffect(() => {
        let isMounted = true;

        async function restoreUser() {
            if (!token) {
                setStatus("unauthenticated");
                return;
            }

            try {
                const currentUser = await getMe(token);

                if (isMounted) {
                    setUser(currentUser);
                    setStatus("authenticated");
                }
            } catch (error) {
                if (isMounted) {
                    logout();
                }
            }
        }

        restoreUser();

        return () => {
            isMounted = false;
        };
    }, [logout, token]);

    const login = useCallback(async (email: string, password: string) => {
        const response = await loginRequest(email, password);
        localStorage.setItem(TOKEN_STORAGE_KEY, response.accessToken);
        setToken(response.accessToken);
        setUser(response.user);
        setStatus("authenticated");
    }, []);

    const handleAuthError = useCallback(
        (error: unknown) => {
            if (error instanceof ApiError && error.status === 401) {
                logout();
                return true;
            }

            return false;
        },
        [logout],
    );

    const value = useMemo(
        () => ({
            status,
            token,
            user,
            login,
            logout,
            handleAuthError,
        }),
        [handleAuthError, login, logout, status, token, user],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}
