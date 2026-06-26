import type {
    AuthenticatedUser,
    CreateUserRequest,
    LoginResponse,
    RecordListResponse,
    SubmitRecordRequest,
    SubmitRecordResponse,
    UploadEvidencesResponse,
    UserResponse,
} from "../types";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ??
    "http://localhost:4000";

export class ApiError extends Error {
    status: number;
    details: unknown;

    constructor(status: number, message: string, details: unknown = null) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details;
    }
}

type RequestOptions = {
    token?: string | null;
    body?: unknown;
    formData?: FormData;
    method?: "GET" | "POST";
};

async function apiRequest<T>(
    path: string,
    { token, body, formData, method = "GET" }: RequestOptions = {},
): Promise<T> {
    const headers = new Headers();

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (body !== undefined) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });

    if (!response.ok) {
        const details = await readResponseBody(response);
        throw new ApiError(response.status, getErrorMessage(details, response), details);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

async function readResponseBody(response: Response): Promise<unknown> {
    const text = await response.text();

    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

function getErrorMessage(details: unknown, response: Response): string {
    if (typeof details === "string") {
        return details;
    }

    if (details && typeof details === "object" && "message" in details) {
        const message = (details as { message: unknown }).message;
        return Array.isArray(message) ? message.join(", ") : String(message);
    }

    return `Request failed with status ${response.status}`;
}

export function getApiBaseUrl() {
    return API_BASE_URL;
}

export function login(email: string, password: string) {
    return apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: { email, password },
    });
}

export function getMe(token: string) {
    return apiRequest<AuthenticatedUser>("/auth/me", { token });
}

export function createNormalEmployee(
    token: string,
    payload: CreateUserRequest,
) {
    return apiRequest<UserResponse>("/users/normal", {
        method: "POST",
        token,
        body: payload,
    });
}

export function listNormalEmployees(token: string) {
    return apiRequest<UserResponse[]>("/admin/users", { token });
}

export function listRecordsForEmployee(token: string, userId: number) {
    return apiRequest<RecordListResponse[]>(`/admin/records?userId=${userId}`, {
        token,
    });
}

export function createWfhRecord(token: string, payload: SubmitRecordRequest) {
    return apiRequest<SubmitRecordResponse>("/records", {
        method: "POST",
        token,
        body: payload,
    });
}

export function listMyRecords(token: string) {
    return apiRequest<RecordListResponse[]>("/records/me", { token });
}

export function uploadRecordEvidence(
    token: string,
    recordId: number,
    files: File[],
) {
    const formData = new FormData();

    files.forEach((file) => {
        formData.append("evidences", file);
    });

    return apiRequest<UploadEvidencesResponse>(`/records/${recordId}/evidences`, {
        method: "POST",
        token,
        formData,
    });
}
