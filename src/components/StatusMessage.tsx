type StatusMessageProps = {
    children: React.ReactNode;
    tone?: "error" | "success" | "info";
};

export function StatusMessage({ children, tone = "info" }: StatusMessageProps) {
    return <p className={`status-message ${tone}`}>{children}</p>;
}
