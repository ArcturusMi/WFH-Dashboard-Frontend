import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
    createWfhRecord,
    listMyRecords,
    uploadRecordEvidence,
} from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { RecordList } from "../components/RecordList";
import { StatusMessage } from "../components/StatusMessage";
import type { RecordListResponse, SubmitRecordRequest } from "../types";
import { getFriendlyError } from "../utils/errors";
import {
    FORM_LIMITS,
    getTodayString,
    validateEvidenceFiles,
    validateWfhRecordForm,
} from "../utils/validation";

type WfhForm = {
    wfhDate: string;
    wfhStartTime: string;
    wfhEndTime: string;
    description: string;
};

const initialForm: WfhForm = {
    wfhDate: getTodayString(),
    wfhStartTime: "09:00",
    wfhEndTime: "17:00",
    description: "",
};

export function NormalDashboard() {
    const { handleAuthError, token } = useAuth();
    const [records, setRecords] = useState<RecordListResponse[]>([]);
    const [form, setForm] = useState<WfhForm>(initialForm);
    const [files, setFiles] = useState<File[]>([]);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const selectedFileNames = useMemo(
        () => files.map((file) => file.name).join(", "),
        [files],
    );

    useEffect(() => {
        async function loadRecords() {
            if (!token) {
                return;
            }

            setLoading(true);
            setError("");

            try {
                const currentRecords = await listMyRecords(token);
                setRecords(currentRecords);
            } catch (error) {
                if (!handleAuthError(error)) {
                    setError(getFriendlyError(error));
                }
            } finally {
                setLoading(false);
            }
        }

        loadRecords();
    }, [handleAuthError, token]);

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const selectedFiles = Array.from(event.target.files ?? []);
        const validationError = validateEvidenceFiles(selectedFiles);

        if (validationError) {
            setError(validationError);
            event.target.value = "";
            setFiles([]);
            setFileInputKey((current) => current + 1);
            return;
        }

        setError("");
        setFiles(selectedFiles);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!token) {
            return;
        }

        const trimmedDescription = form.description.trim();
        const formValidationError = validateWfhRecordForm(
            form.wfhDate,
            form.wfhStartTime,
            form.wfhEndTime,
            trimmedDescription,
        );

        if (formValidationError) {
            setError(formValidationError);
            return;
        }

        const fileValidationError = validateEvidenceFiles(files);

        if (fileValidationError) {
            setError(fileValidationError);
            return;
        }

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            const payload: SubmitRecordRequest = {
                wfhDate: form.wfhDate,
                wfhStartTime: form.wfhStartTime,
                wfhEndTime: form.wfhEndTime,
            };

            if (trimmedDescription) {
                payload.description = trimmedDescription;
            }

            const record = await createWfhRecord(token, payload);

            if (files.length > 0) {
                await uploadRecordEvidence(token, record.recordId, files);
            }

            const currentRecords = await listMyRecords(token);
            setRecords(currentRecords);
            setForm(initialForm);
            setFiles([]);
            setFileInputKey((current) => current + 1);
            setSuccess("WFH record submitted.");
        } catch (error) {
            if (!handleAuthError(error)) {
                setError(getFriendlyError(error));
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="dashboard-grid normal-grid">
            <section className="panel">
                <div className="section-heading">
                    <p className="eyebrow">Normal Employee</p>
                    <h2>Submit WFH Record</h2>
                </div>
                <form className="form-stack" onSubmit={handleSubmit}>
                    <label>
                        WFH date
                        <input
                            max={getTodayString()}
                            onChange={(event) =>
                                setForm({ ...form, wfhDate: event.target.value })
                            }
                            required
                            type="date"
                            value={form.wfhDate}
                        />
                    </label>
                    <div className="form-row">
                        <label>
                            Start time
                            <input
                                onChange={(event) =>
                                    setForm({ ...form, wfhStartTime: event.target.value })
                                }
                                required
                                type="time"
                                value={form.wfhStartTime}
                            />
                        </label>
                        <label>
                            End time
                            <input
                                onChange={(event) =>
                                    setForm({ ...form, wfhEndTime: event.target.value })
                                }
                                required
                                type="time"
                                value={form.wfhEndTime}
                            />
                        </label>
                    </div>
                    <label>
                        Description
                        <textarea
                            maxLength={FORM_LIMITS.maxDescriptionLength}
                            onChange={(event) =>
                                setForm({ ...form, description: event.target.value })
                            }
                            placeholder="Worked from home"
                            rows={4}
                            value={form.description}
                        />
                    </label>
                    <label>
                        Evidence images
                        <input
                            accept="image/jpeg,image/png,image/webp"
                            key={fileInputKey}
                            multiple
                            onChange={handleFileChange}
                            type="file"
                        />
                    </label>
                    {selectedFileNames ? (
                        <p className="muted">Selected: {selectedFileNames}</p>
                    ) : (
                        <p className="muted">Optional, up to 5 images, 5MB each.</p>
                    )}
                    <button className="button primary" disabled={submitting} type="submit">
                        {submitting ? "Submitting..." : "Submit record"}
                    </button>
                </form>
                {success ? <StatusMessage tone="success">{success}</StatusMessage> : null}
                {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
            </section>

            <section className="panel records-panel">
                <div className="section-heading">
                    <p className="eyebrow">My history</p>
                    <h2>WFH Records</h2>
                </div>
                {loading ? <p className="muted">Loading records...</p> : <RecordList records={records} />}
            </section>
        </main>
    );
}
