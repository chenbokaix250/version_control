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
export function parseQueryLocally(
  userQuery: string,
  availablePlatforms: string[],
  availableOwners: string[]
): QueryIntent {
  const query = userQuery.trim();

  // 版本号正则 (V1.00.00 或 1.00.00)
  const versionMatch = query.match(/V?(\d+\.\d+\.\d+)/i);
  const version = versionMatch ? `V${versionMatch[1]}` : null;

  // 检查平台名 (X1, X2, X3 等)
  const platformMatch = query.match(/X\d/i);
  const mentionedPlatform = platformMatch ? platformMatch[0].toUpperCase() : null;

  // 检查负责人
  const ownerMatch = availableOwners.find(owner =>
    query.includes(owner) || query.includes(owner.replace(/^".*"$/, ''))
  );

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

  // 负责人查询
  if (ownerMatch) {
    return {
      mode: "owner_to_features",
      owner: ownerMatch,
      platform: mentionedPlatform || undefined,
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

// AI 增强解析 - 传入完整上下文供 AI 参考
export async function parseQueryWithAI(
  userQuery: string,
  availablePlatforms: string[],
  availableOwners: string[],
  availableVersions: string[],
  markdownData: string
): Promise<QueryIntent> {
  const prompt = `你是一个版本管理查询助手。基于以下数据回答用户的查询。

## 可用信息
平台：${availablePlatforms.join(", ")}
负责人：${availableOwners.join(", ")}
版本：${availableVersions.slice(0, 10).join(", ")}${availableVersions.length > 10 ? "..." : ""}

## 数据格式
${markdownData}

## 用户查询
${userQuery}

## 任务
分析用户查询，判断意图并提取参数：
1. 版本查特性：问某个版本合入了什么特性（如"V1.00.00合入了什么"）
2. 特性查版本：问某个特性在哪些版本出现（如"登录功能在哪些版本"）
3. 负责人查特性：问某个负责人做了什么（如"张三做了什么"、"李四合入了什么"）
4. 跨平台查询：对比多个平台（如"X1到X2"、"对比X1和X3"）

返回 JSON 格式：
{
  "mode": "version_to_features" | "feature_to_versions" | "owner_to_features" | "cross_platform" | "unknown",
  "platform": "X1",  // 可选
  "version": "V1.00.00",  // 可选
  "keyword": "登录",  // 特性关键词，可选
  "owner": "张三",  // 负责人，可选
  "targetPlatforms": ["X1", "X2"]  // 跨平台查询时必填
}

只返回 JSON，不要其他内容。`;

  try {
    const response = await fetch(MINIMAX_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.MINIMAX_API_KEY}`,
      },
      body: JSON.stringify({
        model: "MiniMax-Text-01",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      console.error(`AI API error: ${response.status} ${response.statusText}`);
      return { mode: "unknown" };
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";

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