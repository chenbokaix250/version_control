"use client";

import { useState } from "react";
import { Message } from "./Message";
import { DirectorySelector } from "./DirectorySelector";
import { VersionRecord } from "@/lib/types";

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
  const [chatKey, setChatKey] = useState(0);

  const handleSend = async () => {
    if (!input.trim() || !directory) return;

    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMessage, directory }),
      });

      const data = await response.json();

      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "assistant",
            content: data.message || "查询完成",
            records: data.result || [],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now(),
            role: "assistant",
            content: data.message || "查询失败，请重试",
          },
        ]);
      }
    } catch (error) {
      console.error("Query failed:", error);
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
            输入自然语言查询，例如：
            <br />- V1.00.00 合入了什么
            <br />- 登录功能在哪些版本
            <br />- X1 到 X2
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
          placeholder="输入查询..."
          disabled={!directory || loading}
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
          disabled={!input.trim() || !directory || loading}
          style={{
            padding: "0.75rem 1.5rem",
            background: "#0070f3",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1rem",
            opacity: !input.trim() || !directory || loading ? 0.5 : 1,
          }}
        >
          发送
        </button>
      </div>
    </div>
  );
}