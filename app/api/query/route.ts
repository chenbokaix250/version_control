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
      return NextResponse.json(
        { success: false, message: "未找到 CSV 文件或目录为空" },
        { status: 404 }
      );
    }

    // 提取可用平台列表
    const platforms = Array.from(new Set(records.map((r) => r.platform)));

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