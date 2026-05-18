import { NextRequest, NextResponse } from "next/server";
import { loadAllCSVs, listCSVFiles } from "@/lib/csv";
import { recordsToMarkdown } from "@/lib/ai";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const directory = searchParams.get("directory");

  if (!directory) {
    return NextResponse.json(
      { success: false, message: "缺少 directory 参数" },
      { status: 400 }
    );
  }

  try {
    // 加载 CSV 数据
    const records = loadAllCSVs(directory);

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, message: "未找到 CSV 文件或目录为空" },
        { status: 404 }
      );
    }

    // 转换为 Markdown
    const markdown = recordsToMarkdown(records);

    // 获取文件列表
    const files = listCSVFiles(directory);

    return NextResponse.json({
      success: true,
      markdown,
      records,
      files,
      summary: {
        totalRecords: records.length,
        platforms: Array.from(new Set(records.map(r => r.platform))),
        versions: Array.from(new Set(records.map(r => r.version))),
        owners: Array.from(new Set(records.map(r => r.owner))),
      }
    });
  } catch (error) {
    console.error("Load error:", error);
    return NextResponse.json(
      { success: false, message: "加载失败" },
      { status: 500 }
    );
  }
}