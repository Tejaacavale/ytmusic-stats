# YT Stats

Visualize your YouTube and YouTube Music history using data exported from Google Takeout — no account login, no API key required for core features.

---

## Features

- **Activity Calendar** — GitHub-style heatmap showing every day you watched, with per-year navigation
- **Watch Timeline** — monthly area chart across your entire history
- **By Year / Weekday / Hour** — breakdowns showing when you watch most
- **Top Channels** — horizontal bar chart of your most-watched channels
- **Most Re-watched Videos** — ranked list of videos you've come back to
- **Top Artists & Albums** — from your YouTube Music library
- **Playlists & Subscriptions** — all your saved playlists and followed channels

All processing happens on your local Next.js server. Your data is never uploaded to any external service.

---

## Getting Your Data

1. Go to [Google Takeout](https://takeout.google.com/)
2. Deselect everything, then select **YouTube and YouTube Music**
3. Export and download the `.zip` file
4. Upload it to YT Stats

---

## Running Locally

```bash
git clone https://github.com/Tele29/ytmusic-stats.git
cd ytmusic-stats
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and drop in your Takeout ZIP.

### Optional: YouTube Data API enrichment

If you have a [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) key, paste it into the upload screen to fetch video durations, view counts, and thumbnails for your top 500 videos.

---

## Tech Stack

| Layer | Library |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI | [shadcn/ui](https://ui.shadcn.com/) + [Tailwind CSS v4](https://tailwindcss.com/) |
| Charts | [Recharts](https://recharts.org/) |
| ZIP parsing | [JSZip](https://stuk.github.io/jszip/) |
| HTML parsing | [cheerio](https://cheerio.js.org/) |
| CSV parsing | [PapaParse](https://www.papaparse.com/) |
| State | [Zustand](https://zustand-demo.pmnd.rs/) |

---

## Project Structure

```
src/
├── app/
│   ├── dashboard/page.tsx      # Main dashboard
│   ├── api/process/route.ts    # ZIP parsing endpoint
│   └── api/enrich/route.ts     # YouTube API enrichment endpoint
├── components/
│   ├── dashboard/              # Chart and display components
│   └── upload/                 # Upload flow components
└── lib/
    ├── parsers/                # Takeout file parsers (HTML, CSV)
    ├── stats/computeStats.ts   # All stats computation
    ├── types.ts                # Shared TypeScript interfaces
    └── utils.ts                # Shared helpers and constants
```

---

## License

MIT
