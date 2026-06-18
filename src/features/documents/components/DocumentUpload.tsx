"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/indexeddb";
import type { DocumentRecord } from "@/types";
import { FileUp, Loader2, Trash2, FileText } from "lucide-react";

export function DocumentUpload() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const settings = await getSettings();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("embedModel", settings.embedModel);

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Upload failed");

      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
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

      <div>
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
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <FileUp className="size-4" />
          )}
          {uploading ? "Uploading..." : "Upload file"}
        </Button>
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      </div>

      <div className="flex flex-col gap-2">
        {documents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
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
