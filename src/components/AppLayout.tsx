import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function AppLayout() {
    const { logout, user } = useAuth();

    return (
        <div className="app-shell">
            <header className="topbar">
                <div>
                    <p className="eyebrow">Dexa Group</p>
                    <h1>WFH Dashboard</h1>
                </div>
                <nav className="topbar-actions" aria-label="Primary">
                    {user?.userRole === "ADMIN" ? (
                        <NavLink to="/admin">Admin</NavLink>
                    ) : (
                        <NavLink to="/me">My Records</NavLink>
                    )}
                    <span className="user-chip">{user?.name}</span>
                    <button className="button ghost" onClick={logout} type="button">
                        Log out
                    </button>
                </nav>
            </header>
            <Outlet />
        </div>
    );
}
