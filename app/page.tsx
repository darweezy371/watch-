"use client";

import { useCallback, useEffect, useState } from "react";

type Platform = "home" | "tiktok" | "youtube" | "twitch";
type TikTokTab = "funny" | "rl" | "chess" | "saved";

type VideoItem = {
  id: string;
  title: string;
  author: string;
};

const TIKTOK_TABS: { id: TikTokTab; label: string }[] = [
  { id: "funny", label: "FUNNY" },
  { id: "rl", label: "ROCKET LEAGUE" },
  { id: "chess", label: "CHESS" },
  { id: "saved", label: "SAVED" },
];

const YOUTUBE_PRESETS = [
  { label: "Rocket League", query: "rocket league highlights" },
  { label: "GothamChess", query: "gothamchess" },
  { label: "Funny Clips", query: "try not to laugh shorts" },
  { label: "Lo-Fi / Music", query: "lofi hip hop radio" },
];

const TWITCH_CHANNELS = [
  "rocketleague",
  "gothamchess",
  "chess",
  "jynxzi",
  "caseoh_",
  "kai_cenat",
];

export default function HeraldWatch() {
  const [platform, setPlatform] = useState<Platform>("home");
  const [hostDomain, setHostDomain] = useState<string>("watch-zeta.vercel.app");

  const [ttTab, setTtTab] = useState<TikTokTab>("funny");
  const [ttVideos, setTtVideos] = useState<VideoItem[]>([]);
  const [ttIndex, setTtIndex] = useState<number>(0);
  const [ttLoading, setTtLoading] = useState<boolean>(false);
  const [ttSaved, setTtSaved] = useState<VideoItem[]>([]);
  const [ttSearch, setTtSearch] = useState<string>("");

  const [ytQuery, setYtQuery] = useState<string>("rocket league highlights");
  const [ytInput, setYtInput] = useState<string>("");

  const [twitchChannel, setTwitchChannel] = useState<string>("rocketleague");
  const [twitchInput, setTwitchInput] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hostname) {
      setHostDomain(window.location.hostname);
    }
    try {
      const raw = localStorage.getItem("herald_saved_tiktoks");
      if (raw) setTtSaved(JSON.parse(raw));
    } catch {}
  }, []);

  const loadTikTokFeed = useCallback(async (targetTab: TikTokTab, q?: string) => {
    if (targetTab === "saved" && !q) {
      setTtLoading(false);
      setTtIndex(0);
      return;
    }
    setTtLoading(true);
    setTtIndex(0);
    try {
      const params = new URLSearchParams({ tab: targetTab });
      if (q) params.set("q", q);
      const res = await fetch(`/api/feed?${params.toString()}`);
      const data = (await res.json()) as { videos?: VideoItem[] };
      setTtVideos(data.videos ?? []);
    } catch {
      setTtVideos([]);
    } finally {
      setTtLoading(false);
    }
  }, []);

  useEffect(() => {
    if (platform === "tiktok") {
      loadTikTokFeed(ttTab);
    }
  }, [platform, ttTab, loadTikTokFeed]);

  const activeTtList = ttTab === "saved" ? ttSaved : ttVideos;
  const currentTt = activeTtList[ttIndex] ?? null;
  const isTtSaved = currentTt ? ttSaved.some((v) => v.id === currentTt.id) : false;

  const toggleSaveTt = () => {
    if (!currentTt) return;
    const updated = isTtSaved
      ? ttSaved.filter((v) => v.id !== currentTt.id)
      : [currentTt, ...ttSaved];
    setTtSaved(updated);
    try {
      localStorage.setItem("herald_saved_tiktoks", JSON.stringify(updated));
    } catch {}
  };

  if (platform === "home") {
    return (
      <main
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#000",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px",
          boxSizing: "border-box",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            textAlign: "center",
            fontSize: "24px",
            fontWeight: 800,
            color: "#4ade80",
            letterSpacing: "1px",
          }}
        >
          CHOOSE APP TO WATCH
        </div>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "16px",
            margin: "16px 0",
          }}
        >
          <button
            type="button"
            onClick={() => setPlatform("tiktok")}
            style={{
              flex: 1,
              background: "#18181b",
              color: "#fff",
              border: "3px solid #22d3ee",
              borderRadius: "18px",
              fontSize: "30px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            TIKTOK
          </button>

          <button
            type="button"
            onClick={() => setPlatform("youtube")}
            style={{
              flex: 1,
              background: "#18181b",
              color: "#fff",
              border: "3px solid #f87171",
              borderRadius: "18px",
              fontSize: "30px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            YOUTUBE
          </button>

          <button
            type="button"
            onClick={() => setPlatform("twitch")}
            style={{
              flex: 1,
              background: "#18181b",
              color: "#fff",
              border: "3px solid #c084fc",
              borderRadius: "18px",
              fontSize: "30px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            TWITCH
          </button>
        </div>

        <div style={{ textAlign: "center", fontSize: "16px", color: "#94a3b8" }}>
          Tap a platform to launch on glasses
        </div>
      </main>
    );
  }

  if (platform === "tiktok") {
    const ttBase = "https://" + "tiktok.com" + "/embed/v2/";
    const ttEmbedUrl = currentTt ? `${ttBase}${currentTt.id}` : "";

    return (
      <main
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#000",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "12px",
          boxSizing: "border-box",
          overflow: "hidden",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => setPlatform("home")}
            style={{
              background: "#27272a",
              color: "#4ade80",
              border: "2px solid #4ade80",
              borderRadius: "10px",
              padding: "8px 10px",
              fontSize: "15px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ← APPS
          </button>

          {TIKTOK_TABS.map((t) => {
            const active = ttTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTtTab(t.id)}
                style={{
                  flex: 1,
                  background: active ? "#22d3ee" : "#18181b",
                  color: active ? "#000" : "#fff",
                  border: "2px solid #22d3ee",
                  borderRadius: "10px",
                  padding: "8px 4px",
                  fontSize: "14px",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ttSearch.trim()) loadTikTokFeed(ttTab, ttSearch.trim());
          }}
          style={{ display: "flex", gap: "8px", marginTop: "8px" }}
        >
          <input
            type="text"
            value={ttSearch}
            onChange={(e) => setTtSearch(e.target.value)}
            placeholder="Search TikTok @creator or topic..."
            style={{
              flex: 1,
              background: "#18181b",
              color: "#fff",
              border: "1px solid #3f3f46",
              borderRadius: "10px",
              padding: "7px 12px",
              fontSize: "15px",
            }}
          />
          <button
            type="submit"
            style={{
              background: "#27272a",
              color: "#22d3ee",
              border: "1px solid #22d3ee",
              borderRadius: "10px",
              padding: "7px 14px",
              fontSize: "15px",
              fontWeight: 700,
            }}
          >
            GO
          </button>
        </form>

        <div
          style={{
            flex: 1,
            margin: "8px 0",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            overflow: "hidden",
          }}
        >
          <button
            type="button"
            onClick={() =>
              activeTtList.length &&
              setTtIndex((p) => (p - 1 + activeTtList.length) % activeTtList.length)
            }
            style={{
              width: "70px",
              height: "100%",
              background: "#18181b",
              color: "#22d3ee",
              border: "2px solid #333",
              borderRadius: "14px",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            PREV
          </button>

          <div
            style={{
              flex: 1,
              height: "100%",
              borderRadius: "16px",
              border: "2px solid #333",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#09090b",
            }}
          >
            {ttLoading ? (
              <div style={{ fontSize: "22px", color: "#22d3ee", fontWeight: 700 }}>
                Loading {ttTab.toUpperCase()}...
              </div>
            ) : !currentTt ? (
              <div style={{ fontSize: "20px", color: "#94a3b8", textAlign: "center", padding: "16px" }}>
                {ttTab === "saved" ? "No saved videos yet. Tap SAVE below!" : "No videos found."}
              </div>
            ) : (
              <iframe
                key={currentTt.id}
                src={ttEmbedUrl}
                allow="autoplay; encrypted-media"
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              activeTtList.length && setTtIndex((p) => (p + 1) % activeTtList.length)
            }
            style={{
              width: "70px",
              height: "100%",
              background: "#18181b",
              color: "#22d3ee",
              border: "2px solid #333",
              borderRadius: "14px",
              fontSize: "20px",
              fontWeight: 800,
            }}
          >
            NEXT
          </button>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
          <div
            style={{
              fontSize: "15px",
              color: "#e2e8f0",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              flex: 1,
            }}
          >
            {currentTt
              ? `${ttIndex + 1}/${activeTtList.length} • ${currentTt.author}: ${currentTt.title}`
              : "TikTok"}
          </div>
          {currentTt && (
            <button
              type="button"
              onClick={toggleSaveTt}
              style={{
                background: isTtSaved ? "#22d3ee" : "#18181b",
                color: isTtSaved ? "#000" : "#22d3ee",
                border: "2px solid #22d3ee",
                borderRadius: "10px",
                padding: "5px 12px",
                fontSize: "15px",
                fontWeight: 800,
              }}
            >
              {isTtSaved ? "SAVED ✓" : "SAVE"}
            </button>
          )}
        </div>
      </main>
    );
  }

  if (platform === "youtube") {
    const ytBase = "https://" + "youtube.com" + "/embed?listType=search&list=";
    const ytEmbedUrl = `${ytBase}${encodeURIComponent(ytQuery)}&autoplay=1`;

    return (
      <main
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#000",
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "12px",
          boxSizing: "border-box",
          overflow: "hidden",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", gap: "6px", alignItems: "center", overflowX: "auto" }}>
          <button
            type="button"
            onClick={() => setPlatform("home")}
            style={{
              background: "#27272a",
              color: "#4ade80",
              border: "2px solid #4ade80",
              borderRadius: "10px",
              padding: "8px 10px",
              fontSize: "15px",
              fontWeight: 800,
              whiteSpace: "nowrap",
            }}
          >
            ← APPS
          </button>

          {YOUTUBE_PRESETS.map((preset) => {
            const active = ytQuery === preset.query;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => setYtQuery(preset.query)}
                style={{
                  flex: 1,
                  background: active ? "#f87171" : "#18181b",
                  color: active ? "#000" : "#fff",
                  border: "2px solid #f87171",
                  borderRadius: "10px",
                  padding: "8px 6px",
                  fontSize: "14px",
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (ytInput.trim()) setYtQuery(ytInput.trim());
          }}
          style={{ display: "flex", gap: "8px", marginTop: "8px" }}
        >
          <input
            type="text"
            value={ytInput}
            onChange={(e) => setYtInput(e.target.value)}
            placeholder="Search YouTube videos..."
            style={{
              flex: 1,
              background: "#18181b",
              color: "#fff",
              border: "1px solid #3f3f46",
              borderRadius: "10px",
              padding: "7px 12px",
              fontSize: "15px",
            }}
          />
          <button
            type="submit"
            style={{
              background: "#27272a",
              color: "#f87171",
              border: "1px solid #f87171",
              borderRadius: "10px",
              padding: "7px 14px",
              fontSize: "15px",
              fontWeight: 700,
            }}
          >
            PLAY
          </button>
        </form>

        <div
          style={{
            flex: 1,
            margin: "10px 0 4px 0",
            borderRadius: "16px",
            border: "2px solid #333",
            overflow: "hidden",
            background: "#09090b",
          }}
        >
          <iframe
            key={ytQuery}
            src={ytEmbedUrl}
            allow="autoplay; encrypted-media; fullscreen"
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        </div>
      </main>
    );
  }

  const twitchBase = "https://" + "player.twitch.tv" + "/?channel=";
  const twitchEmbedUrl = `${twitchBase}${encodeURIComponent(
    twitchChannel
  )}&parent=${encodeURIComponent(hostDomain)}&muted=false`;

  return (
    <main
      style={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "#000",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "12px",
        boxSizing: "border-box",
        overflow: "hidden",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", gap: "6px", alignItems: "center", overflowX: "auto" }}>
        <button
          type="button"
          onClick={() => setPlatform("home")}
          style={{
            background: "#27272a",
            color: "#4ade80",
            border: "2px solid #4ade80",
            borderRadius: "10px",
            padding: "8px 10px",
            fontSize: "15px",
            fontWeight: 800,
            whiteSpace: "nowrap",
          }}
        >
          ← APPS
        </button>

        {TWITCH_CHANNELS.map((ch) => {
          const active = twitchChannel.toLowerCase() === ch.toLowerCase();
          return (
            <button
              key={ch}
              type="button"
              onClick={() => setTwitchChannel(ch)}
              style={{
                background: active ? "#c084fc" : "#18181b",
                color: active ? "#000" : "#fff",
                border: "2px solid #c084fc",
                borderRadius: "10px",
                padding: "8px 10px",
                fontSize: "14px",
                fontWeight: 800,
                whiteSpace: "nowrap",
              }}
            >
              {ch}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (twitchInput.trim()) setTwitchChannel(twitchInput.trim().replace(/^@/, ""));
        }}
        style={{ display: "flex", gap: "8px", marginTop: "8px" }}
      >
        <input
          type="text"
          value={twitchInput}
          onChange={(e) => setTwitchInput(e.target.value)}
          placeholder="Enter Twitch channel name..."
          style={{
            flex: 1,
            background: "#18181b",
            color: "#fff",
            border: "1px solid #3f3f46",
            borderRadius: "10px",
            padding: "7px 12px",
            fontSize: "15px",
          }}
        />
        <button
          type="submit"
          style={{
            background: "#27272a",
            color: "#c084fc",
            border: "1px solid #c084fc",
            borderRadius: "10px",
            padding: "7px 14px",
            fontSize: "15px",
            fontWeight: 700,
          }}
        >
          WATCH
        </button>
      </form>

      <div
        style={{
          flex: 1,
          margin: "10px 0 4px 0",
          borderRadius: "16px",
          border: "2px solid #333",
          overflow: "hidden",
          background: "#09090b",
        }}
      >
        <iframe
          key={`${twitchChannel}-${hostDomain}`}
          src={twitchEmbedUrl}
          allow="autoplay; fullscreen"
          style={{ width: "100%", height: "100%", border: "none" }}
        />
      </div>
    </main>
  );
}
