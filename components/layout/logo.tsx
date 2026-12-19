import { cn } from "@/lib/utils";

// Logo transparan dipakai sebagai mask, jadi warnanya otomatis ikut tema (putih di gelap, hitam di terang).
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="DashDec"
      className={cn("block size-6 shrink-0 bg-[var(--foreground)]", className)}
      style={{
        maskImage: "url(/logo.png)",
        WebkitMaskImage: "url(/logo.png)",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}
