import { QueryIntent, VersionRecord } from "./types";

const MINIMAX_API_URL = `https://api.minimax.chat/v1/text/chatcompletion_pro?GroupId=${process.env.MINIMAX_GROUP_ID || "123456789"}`;

// 将 CSV 记录转换为 Markdown 表格
export function recordsToMarkdown(records: VersionRecord[]): string {
  if (records.length === 0) return "无数据";

  const platforms = Array.from(new Set(records.map(r => r.platform)));
  let markdown = "# 版本管理记录\n\n";

  for (const platform of platforms) {
    const platformRecords = records.filter(r => r.platform === platform);
    const versions = Array.from(new Set(platformRecords.map(r => r.version)));

    markdown += `## ${platform} 平台\n\n`;

    for (const version of versions) {
      const versionRecords = platformRecords.filter(r => r.version === version);
      markdown += `### ${version}\n\n`;
      markdown += `| 平台 | 版本 | 负责人 | 模块 | 合入特性 | 时间 |\n`;
      markdown += `|------|------|--------|------|----------|------|\n`;
      for (const r of versionRecords) {
        markdown += `| ${r.platform} | ${r.version} | ${r.owner} | ${r.module} | ${r.feature} | ${r.date} |\n`;
      }
      markdown += "\n";
    }
  }

  return markdown;
}

// 本地规则解析器
export function parseQueryLocally(userQuery: string, availablePlatforms: string[]): QueryIntent {
  const query = userQuery.trim();

  // 版本号正则 (V1.00.00 或 1.00.00)
  const versionMatch = query.match(/V?(\d+\.\d+\.\d+)/i);
  const version = versionMatch ? `V${versionMatch[1]}` : null;

  // 检查平台名 (X1, X2, X3 等)
  const platformMatch = query.match(/X\d/i);
  const mentionedPlatform = platformMatch ? platformMatch[0].toUpperCase() : null;

  // 检查跨平台查询 (X1 到 X2, X1 -> X2, 对比 X1 X2)
  const crossPlatformMatch = query.match(/X(\d)\s*(?:到|->|→|对比)\s*X(\d)/i);
  if (crossPlatformMatch) {
    return {
      mode: "cross_platform",
      targetPlatforms: [`X${crossPlatformMatch[1]}`, `X${crossPlatformMatch[2]}`],
    };
  }

  // 多个平台提及 (X1 X2 X3)
  const allPlatforms = query.match(/X\d/gi) || [];
  const uniquePlatforms = Array.from(new Set(allPlatforms.map(p => p.toUpperCase())));
  if (uniquePlatforms.length >= 2) {
    return {
      mode: "cross_platform",
      targetPlatforms: uniquePlatforms,
    };
  }

  // 特性查询 - 提取关键词（保留完整匹配）
  const featurePatterns = [
    /登录功能/,
    /搜索功能/,
    /微信登录/,
    /短信验证码/,
    /购物车/,
    /订单列表/,
    /个人中心/,
    /头像裁剪/,
    /注册流程/,
    /首页推荐/,
    /推送通知/,
    /视频展示/,
    /搜索历史/,
    /用户等级/,
    /数据埋点/,
    /监控告警/,
    /站内信/,
  ];

  for (const pattern of featurePatterns) {
    const match = query.match(pattern);
    if (match) {
      return {
        mode: "feature_to_versions",
        keyword: match[0],
      };
    }
  }

  // 提取常见特性词（单个词）
  const commonFeatures = query.match(/登录|搜索|微信|短信|购物|订单|个人|头像|注册|推荐|推送|视频|历史|等级|埋点|监控|信|构建|灰度|微前端|SSR|骨架|手势|表格|虚拟|懒加载|React|TypeScript/g);
  if (commonFeatures && !version) {
    return {
      mode: "feature_to_versions",
      keyword: commonFeatures[0],
    };
  }

  // 如果有版本号，返回版本查询
  if (version) {
    return {
      mode: "version_to_features",
      version,
      platform: mentionedPlatform || undefined,
    };
  }

  return { mode: "unknown" };
}

// AI 增强解析 - 传入 Markdown 格式的数据供 AI 参考
export async function parseQueryWithAI(
  userQuery: string,
  availablePlatforms: string[],
  markdownData?: string
): Promise<QueryIntent> {
  const platformsStr = availablePlatforms.join(", ");

  // 构建带有数据上下文的 prompt
  const dataContext = markdownData
    ? `\n\n## 当前数据（Markdown 表格格式）：\n${markdownData}\n\n请基于以上数据回答用户的查询。`
    : "";

  const prompt = `你是一个版本管理查询助手。需要从用户的自然语言中提取查询意图。

用户可能的提问方式：
1. 版本查特性："V1.00.00 合入了什么"、"查看 X1 的 V1.01.00"、"X2 有哪些版本"
2. 特性查版本："登录功能在哪些版本"、"搜索功能合入情况"、"哪些版本有登录模块"
3. 跨平台查询："X1 哪些特性要合到 X2"、"对比 X1 和 X3"、"X2 和 X3 都有什么特性"

可用的平台：${platformsStr}${dataContext}

请分析用户输入并返回 JSON 格式的查询意图：
{
  "mode": "version_to_features" | "feature_to_versions" | "cross_platform" | "unknown",
  "platform": "X1",
  "version": "V1.00.00",
  "keyword": "登录",
  "targetPlatforms": ["X1", "X2"]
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

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(`AI API error: ${response.status} ${response.statusText}`, errorText);
      return { mode: "unknown" };
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";

    // 解析 JSON 响应
    let intent: QueryIntent;
    try {
      intent = JSON.parse(content) as QueryIntent;
    } catch {
      console.error("Failed to parse AI response as JSON:", content);
      return { mode: "unknown" };
    }
    return intent;
  } catch (error) {
    console.error("AI parse error:", error);
    return { mode: "unknown" };
  }
}