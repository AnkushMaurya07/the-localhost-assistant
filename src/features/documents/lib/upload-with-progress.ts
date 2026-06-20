export interface UploadProgress {
  phase: "uploading" | "processing";
  percent: number;
  label: string;
}

export function uploadDocumentWithProgress(
  file: File,
  embedModel: string,
  onProgress: (progress: UploadProgress) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("embedModel", embedModel);

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 80);
        onProgress({
          phase: "uploading",
          percent,
          label: `Uploading… ${percent}%`,
        });
      } else {
        onProgress({
          phase: "uploading",
          percent: 40,
          label: "Uploading…",
        });
      }
    });

    xhr.addEventListener("loadstart", () => {
      onProgress({
        phase: "uploading",
        percent: 5,
        label: "Starting upload…",
      });
    });

    xhr.upload.addEventListener("load", () => {
      onProgress({
        phase: "processing",
        percent: 85,
        label: "Parsing and embedding…",
      });
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress({
          phase: "processing",
          percent: 100,
          label: "Done",
        });
        resolve();
        return;
      }

      try {
        const data = JSON.parse(xhr.responseText) as { error?: string };
        reject(new Error(data.error ?? `Upload failed (${xhr.status})`));
      } catch {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error during upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload cancelled"));
    });

    xhr.open("POST", "/api/documents");
    xhr.send(formData);
  });
}
