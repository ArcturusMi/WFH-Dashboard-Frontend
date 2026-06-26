import { FormEvent, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { getApiBaseUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { StatusMessage } from "../components/StatusMessage";
import { getFriendlyError } from "../utils/errors";
import { FORM_LIMITS, validateLoginForm } from "../utils/validation";

export function LoginPage() {
    const { login, status, user } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("admindexa@example.com");
    const [password, setPassword] = useState("password123");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (user) {
            navigate(user.userRole === "ADMIN" ? "/admin" : "/me", { replace: true });
        }
    }, [navigate, user]);

    if (status === "authenticated" && user) {
        return <Navigate to={user.userRole === "ADMIN" ? "/admin" : "/me"} replace />;
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const trimmedEmail = email.trim();
        const validationError = validateLoginForm(trimmedEmail, password);

        if (validationError) {
            setError(validationError);
            return;
        }

        setError("");
        setIsSubmitting(true);

        try {
            await login(trimmedEmail, password);
        } catch (error) {
            setError(getFriendlyError(error));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="login-page">
            <section className="login-panel" aria-labelledby="login-title">
                <p className="eyebrow">Dexa Group</p>
                <h1 id="login-title">WFH Dashboard</h1>
                <p className="muted">
                    Sign in with the seeded assessment account for your role.
                </p>

                <form className="form-stack" onSubmit={handleSubmit}>
                    <label>
                        Email
                        <input
                            autoComplete="email"
                            maxLength={FORM_LIMITS.maxEmailLength}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            type="email"
                            value={email}
                        />
                    </label>
                    <label>
                        Password
                        <input
                            autoComplete="current-password"
                            maxLength={FORM_LIMITS.maxPasswordLength}
                            minLength={FORM_LIMITS.minPasswordLength}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                            type="password"
                            value={password}
                        />
                    </label>
                    {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
                    <button className="button primary" disabled={isSubmitting} type="submit">
                        {isSubmitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div className="demo-box">
                    <strong>Local demo accounts</strong>
                    <p>Admin: admindexa@example.com / password123</p>
                    <p>Normal: normaldexa@example.com / password123</p>
                    <p>API: {getApiBaseUrl()}</p>
                </div>
            </section>
        </main>
    );
}
