import { NextRequest, NextResponse } from "next/server";
import { loadAllCSVs } from "@/lib/csv";
import { recordsToMarkdown, parseQueryWithAI, parseQueryLocally } from "@/lib/ai";
import { executeQuery, formatResult } from "@/lib/answer";

export async function POST(request: NextRequest) {
  try {
    const { query, directory, markdown, platforms, owners, versions } = await request.json();

    if (!query || !directory) {
      return NextResponse.json(
        { success: false, message: "缺少 query 或 directory 参数" },
        { status: 400 }
      );
    }

    // 获取数据：优先使用已传递的 markdown，否则重新加载
    let records = loadAllCSVs(directory);
    let dataMarkdown = markdown;

    if (!dataMarkdown || records.length === 0) {
      records = loadAllCSVs(directory);
      dataMarkdown = recordsToMarkdown(records);
    }

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, message: "未找到 CSV 文件或目录为空" },
        { status: 404 }
      );
    }

    // 如果没有传入元数据，从数据中提取
    const availablePlatforms = platforms || Array.from(new Set(records.map((r) => r.platform)));
    const availableOwners = owners || Array.from(new Set(records.map((r) => r.owner)));
    const availableVersions = versions || Array.from(new Set(records.map((r) => r.version)));

    // AI 解析意图（传入完整上下文）
    const intent = await parseQueryWithAI(
      query,
      availablePlatforms,
      availableOwners,
      availableVersions,
      dataMarkdown
    );

    // 如果 AI 返回 invalid intent，使用本地规则
    const intentValid = intent && intent.mode && intent.mode !== "unknown";
    let finalIntent = intentValid ? intent : parseQueryLocally(query, availablePlatforms, availableOwners);

    // 执行查询
    const result = executeQuery(records, finalIntent);
    const answer = formatResult(result, finalIntent);

    return NextResponse.json({
      success: true,
      mode: finalIntent.mode,
      result,
      message: answer,
      intent: finalIntent, // 返回解析的意图用于调试
    });
  } catch (error) {
    console.error("Query error:", error);
    return NextResponse.json(
      { success: false, message: "服务器内部错误" },
      { status: 500 }
    );
  }
}