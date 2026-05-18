import { VersionRecord } from "@/lib/types";

interface MessageProps {
  role: "user" | "assistant";
  content: string;
  records?: VersionRecord[];
}

export function Message({ role, content, records }: MessageProps) {
  const isUser = role === "user";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "1rem",
      }}
    >
      <div
        style={{
          maxWidth: "70%",
          padding: "0.75rem 1rem",
          borderRadius: "12px",
          background: isUser ? "#0070f3" : "#f1f1f1",
          color: isUser ? "#fff" : "#000",
        }}
      >
        <div style={{ whiteSpace: "pre-wrap" }}>{content}</div>
        {records && records.length > 0 && (
          <table
            style={{
              marginTop: "0.75rem",
              borderCollapse: "collapse",
              fontSize: "0.875rem",
              width: "100%",
            }}
          >
            <thead>
              <tr style={{ borderBottom: "1px solid #ddd" }}>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>平台</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>版本</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>模块</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>特性</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>负责人</th>
                <th style={{ padding: "0.5rem", textAlign: "left" }}>时间</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "0.5rem" }}>{r.platform}</td>
                  <td style={{ padding: "0.5rem" }}>{r.version}</td>
                  <td style={{ padding: "0.5rem" }}>{r.module}</td>
                  <td style={{ padding: "0.5rem" }}>{r.feature}</td>
                  <td style={{ padding: "0.5rem" }}>{r.owner}</td>
                  <td style={{ padding: "0.5rem" }}>{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}