"use client";

import { useState, useEffect } from "react";
import { Message } from "./Message";
import { DirectorySelector } from "./DirectorySelector";
import { MarkdownPreview } from "./MarkdownPreview";
import { VersionRecord } from "@/lib/types";

interface LoadedData {
  markdown: string;
  records: VersionRecord[];
  files: string[];
  summary: {
    totalRecords: number;
    platforms: string[];
    versions: string[];
    owners: string[];
  };
}

interface MessageData {
  id: number;
  role: "user" | "assistant";
  content: string;
  records?: VersionRecord[];
}

interface ChatInterfaceProps {
  directory: string;
  onDirectoryChange: (dir: string) => void;
}

export function ChatInterface({ directory, onDirectoryChange }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadedData, setLoadedData] = useState<LoadedData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [chatKey, setChatKey] = useState(0);
  const [showMarkdown, setShowMarkdown] = useState(false);

  // 加载目录数据
  useEffect(() => {
    if (!directory) return;

    const loadData = async () => {
      setLoadingData(true);
      try {
        const response = await fetch(`/api/load?directory=${encodeURIComponent(directory)}`);
        const data = await response.json();

        if (data.success) {
          setLoadedData({
            markdown: data.markdown,
            records: data.records,
            files: data.files,
            summary: data.summary,
          });
        }
      } catch (error) {
        console.error("Load data error:", error);
      } finally {
        setLoadingData(false);
      }
    };

    loadData();
  }, [directory]);

  const handleSend = async () => {
    if (!input.trim() || !loadedData) return;

    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: userMessage,
          directory,
          // 传递已加载的数据给 AI
          markdown: loadedData.markdown,
          platforms: loadedData.summary.platforms,
          owners: loadedData.summary.owners,
          versions: loadedData.summary.versions,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          content: data.message || data.answer || "查询完成",
          records: data.result || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), role: "assistant", content: "查询失败，请重试" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setChatKey((k) => k + 1);
    setMessages([]);
    setLoadedData(null);
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    >
      <DirectorySelector
        currentDirectory={directory}
        onDirectoryChange={onDirectoryChange}
        onRefresh={handleRefresh}
      />

      {/* 数据加载状态 */}
      {directory && loadingData && (
        <div style={{ padding: "1rem", background: "#f5f5f5", textAlign: "center", color: "#666" }}>
          正在加载数据...
        </div>
      )}

      {/* 数据加载完成后的摘要 */}
      {loadedData && (
        <div style={{ padding: "0.75rem 1rem", background: "#e8f5e9", borderBottom: "1px solid #c8e6c9", fontSize: "0.875rem" }}>
          <strong>已加载 {loadedData.summary.totalRecords} 条记录</strong>
          {" | "} 平台: {loadedData.summary.platforms.join(", ")}
          {" | "} 负责人: {loadedData.summary.owners.join(", ")}
          <button
            onClick={() => setShowMarkdown(!showMarkdown)}
            style={{
              marginLeft: "1rem",
              padding: "0.25rem 0.5rem",
              fontSize: "0.75rem",
              background: "#fff",
              border: "1px solid #c8e6c9",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            {showMarkdown ? "隐藏" : "显示"} Markdown
          </button>
        </div>
      )}

      {/* Markdown 预览 */}
      {loadedData && showMarkdown && (
        <MarkdownPreview markdown={loadedData.markdown} onClose={() => setShowMarkdown(false)} />
      )}

      <div
        key={chatKey}
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "1rem",
          background: "#fff",
        }}
      >
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "#666", marginTop: "2rem" }}>
            {loadedData ? (
              <>
                数据已加载，可以开始查询！
                <br />
                例如：V1.00.00 合入了什么 | 张三做了什么 | X1 到 X3
              </>
            ) : (
              <>
                输入目录路径加载数据
                <br />
                例如：/Users/bokaichen/vibe_coding/version_control_demo/data
              </>
            )}
          </div>
        )}
        {messages.map((msg) => (
          <Message key={msg.id} role={msg.role} content={msg.content} records={msg.records} />
        ))}
        {loading && (
          <div style={{ color: "#666", fontStyle: "italic" }}>思考中...</div>
        )}
      </div>

      <div
        style={{
          padding: "1rem",
          borderTop: "1px solid #eee",
          display: "flex",
          gap: "0.5rem",
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={loadedData ? "输入查询..." : "请先加载数据"}
          disabled={!loadedData || loading}
          style={{
            flex: 1,
            padding: "0.75rem 1rem",
            border: "1px solid #ddd",
            borderRadius: "8px",
            fontSize: "1rem",
          }}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || !loadedData || loading}
          style={{
            padding: "0.75rem 1.5rem",
            background: "#0070f3",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1rem",
            opacity: !input.trim() || !loadedData || loading ? 0.5 : 1,
          }}
        >
          发送
        </button>
      </div>
    </div>
  );
}