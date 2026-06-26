const ALLOWED_EVIDENCE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_EVIDENCE_FILES = 5;
const MAX_EVIDENCE_SIZE = 5 * 1024 * 1024;
const MAX_EMAIL_LENGTH = 255;
const MAX_NAME_LENGTH = 150;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72;
const MAX_DESCRIPTION_LENGTH = 4000;

export const FORM_LIMITS = {
    maxEmailLength: MAX_EMAIL_LENGTH,
    maxNameLength: MAX_NAME_LENGTH,
    minPasswordLength: MIN_PASSWORD_LENGTH,
    maxPasswordLength: MAX_PASSWORD_LENGTH,
    maxDescriptionLength: MAX_DESCRIPTION_LENGTH,
};

export function validateEmail(email: string) {
    return /\S+@\S+\.\S+/.test(email);
}

export function validateLoginForm(email: string, password: string) {
    if (!validateEmail(email) || email.length > MAX_EMAIL_LENGTH) {
        return "Enter a valid email address.";
    }

    return validatePassword(password);
}

export function validateCreateEmployeeForm(
    name: string,
    email: string,
    password: string,
) {
    if (!name) {
        return "Name is required.";
    }

    if (name.length > MAX_NAME_LENGTH) {
        return `Name must be ${MAX_NAME_LENGTH} characters or fewer.`;
    }

    if (!validateEmail(email) || email.length > MAX_EMAIL_LENGTH) {
        return "Enter a valid email address.";
    }

    return validatePassword(password);
}

export function validateWfhRecordForm(
    wfhDate: string,
    wfhStartTime: string,
    wfhEndTime: string,
    description: string,
) {
    if (wfhDate > getTodayString()) {
        return "WFH date cannot be in the future.";
    }

    if (wfhEndTime <= wfhStartTime) {
        return "End time must be later than start time.";
    }

    if (description.length > MAX_DESCRIPTION_LENGTH) {
        return `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
    }

    return null;
}

function validatePassword(password: string) {
    if (password.length < MIN_PASSWORD_LENGTH) {
        return `Password should be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (password.length > MAX_PASSWORD_LENGTH) {
        return `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
    }

    return null;
}

export function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function validateEvidenceFiles(files: File[]) {
    if (files.length > MAX_EVIDENCE_FILES) {
        return `Upload up to ${MAX_EVIDENCE_FILES} evidence images at a time.`;
    }

    const unsupported = files.find(
        (file) => !ALLOWED_EVIDENCE_TYPES.includes(file.type),
    );

    if (unsupported) {
        return "Evidence must be JPEG, PNG, or WebP images.";
    }

    const oversized = files.find((file) => file.size > MAX_EVIDENCE_SIZE);

    if (oversized) {
        return "Each evidence image must be 5MB or smaller.";
    }

    return null;
}
