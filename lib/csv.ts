import fs from "fs";
import path from "path";
import { VersionRecord } from "./types";

export function parseCSV(filePath: string): VersionRecord[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.trim().split("\n");

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim());
  const records: VersionRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim());
    const record: VersionRecord = {
      platform: values[headers.indexOf("平台")] || "",
      version: values[headers.indexOf("版本")] || "",
      owner: values[headers.indexOf("负责人")] || "",
      module: values[headers.indexOf("模块")] || "",
      feature: values[headers.indexOf("合入特性")] || "",
      date: values[headers.indexOf("时间")] || "",
    };
    records.push(record);
  }

  return records;
}

export function loadAllCSVs(directory: string): VersionRecord[] {
  if (!fs.existsSync(directory)) {
    return [];
  }

  const files = fs.readdirSync(directory).filter((f) => f.endsWith(".csv"));
  const allRecords: VersionRecord[] = [];

  for (const file of files) {
    const filePath = path.join(directory, file);
    const records = parseCSV(filePath);
    allRecords.push(...records);
  }

  return allRecords;
}

export function listCSVFiles(directory: string): string[] {
  if (!fs.existsSync(directory)) {
    return [];
  }
  return fs.readdirSync(directory).filter((f) => f.endsWith(".csv"));
}
