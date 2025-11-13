import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getProfile, type UserProfile } from "../api/client";

type AuthContextValue = {
    user: UserProfile | null;
    setUser: (user: UserProfile | null) => void;
    logout: () => void;
    initialized: boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [initialized, setInitialized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setInitialized(true);
            return;
        }
        getProfile()
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setInitialized(true));
    }, []);

    const value = useMemo(() => ({
        user,
        setUser,
        logout: () => {
            localStorage.removeItem("token");
            setUser(null);
        },
        initialized,
    }), [user, initialized]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}



