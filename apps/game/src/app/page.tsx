import { manifest } from "@/lib/manifest";
import { DashboardClient } from "@/components/DashboardClient";

export default function PlayHomePage() {
  return <DashboardClient data={manifest} />;
}
