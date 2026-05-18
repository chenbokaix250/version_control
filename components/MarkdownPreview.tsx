"use client";

interface MarkdownPreviewProps {
  markdown: string;
  onClose?: () => void;
}

export function MarkdownPreview({ markdown, onClose }: MarkdownPreviewProps) {
  return (
    <div
      style={{
        marginBottom: "1rem",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: "0.5rem 0.75rem",
          background: "#f5f5f5",
          borderBottom: "1px solid #e0e0e0",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: "0.75rem", color: "#666" }}>数据预览 (Markdown)</span>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "1rem",
              color: "#999",
            }}
          >
            ×
          </button>
        )}
      </div>
      <pre
        style={{
          margin: 0,
          padding: "0.75rem",
          fontSize: "0.75rem",
          background: "#fff",
          maxHeight: "200px",
          overflow: "auto",
          whiteSpace: "pre-wrap",
          fontFamily: "monospace",
        }}
      >
        {markdown}
      </pre>
    </div>
  );
}