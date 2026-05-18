import { NextRequest, NextResponse } from "next/server";
import { loadAllCSVs } from "@/lib/csv";
import { recordsToMarkdown, generateAIAnswer } from "@/lib/ai";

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

    // 让 AI 直接理解 Markdown 数据并生成回答
    const { answer, mode } = await generateAIAnswer(
      query,
      dataMarkdown,
      availablePlatforms,
      availableOwners,
      availableVersions
    );

    return NextResponse.json({
      success: true,
      mode,
      result: records, // 返回原始数据让前端渲染表格
      message: answer,
    });
  } catch (error) {
    console.error("Query error:", error);
    return NextResponse.json(
      { success: false, message: "服务器内部错误" },
      { status: 500 }
    );
  }
}