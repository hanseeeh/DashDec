"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { BG_COOKIE, serializeBg, type BgSettings } from "@/lib/background";
import { ColorBends } from "./color-bends";

type Ctx = { settings: BgSettings; update: (patch: Partial<BgSettings>) => void };
const BackgroundContext = createContext<Ctx | null>(null);

export function useBackground() {
  const ctx = useContext(BackgroundContext);
  if (!ctx) throw new Error("useBackground harus di dalam BackgroundProvider");
  return ctx;
}

export function BackgroundProvider({ initial, children }: { initial: BgSettings; children: React.ReactNode }) {
  const [settings, setSettings] = useState(initial);

  const update = useCallback((patch: Partial<BgSettings>) => {
    setSettings((cur) => {
      const next = { ...cur, ...patch };
      document.cookie = `${BG_COOKIE}=${serializeBg(next)}; path=/; max-age=31536000; samesite=lax`;
      return next;
    });
  }, []);

  return (
    <BackgroundContext.Provider value={{ settings, update }}>
      {settings.enabled && (
        <ColorBends color={settings.color} colorTwo={settings.colorTwo} animate={settings.animate} intensity={settings.intensity} />
      )}
      <div className="relative z-10">{children}</div>
    </BackgroundContext.Provider>
  );
}
