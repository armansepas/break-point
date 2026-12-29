export const vercelGame = "https://break-point-play-lac.vercel.app";

export function gameBase(hostname: string) {
  if (hostname === "break-point.ir") {
    return "https://play.break-point.ir";
  }
  if (hostname.endsWith(".vercel.app")) return vercelGame;
  return (process.env.NEXT_PUBLIC_GAME_URL || "http://localhost:3001").replace(/\/$/, "");
}
