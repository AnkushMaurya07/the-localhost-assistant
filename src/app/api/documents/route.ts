import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  DATA_DIR,
  DEFAULT_EMBED_MODEL,
  MAX_UPLOAD_SIZE_MB,
  ALLOWED_EXTENSIONS,
} from "@/lib/constants";
import { chunkText } from "@/services/chunker";
import {
  ensureDataDir,
  parseDocument,
  saveUpload,
} from "@/services/document-parser";
import { upsertChunks, deleteDocumentChunks } from "@/services/lancedb";
import type { DocumentRecord } from "@/types";

interface DocumentIndexEntry {
  id: string;
  name: string;
  type: string;
  size: number;
  chunkCount: number;
  createdAt: string;
  textPath: string;
}

async function getIndex(): Promise<DocumentIndexEntry[]> {
  const indexPath = path.join(DATA_DIR, "documents", "index.json");
  try {
    const raw = await fs.readFile(indexPath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function saveIndex(entries: DocumentIndexEntry[]): Promise<void> {
  const indexPath = path.join(DATA_DIR, "documents", "index.json");
  await fs.writeFile(indexPath, JSON.stringify(entries, null, 2));
}

export async function GET() {
  try {
    const entries = await getIndex();
    const documents: DocumentRecord[] = entries.map((e) => ({
      id: e.id,
      name: e.name,
      type: e.type,
      size: e.size,
      chunkCount: e.chunkCount,
      createdAt: new Date(e.createdAt),
    }));
    return NextResponse.json({ documents });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to list documents" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureDataDir(DATA_DIR);

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const embedModel =
      (formData.get("embedModel") as string) || DEFAULT_EMBED_MODEL;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
      return NextResponse.json(
        { error: `Unsupported file type. Allowed: ${ALLOWED_EXTENSIONS.join(", ")}` },
        { status: 400 }
      );
    }

    const maxBytes = MAX_UPLOAD_SIZE_MB * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds ${MAX_UPLOAD_SIZE_MB}MB limit` },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await parseDocument(buffer, file.name);
    const chunks = chunkText(text);

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No text content found in file" },
        { status: 400 }
      );
    }

    const documentId = crypto.randomUUID();
    const textPath = path.join(
      DATA_DIR,
      "documents",
      `${documentId}.txt`
    );
    await fs.writeFile(textPath, text);
    await saveUpload(DATA_DIR, file.name, buffer);

    const chunkRecords = chunks.map((chunkText, index) => ({
      id: `${documentId}-${index}`,
      documentId,
      documentName: file.name,
      text: chunkText,
    }));

    await upsertChunks(chunkRecords, embedModel);

    const entry: DocumentIndexEntry = {
      id: documentId,
      name: file.name,
      type: file.type || path.extname(file.name),
      size: file.size,
      chunkCount: chunks.length,
      createdAt: new Date().toISOString(),
      textPath,
    };

    const index = await getIndex();
    index.push(entry);
    await saveIndex(index);

    return NextResponse.json({
      document: {
        id: entry.id,
        name: entry.name,
        type: entry.type,
        size: entry.size,
        chunkCount: entry.chunkCount,
        createdAt: entry.createdAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: "Document ID required" }, { status: 400 });
    }

    const index = await getIndex();
    const entry = index.find((e) => e.id === id);
    if (!entry) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    await deleteDocumentChunks(id);
    try {
      await fs.unlink(entry.textPath);
    } catch {
      // file may already be gone
    }

    await saveIndex(index.filter((e) => e.id !== id));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Delete failed" },
      { status: 500 }
    );
  }
}
