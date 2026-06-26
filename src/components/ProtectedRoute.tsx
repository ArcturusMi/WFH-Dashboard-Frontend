import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { UserRole } from "../types";

type ProtectedRouteProps = {
    children: React.ReactNode;
    role: UserRole;
};

export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
    const { status, user } = useAuth();

    if (status === "checking") {
        return <main className="page-state">Checking your session...</main>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.userRole !== role) {
        return <Navigate to={user.userRole === "ADMIN" ? "/admin" : "/me"} replace />;
    }

    return children;
}
