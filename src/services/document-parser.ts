import "server-only";

import { promises as fs } from "fs";
import path from "path";
import mammoth from "mammoth";

export async function parseDocument(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const ext = path.extname(filename).toLowerCase();

  if (ext === ".pdf") {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }

  if (ext === ".docx") {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (ext === ".txt" || ext === ".md") {
    return buffer.toString("utf-8");
  }

  throw new Error(`Unsupported file type: ${ext}`);
}

export async function ensureDataDir(dataDir: string): Promise<void> {
  const dirs = [
    dataDir,
    path.join(dataDir, "documents"),
    path.join(dataDir, "vectors"),
    path.join(dataDir, "uploads"),
  ];

  for (const dir of dirs) {
    await fs.mkdir(dir, { recursive: true });
  }
}

export async function saveUpload(
  dataDir: string,
  filename: string,
  buffer: Buffer
): Promise<string> {
  const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const filePath = path.join(dataDir, "uploads", safeName);
  await fs.writeFile(filePath, buffer);
  return filePath;
}
