import type { RecordListResponse } from "../types";

type RecordListProps = {
    records: RecordListResponse[];
};

export function RecordList({ records }: RecordListProps) {
    if (records.length === 0) {
        return <p className="empty-state">No WFH records yet.</p>;
    }

    return (
        <div className="record-list">
            {records.map((record) => (
                <article className="record-card" key={record.recordId}>
                    <div className="record-header">
                        <div>
                            <h3>{record.wfhDate}</h3>
                            <p>
                                {record.wfhStartTime} - {record.wfhEndTime}
                            </p>
                        </div>
                        <span className="record-id">#{record.recordId}</span>
                    </div>
                    <p>{record.description}</p>
                    {record.evidences.length > 0 ? (
                        <div className="evidence-grid">
                            {record.evidences.map((evidence) => (
                                <a
                                    href={evidence.url}
                                    key={evidence.evidenceId}
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    <img alt={evidence.originalName} src={evidence.url} />
                                    <span>{evidence.originalName}</span>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <p className="muted">No evidence uploaded.</p>
                    )}
                </article>
            ))}
        </div>
    );
}
