import { useEffect, useState } from "react";
import { getApiUrl, setApiUrl } from "@/lib/api";

export function ApiUrlBar() {
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setUrl(getApiUrl());
  }, []);

  const handleSave = () => {
    setApiUrl(url);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="bg-muted border-b border-border">
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-2 text-sm">
        <span className="text-muted-foreground font-medium whitespace-nowrap">
          API URL:
        </span>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="flex-1 px-3 py-1.5 rounded-md border border-border bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="http://127.0.0.1:5000"
        />
        <button
          onClick={handleSave}
          className="px-3 py-1.5 rounded-md bg-accent text-accent-foreground hover:opacity-90 font-medium"
        >
          {saved ? "Salvo!" : "Salvar"}
        </button>
      </div>
    </div>
  );
}
