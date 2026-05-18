import fs from "fs";
import path from "path";
import { VersionRecord } from "./types";

const REQUIRED_HEADERS = ["平台", "版本", "负责人", "模块", "合入特性", "时间"];

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCSV(filePath: string): VersionRecord[] {
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.trim().split("\n");

    if (lines.length < 2) return [];

    const headers = parseCSVLine(lines[0]);

    const headerIndex: Record<string, number> = {};
    for (const h of REQUIRED_HEADERS) {
      const idx = headers.indexOf(h);
      if (idx === -1) return [];
      headerIndex[h] = idx;
    }

    const records: VersionRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      const record: VersionRecord = {
        platform: values[headerIndex["平台"]] || "",
        version: values[headerIndex["版本"]] || "",
        owner: values[headerIndex["负责人"]] || "",
        module: values[headerIndex["模块"]] || "",
        feature: values[headerIndex["合入特性"]] || "",
        date: values[headerIndex["时间"]] || "",
      };
      records.push(record);
    }

    return records;
  } catch {
    return [];
  }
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
