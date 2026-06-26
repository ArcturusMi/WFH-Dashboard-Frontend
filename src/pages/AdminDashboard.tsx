import { FormEvent, useEffect, useState } from "react";
import {
    createNormalEmployee,
    listNormalEmployees,
    listRecordsForEmployee,
} from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { RecordList } from "../components/RecordList";
import { StatusMessage } from "../components/StatusMessage";
import type { RecordListResponse, UserResponse } from "../types";
import { getFriendlyError } from "../utils/errors";
import {
    FORM_LIMITS,
    validateCreateEmployeeForm,
} from "../utils/validation";

type CreateEmployeeForm = {
    name: string;
    email: string;
    password: string;
};

const initialForm: CreateEmployeeForm = {
    name: "",
    email: "",
    password: "",
};

export function AdminDashboard() {
    const { handleAuthError, token } = useAuth();
    const [employees, setEmployees] = useState<UserResponse[]>([]);
    const [selectedEmployee, setSelectedEmployee] =
        useState<UserResponse | null>(null);
    const [records, setRecords] = useState<RecordListResponse[]>([]);
    const [form, setForm] = useState<CreateEmployeeForm>(initialForm);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [loadingRecords, setLoadingRecords] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        async function loadEmployees() {
            if (!token) {
                return;
            }

            setLoadingUsers(true);
            setError("");

            try {
                const users = await listNormalEmployees(token);
                setEmployees(users);
            } catch (error) {
                if (!handleAuthError(error)) {
                    setError(getFriendlyError(error));
                }
            } finally {
                setLoadingUsers(false);
            }
        }

        loadEmployees();
    }, [handleAuthError, token]);

    async function handleCreateEmployee(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!token) {
            return;
        }

        const trimmedForm = {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
        };

        const validationError = validateCreateEmployeeForm(
            trimmedForm.name,
            trimmedForm.email,
            trimmedForm.password,
        );

        if (validationError) {
            setError(validationError);
            return;
        }

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            const employee = await createNormalEmployee(token, trimmedForm);
            setEmployees((current) => [employee, ...current]);
            setForm(initialForm);
            setSuccess(`Created ${employee.name}.`);
        } catch (error) {
            if (!handleAuthError(error)) {
                setError(getFriendlyError(error));
            }
        } finally {
            setSubmitting(false);
        }
    }

    async function handleSelectEmployee(employee: UserResponse) {
        if (!token) {
            return;
        }

        setSelectedEmployee(employee);
        setRecords([]);
        setLoadingRecords(true);
        setError("");
        setSuccess("");

        try {
            const employeeRecords = await listRecordsForEmployee(token, employee.userId);
            setRecords(employeeRecords);
        } catch (error) {
            if (!handleAuthError(error)) {
                setError(getFriendlyError(error));
            }
        } finally {
            setLoadingRecords(false);
        }
    }

    return (
        <main className="dashboard-grid">
            <section className="panel">
                <div className="section-heading">
                    <p className="eyebrow">Admin</p>
                    <h2>Create Normal Employee</h2>
                </div>
                <form className="form-stack" onSubmit={handleCreateEmployee}>
                    <label>
                        Name
                        <input
                            maxLength={FORM_LIMITS.maxNameLength}
                            onChange={(event) => setForm({ ...form, name: event.target.value })}
                            placeholder="Gildong Hong"
                            required
                            value={form.name}
                        />
                    </label>
                    <label>
                        Email
                        <input
                            maxLength={FORM_LIMITS.maxEmailLength}
                            onChange={(event) =>
                                setForm({ ...form, email: event.target.value })
                            }
                            placeholder="h.gildong@example.com"
                            required
                            type="email"
                            value={form.email}
                        />
                    </label>
                    <label>
                        Password
                        <input
                            maxLength={FORM_LIMITS.maxPasswordLength}
                            minLength={FORM_LIMITS.minPasswordLength}
                            onChange={(event) =>
                                setForm({ ...form, password: event.target.value })
                            }
                            required
                            type="password"
                            value={form.password}
                        />
                    </label>
                    <button className="button primary" disabled={submitting} type="submit">
                        {submitting ? "Creating..." : "Create employee"}
                    </button>
                </form>
                {success ? <StatusMessage tone="success">{success}</StatusMessage> : null}
                {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
            </section>

            <section className="panel">
                <div className="section-heading">
                    <p className="eyebrow">Admin</p>
                    <h2>Normal Employees</h2>
                </div>
                {loadingUsers ? (
                    <p className="muted">Loading employees...</p>
                ) : employees.length === 0 ? (
                    <p className="empty-state">No Normal Employees found.</p>
                ) : (
                    <div className="employee-list">
                        {employees.map((employee) => (
                            <button
                                className={
                                    selectedEmployee?.userId === employee.userId
                                        ? "employee-row active"
                                        : "employee-row"
                                }
                                key={employee.userId}
                                onClick={() => handleSelectEmployee(employee)}
                                type="button"
                            >
                                <span>
                                    <strong>{employee.name}</strong>
                                    <small>{employee.email}</small>
                                </span>
                                <span>View records</span>
                            </button>
                        ))}
                    </div>
                )}
            </section>

            <section className="panel records-panel">
                <div className="section-heading">
                    <p className="eyebrow">WFH Records View</p>
                    <h2>{selectedEmployee ? selectedEmployee.name : "Select an employee"}</h2>
                </div>
                {!selectedEmployee ? (
                    <p className="empty-state">
                        Choose a Normal Employee to load their WFH records.
                    </p>
                ) : loadingRecords ? (
                    <p className="muted">Loading records...</p>
                ) : (
                    <RecordList records={records} />
                )}
            </section>
        </main>
    );
}
