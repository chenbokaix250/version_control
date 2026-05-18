"use client";

import { useState } from "react";

interface DirectorySelectorProps {
  onDirectoryChange: (directory: string) => void;
  onRefresh: () => void;
  currentDirectory: string;
}

export function DirectorySelector({
  onDirectoryChange,
  onRefresh,
  currentDirectory,
}: DirectorySelectorProps) {
  const [input, setInput] = useState(currentDirectory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onDirectoryChange(input);
  };

  return (
    <div
      style={{
        padding: "1rem",
        borderBottom: "1px solid #eee",
        display: "flex",
        gap: "0.75rem",
        alignItems: "center",
      }}
    >
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem", flex: 1 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="输入 CSV 目录路径"
          style={{
            flex: 1,
            padding: "0.5rem 0.75rem",
            border: "1px solid #ddd",
            borderRadius: "6px",
            fontSize: "0.875rem",
          }}
        />
        <button
          type="submit"
          style={{
            padding: "0.5rem 1rem",
            background: "#0070f3",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "0.875rem",
          }}
        >
          加载
        </button>
      </form>
      <button
        onClick={onRefresh}
        style={{
          padding: "0.5rem 1rem",
          background: "#f1f1f1",
          border: "1px solid #ddd",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "0.875rem",
        }}
      >
        刷新
      </button>
    </div>
  );
}