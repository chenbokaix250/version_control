import { QueryIntent, VersionRecord } from "./types";

// 查询模式枚举
export type QueryMode = "version_to_features" | "feature_to_versions" | "owner_to_features" | "cross_platform" | "unknown";

// 解析查询意图
export async function parseIntent(
  userQuery: string,
  availablePlatforms: string[],
  availableOwners: string[],
  availableVersions: string[],
  markdownData: string,
  apiKey: string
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
1. 版本查特性：问某个版本合入了什么特性
2. 特性查版本：问某个特性在哪些版本出现
3. 负责人查特性：问某个负责人做了什么（匹配负责人字段）
4. 跨平台查询：对比多个平台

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
    const response = await fetch("https://api.minimax.chat/v1/text/chatcompletion_pro?GroupId=123456789", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "MiniMax-Text-01",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      console.error("AI API error:", response.status);
      return { mode: "unknown" };
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "{}";

    const intent = JSON.parse(content) as QueryIntent;
    return intent;
  } catch (error) {
    console.error("AI parse error:", error);
    return { mode: "unknown" };
  }
}

// 执行查询
export function executeQuery(
  records: VersionRecord[],
  intent: QueryIntent
): VersionRecord[] {
  switch (intent.mode) {
    case "version_to_features":
      return records.filter(r => {
        const matchVersion = !intent.version || r.version === intent.version;
        const matchPlatform = !intent.platform || r.platform === intent.platform;
        return matchVersion && matchPlatform;
      });

    case "feature_to_versions":
      if (!intent.keyword) return [];
      const keyword = intent.keyword.toLowerCase();
      return records.filter(r =>
        r.feature.toLowerCase().includes(keyword) ||
        r.module.toLowerCase().includes(keyword)
      );

    case "owner_to_features":
      if (!intent.owner) return [];
      return records.filter(r => r.owner === intent.owner);

    case "cross_platform":
      if (!intent.targetPlatforms || intent.targetPlatforms.length < 2) return [];
      return records.filter(r => intent.targetPlatforms!.includes(r.platform));

    default:
      return [];
  }
}

// 生成分结果的文本描述
export function formatResult(
  records: VersionRecord[],
  intent: QueryIntent
): string {
  if (records.length === 0) {
    return "未找到匹配的记录";
  }

  switch (intent.mode) {
    case "version_to_features":
      const versions = Array.from(new Set(records.map(r => `${r.platform} ${r.version}`)));
      return versions.map(v => {
        const versionRecords = records.filter(r => `${r.platform} ${r.version}` === v);
        return `${v} 合入了 ${versionRecords.length} 个特性：\n` +
          versionRecords.map(r => `  - ${r.module}: ${r.feature} (${r.owner}, ${r.date})`).join("\n");
      }).join("\n");

    case "feature_to_versions":
      return `包含 "${intent.keyword}" 的记录：\n` +
        records.map(r => `  - ${r.platform} ${r.version}: ${r.feature} (${r.owner}, ${r.date})`).join("\n");

    case "owner_to_features":
      return `${intent.owner} 的合入记录：\n` +
        records.map(r => `  - ${r.platform} ${r.version} ${r.module}: ${r.feature} (${r.date})`).join("\n");

    case "cross_platform":
      const byPlatform = new Map<string, VersionRecord[]>();
      for (const r of records) {
        if (!byPlatform.has(r.platform)) byPlatform.set(r.platform, []);
        byPlatform.get(r.platform)!.push(r);
      }
      return "跨平台对比：\n" +
        Array.from(byPlatform.entries()).map(([platform, recs]) =>
          `${platform}: ${recs.length} 条记录\n` +
          recs.slice(0, 3).map(r => `  - ${r.version} ${r.module}: ${r.feature}`).join("\n") +
          (recs.length > 3 ? `  ... 还有 ${recs.length - 3} 条` : "")
        ).join("\n");

    default:
      return `${records.length} 条记录`;
  }
}