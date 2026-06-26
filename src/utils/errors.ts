import { ApiError } from "../api/client";

export function getFriendlyError(error: unknown) {
    if (error instanceof ApiError) {
        if (error.status === 401) {
            return "Your session has expired. Please log in again.";
        }

        if (error.status === 403) {
            return "You do not have permission to perform this action.";
        }

        if (error.status === 413) {
            return "One or more uploaded files are too large.";
        }

        return error.message;
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Something went wrong. Please try again.";
}
