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