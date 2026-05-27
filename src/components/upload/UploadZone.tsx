"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDataStore } from "@/store/useDataStore";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function UploadZone() {
  const router = useRouter();
  const { setStatus, setError, setData, setProgress, apiKey, status } = useDataStore();
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.name.endsWith(".zip")) {
        setError("Please upload a .zip file from Google Takeout.");
        return;
      }

      setStatus("uploading");
      setProgress("Uploading ZIP...");

      const formData = new FormData();
      formData.append("file", file);

      try {
        setStatus("processing");
        setProgress("Parsing your watch history...");

        const res = await fetch("/api/process", { method: "POST", body: formData });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Processing failed");
        }

        const { parsed, stats } = await res.json();
        setData(parsed, stats);

        // Kick off enrichment if API key provided
        if (apiKey && parsed.watchHistory.length > 0) {
          setStatus("enriching");
          setProgress("Enriching with YouTube data...");
          const videoIds = [
            ...new Set(
              parsed.watchHistory.map((e: { videoId?: string }) => e.videoId).filter(Boolean)
            ),
          ].slice(0, 500) as string[];

          const enrichRes = await fetch("/api/enrich", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ videoIds, apiKey }),
          });

          if (enrichRes.ok) {
            const { enrichments } = await enrichRes.json();
            useDataStore.getState().addEnrichments(enrichments);
          }
        }

        router.push("/dashboard");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    },
    [setStatus, setError, setData, setProgress, apiKey, router]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const busy = status !== "idle" && status !== "error";

  return (
    <label
      className={cn(
        "relative flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-12 cursor-pointer transition-colors",
        dragging
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/60 hover:bg-muted/30",
        busy && "pointer-events-none opacity-60"
      )}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept=".zip"
        className="sr-only"
        onChange={onInputChange}
        disabled={busy}
      />
      <div className="text-5xl select-none">📦</div>
      <div className="text-center">
        <p className="font-semibold text-lg">Drop your Takeout ZIP here</p>
        <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
      </div>
      <Button variant="outline" size="sm" tabIndex={-1} disabled={busy}>
        Choose file
      </Button>
      <p className="text-xs text-muted-foreground/70 text-center max-w-xs">
        Your data never leaves your device — everything is processed locally in
        your browser.
      </p>
    </label>
  );
}
