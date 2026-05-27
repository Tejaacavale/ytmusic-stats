"use client";

import { useDataStore } from "@/store/useDataStore";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ApiKeyInput() {
  const apiKey = useDataStore((s) => s.apiKey);
  const setApiKey = useDataStore((s) => s.setApiKey);

  return (
    <div className="space-y-1">
      <Label htmlFor="apikey" className="text-sm text-muted-foreground">
        YouTube Data API v3 Key{" "}
        <span className="text-xs">(optional — enables video details)</span>
      </Label>
      <Input
        id="apikey"
        type="password"
        placeholder="AIza..."
        value={apiKey}
        onChange={(e) => setApiKey(e.target.value)}
        className="font-mono text-sm"
      />
    </div>
  );
}
