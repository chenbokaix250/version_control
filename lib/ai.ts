import { QueryIntent, VersionRecord } from "./types";

const MINIMAX_API_URL = "https://api.minimax.chat/v1/text/chatcompletion_pro";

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

// 本地规则解析器 - 作为 AI 不可用时的回退
export function parseQueryLocally(
  userQuery: string,
  availablePlatforms: string[],
  availableOwners: string[]
): { mode: string; intent: QueryIntent; answer: string } {
  const query = userQuery.trim();

  // 版本号正则
  const versionMatch = query.match(/V?(\d+\.\d+\.\d+)/i);
  const version = versionMatch ? `V${versionMatch[1]}` : null;

  // 平台名
  const platformMatch = query.match(/X\d/i);
  const mentionedPlatform = platformMatch ? platformMatch[0].toUpperCase() : null;

  // 负责人
  const ownerMatch = availableOwners.find(owner => query.includes(owner));

  // 跨平台查询
  const crossPlatformMatch = query.match(/X(\d)\s*(?:到|->|→|对比)\s*X(\d)/i);
  if (crossPlatformMatch) {
    const intent = {
      mode: "cross_platform" as const,
      targetPlatforms: [`X${crossPlatformMatch[1]}`, `X${crossPlatformMatch[2]}`],
    };
    return { mode: "local", intent, answer: `跨平台对比：X${crossPlatformMatch[1]} 和 X${crossPlatformMatch[2]}` };
  }

  // 多个平台
  const allPlatforms = query.match(/X\d/gi) || [];
  const uniquePlatforms = Array.from(new Set(allPlatforms.map(p => p.toUpperCase())));
  if (uniquePlatforms.length >= 2) {
    const intent = { mode: "cross_platform" as const, targetPlatforms: uniquePlatforms };
    return { mode: "local", intent, answer: `跨平台查询：${uniquePlatforms.join(" 和 ")}` };
  }

  // 负责人查询
  if (ownerMatch) {
    const intent = {
      mode: "owner_to_features" as const,
      owner: ownerMatch,
      platform: mentionedPlatform || undefined,
    };
    return { mode: "local", intent, answer: `${ownerMatch} 的合入记录` };
  }

  // 特性查询
  const featurePatterns = [
    /登录功能/, /搜索功能/, /微信登录/, /短信验证码/, /购物车/,
    /订单列表/, /个人中心/, /头像裁剪/, /注册流程/, /首页推荐/,
    /推送通知/, /视频展示/, /搜索历史/, /用户等级/, /数据埋点/,
    /监控告警/, /站内信/,
  ];

  for (const pattern of featurePatterns) {
    const match = query.match(pattern);
    if (match) {
      const intent = { mode: "feature_to_versions" as const, keyword: match[0] };
      return { mode: "local", intent, answer: `包含 "${match[0]}" 的记录` };
    }
  }

  // 单个特性词
  const commonFeatures = query.match(/登录|搜索|微信|短信|购物|订单|个人|头像|注册|推荐|推送|视频|历史|等级|埋点|监控|信|构建|灰度|微前端|SSR|骨架|手势|表格|虚拟|懒加载|React|TypeScript/g);
  if (commonFeatures && !version) {
    const intent = { mode: "feature_to_versions" as const, keyword: commonFeatures[0] };
    return { mode: "local", intent, answer: `包含 "${commonFeatures[0]}" 的记录` };
  }

  // 版本查询
  if (version) {
    const intent = {
      mode: "version_to_features" as const,
      version,
      platform: mentionedPlatform || undefined,
    };
    return { mode: "local", intent, answer: `${mentionedPlatform || "所有平台"} ${version} 的合入记录` };
  }

  return { mode: "unknown", intent: { mode: "unknown" }, answer: "无法理解您的问题" };
}

// 直接让 AI 理解 Markdown 数据并生成回答
export async function generateAIAnswer(
  userQuery: string,
  markdownData: string,
  availablePlatforms: string[],
  availableOwners: string[],
  availableVersions: string[]
): Promise<{ answer: string; mode: string }> {
  const prompt = `你是一个专业的版本管理助手，擅长分析和回答关于版本记录的问题。

## 已知数据（Markdown 表格格式）
${markdownData}

## 可用筛选条件
平台：${availablePlatforms.join(", ")}
负责人：${availableOwners.join(", ")}
版本：${availableVersions.join(", ")}

## 用户问题
${userQuery}

## 回答要求
1. 仔细阅读 Markdown 表格中的数据，理解用户的问题
2. 从数据中筛选出符合条件的信息
3. 用自然语言给出清晰、准确的回答
4. 可以对数据进行归纳总结，指出关键信息
5. 如果数据不足以回答，说明情况

请直接回答（不需要返回 JSON 或任何格式，只用自然语言）：`;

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
            sender_name: "user",
            sender_type: "USER"
          }
        ],
        temperature: 0.7,
        bot_setting: [{
          bot_name: "assistant",
          content: "你是一个专业的版本管理助手，擅长分析和回答关于版本记录的问题。"
        }],
        reply_constraints: {
          streamer: false,
          sender_type: "BOT",
          sender_name: "assistant"
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`AI API error: ${response.status} ${errorText}`);
      return parseQueryLocally(userQuery, availablePlatforms, availableOwners);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return parseQueryLocally(userQuery, availablePlatforms, availableOwners);
    }

    return { answer: content, mode: "ai_generated" };
  } catch (error) {
    console.error("AI parse error:", error);
    return parseQueryLocally(userQuery, availablePlatforms, availableOwners);
  }
}