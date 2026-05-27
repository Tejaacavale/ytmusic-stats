import { UploadZone } from "@/components/upload/UploadZone";
import { ApiKeyInput } from "@/components/upload/ApiKeyInput";
import { ProcessingStatus } from "@/components/upload/ProcessingStatus";

export default function Home() {
  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            <span className="text-red-500">YT</span> Stats
          </h1>
          <p className="text-muted-foreground text-sm">
            Your personal YouTube listening &amp; watching analytics, powered by
            Google Takeout.
          </p>
        </div>

        {/* Upload */}
        <UploadZone />

        {/* API Key */}
        <ApiKeyInput />

        {/* Status */}
        <ProcessingStatus />

        {/* How-to */}
        <details className="text-xs text-muted-foreground space-y-1 cursor-pointer">
          <summary className="font-medium select-none">
            How to get your Takeout ZIP
          </summary>
          <ol className="mt-2 list-decimal list-inside space-y-1 leading-relaxed">
            <li>
              Go to{" "}
              <a
                href="https://takeout.google.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                takeout.google.com
              </a>
            </li>
            <li>Deselect all, then select &quot;YouTube and YouTube Music&quot;</li>
            <li>Click &quot;Next step&quot; → &quot;Create export&quot;</li>
            <li>Download the ZIP and drop it above</li>
          </ol>
        </details>
      </div>
    </main>
  );
}
