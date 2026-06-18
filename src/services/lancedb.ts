import "server-only";

import path from "path";
import { DATA_DIR } from "@/lib/constants";
import { ensureDataDir } from "@/services/document-parser";
import { generateEmbedding } from "@/services/ollama";

export interface DocumentChunk {
  id: string;
  documentId: string;
  documentName: string;
  text: string;
  vector: number[];
}

const TABLE_NAME = "documents";

async function getDb() {
  await ensureDataDir(DATA_DIR);
  const lancedb = await import("@lancedb/lancedb");
  const dbPath = path.join(DATA_DIR, "vectors");
  return lancedb.connect(dbPath);
}

export async function upsertChunks(
  chunks: Omit<DocumentChunk, "vector">[],
  embedModel: string
): Promise<void> {
  if (chunks.length === 0) return;

  const db = await getDb();
  const records: DocumentChunk[] = [];

  for (const chunk of chunks) {
    const vector = await generateEmbedding(chunk.text, embedModel);
    records.push({ ...chunk, vector });
  }

  const tableNames = await db.tableNames();

  if (tableNames.includes(TABLE_NAME)) {
    const table = await db.openTable(TABLE_NAME);
    await table.add(records as unknown as Record<string, unknown>[]);
  } else {
    await db.createTable(
      TABLE_NAME,
      records as unknown as Record<string, unknown>[]
    );
  }
}

export async function searchChunks(
  query: string,
  embedModel: string,
  topK = 5
): Promise<DocumentChunk[]> {
  const db = await getDb();
  const tableNames = await db.tableNames();

  if (!tableNames.includes(TABLE_NAME)) {
    return [];
  }

  const table = await db.openTable(TABLE_NAME);
  const queryVector = await generateEmbedding(query, embedModel);

  const results = await table
    .vectorSearch(queryVector)
    .limit(topK)
    .toArray();

  return results as unknown as DocumentChunk[];
}

export async function deleteDocumentChunks(documentId: string): Promise<void> {
  const db = await getDb();
  const tableNames = await db.tableNames();

  if (!tableNames.includes(TABLE_NAME)) return;

  const table = await db.openTable(TABLE_NAME);
  await table.delete(`documentId = '${documentId}'`);
}
