import { notFound } from "next/navigation";
import { Arcade } from "../Arcade";
import "./style.css";
export default async function Page({
  params,
}: {
  params: Promise<{ game: string }>;
}) {
  const { game } = await params;
  if (game !== "dispatch" && game !== "beacon") notFound();
  return <Arcade key={game} signal={game === "beacon"} />;
}
