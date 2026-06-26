import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminDashboard } from "./pages/AdminDashboard";
import { LoginPage } from "./pages/LoginPage";
import { NormalDashboard } from "./pages/NormalDashboard";
import { useAuth } from "./auth/AuthContext";

function HomeRedirect() {
    const { status, user } = useAuth();

    if (status === "checking") {
        return <main className="page-state">Checking your session...</main>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Navigate to={user.userRole === "ADMIN" ? "/admin" : "/me"} replace />;
}

export function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<HomeRedirect />} />
            <Route element={<AppLayout />}>
                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute role="ADMIN">
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/me"
                    element={
                        <ProtectedRoute role="NORMAL">
                            <NormalDashboard />
                        </ProtectedRoute>
                    }
                />
            </Route>
            <Route path="*" element={<HomeRedirect />} />
        </Routes>
    );
}
