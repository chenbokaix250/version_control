import { QueryIntent } from "./types";

const MINIMAX_API_URL = `https://api.minimax.chat/v1/text/chatcompletion_pro?GroupId=${process.env.MINIMAX_GROUP_ID || "123456789"}`;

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