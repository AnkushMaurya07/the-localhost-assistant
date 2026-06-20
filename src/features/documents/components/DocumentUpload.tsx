"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSettings } from "@/lib/indexeddb";
import {
  uploadDocumentWithProgress,
  type UploadProgress,
} from "@/features/documents/lib/upload-with-progress";
import type { DocumentRecord } from "@/types";
import { FileUp, Loader2, Trash2, FileText, Upload } from "lucide-react";

export function DocumentUpload() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);

  const loadDocuments = useCallback(async () => {
    const response = await fetch("/api/documents");
    const data = await response.json();
    setDocuments(
      (data.documents ?? []).map(
        (d: DocumentRecord & { createdAt: string }) => ({
          ...d,
          createdAt: new Date(d.createdAt),
        })
      )
    );
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const processFile = useCallback(
    async (file: File) => {
      setUploading(true);
      setError(null);
      setProgress({ phase: "uploading", percent: 0, label: "Preparing…" });

      try {
        const settings = await getSettings();
        await uploadDocumentWithProgress(
          file,
          settings.embedModel,
          setProgress
        );
        await loadDocuments();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
        setTimeout(() => setProgress(null), 800);
      }
    },
    [loadDocuments]
  );

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
    e.target.value = "";
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/documents", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadDocuments();
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h2 className="text-lg font-semibold">Documents</h2>
        <p className="text-sm text-muted-foreground">
          Upload PDF, DOCX, TXT, or MD files for local document Q&A.
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-muted-foreground/50",
          uploading && "pointer-events-none opacity-80"
        )}
      >
        {uploading ? (
          <Loader2 className="size-10 animate-spin text-muted-foreground" />
        ) : (
          <Upload className="size-10 text-muted-foreground" />
        )}
        <div className="w-full max-w-xs text-center">
          <p className="text-sm font-medium">
            {uploading
              ? (progress?.label ?? "Uploading…")
              : "Drag and drop a file here"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            PDF, DOCX, TXT, or MD — max 20 MB
          </p>
          {uploading && progress && (
            <div className="mt-4 flex flex-col gap-1.5">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    progress.phase === "processing"
                      ? "animate-pulse bg-primary/70"
                      : "bg-primary"
                  )}
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {progress.phase === "processing"
                  ? "Server is parsing and creating embeddings"
                  : `${progress.percent}% uploaded`}
              </p>
            </div>
          )}
        </div>
        <input
          id="file-upload"
          type="file"
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
          onChange={handleUpload}
          disabled={uploading}
        />
        <Button
          variant="outline"
          className="gap-2"
          disabled={uploading}
          onClick={() => document.getElementById("file-upload")?.click()}
        >
          <FileUp className="size-4" />
          Browse files
        </Button>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-col gap-2">
        {documents.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No documents uploaded yet.
          </p>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div className="flex items-center gap-3">
                <FileText className="size-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{doc.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {doc.chunkCount} chunks · {(doc.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => handleDelete(doc.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
