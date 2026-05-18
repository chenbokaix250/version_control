export interface VersionRecord {
  platform: string;   // 平台 X1/X2/X3
  version: string;    // 版本 V1.00.00
  owner: string;      // 负责人
  module: string;     // 模块
  feature: string;    // 合入特性
  date: string;       // 时间 YYYY-MM-DD
}

export type QueryMode =
  | "version_to_features"  // 版本查特性
  | "feature_to_versions"  // 特性查版本
  | "owner_to_features"     // 负责人查特性
  | "cross_platform"       // 跨平台查询
  | "unknown";             // 无法解析

export interface QueryIntent {
  mode: QueryMode;
  platform?: string;
  version?: string;
  keyword?: string;
  owner?: string;           // 新增：负责人
  targetPlatforms?: string[];
}

export interface QueryRequest {
  query: string;
  directory: string;
}

export interface QueryResponse {
  success: boolean;
  mode: QueryMode;
  result: VersionRecord[];
  message: string;
}