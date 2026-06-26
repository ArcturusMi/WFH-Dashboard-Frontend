export type UserRole = "ADMIN" | "NORMAL";

export type AuthenticatedUser = {
    userId: number;
    name: string;
    email: string;
    userRole: UserRole;
};

export type LoginRequest = {
    email: string;
    password: string;
};

export type LoginResponse = {
    accessToken: string;
    user: AuthenticatedUser;
};

export type UserResponse = {
    userId: number;
    name: string;
    email: string;
    userRole: "NORMAL";
    createdAt: string;
};

export type EvidenceResponse = {
    evidenceId: number;
    recordId: number;
    filePath: string;
    originalName: string;
    mimeType: string;
    url: string;
};

export type RecordListResponse = {
    recordId: number;
    userId: number;
    wfhDate: string;
    wfhStartTime: string;
    wfhEndTime: string;
    description: string;
    createdAt?: string;
    evidences: EvidenceResponse[];
};

export type SubmitRecordResponse = {
    recordId: number;
    wfhDate: string;
    wfhStartTime: string;
    wfhEndTime: string;
    description: string;
};

export type UploadEvidencesResponse = {
    recordId: number;
    evidences: EvidenceResponse[];
};

export type CreateUserRequest = {
    name: string;
    email: string;
    password: string;
};

export type SubmitRecordRequest = {
    wfhDate: string;
    wfhStartTime: string;
    wfhEndTime: string;
    description?: string;
};
