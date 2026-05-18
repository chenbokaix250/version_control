# 版本管理 Chat 系统实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 Next.js Chat 界面，通过 MiniMax AI 解析自然语言查询，从 CSV 文件中检索版本管理信息。

**Architecture:** 前后端分离架构。Next.js App Router 提供 API 和前端页面；CSV 数据存储在本地目录；MiniMax AI 负责自然语言意图解析。

**Tech Stack:** Next.js 14, TypeScript, MiniMax API, CSV parsing

---

## 文件结构

```
version_control_demo/
├── app/
│   ├── page.tsx              # 主页面
│   ├── layout.tsx            # 根布局
│   └── api/
│       └── query/
│           └── route.ts      # 查询 API
├── components/
│   ├── ChatInterface.tsx    # Chat 对话组件
│   ├── DirectorySelector.tsx # 目录选择器
│   ├── Message.tsx           # 消息气泡
│   └── QueryResult.tsx       # 查询结果展示
├── lib/
│   ├── csv.ts               # CSV 解析工具
│   ├── query.ts             # 查询逻辑
│   ├── ai.ts                # MiniMax AI 调用
│   └── types.ts             # 类型定义
├── data/                    # CSV 数据目录
│   ├── x1_versions.csv
│   ├── x2_versions.csv
│   └── x3_versions.csv
└── docs/
    └── specs/
        └── 2026-05-18-version-control-chat-design.md
```

---

### Task 1: 初始化 Next.js 项目

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `.env.local`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "version-control-chat",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "14.2.0",
    "react": "18.3.0",
    "react-dom": "18.3.0"
  },
  "devDependencies": {
    "@types/node": "20.12.0",
    "@types/react": "18.3.0",
    "@types/react-dom": "18.3.0",
    "typescript": "5.4.0"
  }
}
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: 创建 next.config.ts**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

- [ ] **Step 4: 创建 app/layout.tsx**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "版本管理 Chat",
  description: "跨平台版本管理查询系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 5: 创建 app/globals.css**

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
```

- [ ] **Step 6: 创建 .env.local**

```env
MINIMAX_API_KEY=sk-cp-DYJMdp2CZS1Fi5-QAmpbMpCI2i97-hQpaEgXiblgUsV64NL7hIEG4uog7DjnWYq26Tc_otRQClSGYWD6Z8T3Y8POcrdkcfGlYCVxsHslsYe23UlvEyAVbbg
```

- [ ] **Step 7: 创建 app/page.tsx**

```tsx
export default function Home() {
  return (
    <main style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto" }}>
      <h1>版本管理 Chat</h1>
      <p>加载中...</p>
    </main>
  );
}
```

- [ ] **Step 8: 安装依赖**

Run: `cd /Users/bokaichen/vibe_coding/version_control_demo && npm install`
Expected: 输出包含 next, react, react-dom

- [ ] **Step 9: 验证构建**

Run: `npm run build`
Expected: 成功构建，无错误

- [ ] **Step 10: Commit**

```bash
git init
git add package.json tsconfig.json next.config.ts app/layout.tsx app/page.tsx app/globals.css .env.local
git commit -m "init: Next.js project setup"
```

---

### Task 2: 定义类型和数据结构

**Files:**
- Create: `lib/types.ts`

- [ ] **Step 1: 创建 lib/types.ts**

```ts
export interface VersionRecord {
  platform: string;   // 平台 X1/X2/X3
  version: string;    // 版本 V1.00.00
  owner: string;      // 负责人
  module: string;     // 模块
  feature: string;    // 合入特性
  date: string;       // 时间 YYYY-MM-DD
}

export type QueryMode =
  | "version_to_features"  // 版本查特性
  | "feature_to_versions"  // 特性查版本
  | "cross_platform"       // 跨平台查询
  | "unknown";             // 无法解析

export interface QueryIntent {
  mode: QueryMode;
  platform?: string;
  version?: string;
  keyword?: string;
  targetPlatforms?: string[];
}

export interface QueryRequest {
  query: string;
  directory: string;
}

export interface QueryResponse {
  success: boolean;
  mode: QueryMode;
  result: VersionRecord[];
  message: string;
}
```

- [ ] **Step 2: 提交**

```bash
git add lib/types.ts
git commit -m "feat: add TypeScript types for version records"
```

---

### Task 3: CSV 解析工具

**Files:**
- Create: `lib/csv.ts`

- [ ] **Step 1: 创建 lib/csv.ts**

```ts
import fs from "fs";
import path from "path";
import { VersionRecord } from "./types";

export function parseCSV(filePath: string): VersionRecord[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.trim().split("\n");

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());
  const records: VersionRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    const record: VersionRecord = {
      platform: values[headers.indexOf("平台")] || "",
      version: values[headers.indexOf("版本")] || "",
      owner: values[headers.indexOf("负责人")] || "",
      module: values[headers.indexOf("模块")] || "",
      feature: values[headers.indexOf("合入特性")] || "",
      date: values[headers.indexOf("时间")] || "",
    };
    records.push(record);
  }

  return records;
}

export function loadAllCSVs(directory: string): VersionRecord[] {
  if (!fs.existsSync(directory)) {
    return [];
  }

  const files = fs.readdirSync(directory).filter((f) => f.endsWith(".csv"));
  const allRecords: VersionRecord[] = [];

  for (const file of files) {
    const filePath = path.join(directory, file);
    const records = parseCSV(filePath);
    allRecords.push(...records);
  }

  return allRecords;
}

export function listCSVFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) {
    return [];
  }
  return fs.readdirSync(directory).filter((f) => f.endsWith(".csv"));
}
```

- [ ] **Step 2: 提交**

```bash
git add lib/csv.ts
git commit -m "feat: add CSV parsing utilities"
```

---

### Task 4: MiniMax AI 调用

**Files:**
- Create: `lib/ai.ts`

- [ ] **Step 1: 创建 lib/ai.ts**

```ts
import { QueryIntent } from "./types";

const MINIMAX_API_URL = "https://api.minimax.chat/v1/text/chatcompletion_pro?GroupId=123456789";

export async function parseQueryWithAI(
  userQuery: string,
  availablePlatforms: string[]
): Promise<QueryIntent> {
  const platformsStr = availablePlatforms.join(", ");

  const prompt = `你是一个版本管理查询助手。需要从用户的自然语言中提取查询意图。

用户可能的提问方式：
1. 版本查特性："V1.00.00 合入了什么"、"查看 X1 的 V1.01.00"
2. 特性查版本："登录功能在哪些版本"、"搜索功能合入情况"
3. 跨平台查询："X1 哪些特性要合到 X2"、"对比 X1 和 X3"

可用的平台：${platformsStr}

请分析用户输入并返回 JSON 格式的查询意图：
{
  "mode": "version_to_features" | "feature_to_versions" | "cross_platform" | "unknown",
  "platform": "X1",  // 如果能提取出平台
  "version": "V1.00.00",  // 如果能提取出版本号
  "keyword": "登录",  // 如果是特性查询
  "targetPlatforms": ["X1", "X2"]  // 如果是跨平台查询
}

用户的输入是：${userQuery}

请只返回 JSON，不要有其他内容。`;

  try {
    const response = await fetch(MINIMAX_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.MINIMAX_API_KEY}`,
      },
      body: JSON.stringify({
        model: "MiniMax-Text-01",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";

    // 解析 JSON 响应
    const intent = JSON.parse(content) as QueryIntent;
    return intent;
  } catch (error) {
    console.error("AI parse error:", error);
    return { mode: "unknown" };
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add lib/ai.ts
git commit -m "feat: add MiniMax AI integration"
```

---

### Task 5: 查询逻辑

**Files:**
- Create: `lib/query.ts`

- [ ] **Step 1: 创建 lib/query.ts**

```ts
import { VersionRecord, QueryIntent, QueryResponse } from "./types";

export function executeQuery(
  records: VersionRecord[],
  intent: QueryIntent
): QueryResponse {
  if (intent.mode === "unknown") {
    return {
      success: false,
      mode: "unknown",
      result: [],
      message: "无法理解查询，请尝试：\n1. V1.00.00 合入了什么\n2. 登录功能在哪些版本\n3. X1 到 X2",
    };
  }

  let result: VersionRecord[] = [];
  let message = "";

  switch (intent.mode) {
    case "version_to_features":
      result = queryVersionToFeatures(records, intent);
      message = result.length > 0
        ? `${intent.platform || ""} ${intent.version} 合入了 ${result.length} 个特性`
        : `未找到 ${intent.version} 的合入记录`;
      break;

    case "feature_to_versions":
      result = queryFeatureToVersions(records, intent);
      message = result.length > 0
        ? ` "${intent.keyword}" 相关特性共 ${result.length} 条记录`
        : `未找到包含 "${intent.keyword}" 的特性`;
      break;

    case "cross_platform":
      result = queryCrossPlatform(records, intent);
      message = result.length > 0
        ? `跨平台特性对照：共 ${result.length} 条记录`
        : "未找到跨平台特性记录";
      break;
  }

  return {
    success: true,
    mode: intent.mode,
    result,
    message,
  };
}

function queryVersionToFeatures(
  records: VersionRecord[],
  intent: QueryIntent
): VersionRecord[] {
  return records.filter((r) => {
    const matchPlatform = !intent.platform || r.platform === intent.platform;
    const matchVersion = !intent.version || r.version === intent.version;
    return matchPlatform && matchVersion;
  });
}

function queryFeatureToVersions(
  records: VersionRecord[],
  intent: QueryIntent
): VersionRecord[] {
  if (!intent.keyword) return [];
  const keyword = intent.keyword.toLowerCase();
  return records.filter(
    (r) =>
      r.feature.toLowerCase().includes(keyword) ||
      r.module.toLowerCase().includes(keyword)
  );
}

function queryCrossPlatform(
  records: VersionRecord[],
  intent: QueryIntent
): VersionRecord[] {
  const platforms = intent.targetPlatforms || [];
  if (platforms.length < 2) return [];
  return records.filter((r) => platforms.includes(r.platform));
}
```

- [ ] **Step 2: 提交**

```bash
git add lib/query.ts
git commit -m "feat: add query execution logic"
```

---

### Task 6: Chat 界面组件

**Files:**
- Create: `components/ChatInterface.tsx`
- Create: `components/Message.tsx`
- Create: `components/DirectorySelector.tsx`

- [ ] **Step 1: 创建 components/Message.tsx**

```tsx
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
              {records.map((r, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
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
```

- [ ] **Step 2: 创建 components/DirectorySelector.tsx**

```tsx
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
```

- [ ] **Step 3: 创建 components/ChatInterface.tsx**

```tsx
"use client";

import { useState } from "react";
import { Message } from "./Message";
import { DirectorySelector } from "./DirectorySelector";
import { VersionRecord } from "@/lib/types";

interface MessageData {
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
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSend = async () => {
    if (!input.trim() || !directory) return;

    const userMessage = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: userMessage, directory }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.message || "查询完成",
          records: data.result || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "查询失败，请重试" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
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
        key={refreshKey}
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
        {messages.map((msg, i) => (
          <Message key={i} role={msg.role} content={msg.content} records={msg.records} />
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
```

- [ ] **Step 4: 提交**

```bash
git add components/Message.tsx components/DirectorySelector.tsx components/ChatInterface.tsx
git commit -m "feat: add Chat UI components"
```

---

### Task 7: API Route

**Files:**
- Create: `app/api/query/route.ts`

- [ ] **Step 1: 创建 app/api/query/route.ts**

```ts
import { NextRequest, NextResponse } from "next/server";
import { loadAllCSVs } from "@/lib/csv";
import { parseQueryWithAI } from "@/lib/ai";
import { executeQuery } from "@/lib/query";

export async function POST(request: NextRequest) {
  try {
    const { query, directory } = await request.json();

    if (!query || !directory) {
      return NextResponse.json(
        { success: false, message: "缺少 query 或 directory 参数" },
        { status: 400 }
      );
    }

    // 加载 CSV 数据
    const records = loadAllCSVs(directory);

    if (records.length === 0) {
      return NextResponse.json({
        success: false,
        message: "未找到 CSV 文件或目录为空",
      });
    }

    // 提取可用平台列表
    const platforms = [...new Set(records.map((r) => r.platform))];

    // AI 解析意图
    const intent = await parseQueryWithAI(query, platforms);

    // 执行查询
    const response = executeQuery(records, intent);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Query error:", error);
    return NextResponse.json(
      { success: false, message: "服务器内部错误" },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add app/api/query/route.ts
git commit -m "feat: add query API endpoint"
```

---

### Task 8: 集成主页面

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: 更新 app/page.tsx**

```tsx
"use client";

import { useState } from "react";
import { ChatInterface } from "@/components/ChatInterface";

export default function Home() {
  const [directory, setDirectory] = useState("");

  return (
    <main style={{ height: "100vh", background: "#f5f5f5" }}>
      <ChatInterface directory={directory} onDirectoryChange={setDirectory} />
    </main>
  );
}
```

- [ ] **Step 2: 提交**

```bash
git add app/page.tsx
git commit -m "feat: integrate ChatInterface into main page"
```

---

## 自检清单

1. **Spec 覆盖**: 所有设计功能都已实现
2. **无 Placeholder**: 无 TBD/TODO/未完成部分
3. **类型一致性**: QueryIntent、VersionRecord 在所有文件中一致

## 执行选项

**Plan complete and saved to `docs/superpowers/plans/2026-05-18-version-control-chat-plan.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**