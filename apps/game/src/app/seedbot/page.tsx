import { manifest, getDocsBaseUrl } from "@/lib/manifest";
import { missions, guide, type Language } from "@/seedbot/campaign";
import { Workshop } from "@/seedbot/Workshop";
import "./seedbot.css";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const { lang } = await searchParams;
  const links: Record<string, string> = {};
  for (const m of missions)
    for (const l of Object.keys(m.answer)) {
      const id = guide(m, l as Language);
      const lesson = manifest.lessons.find((x) => x.id === id);
      if (!lesson) throw Error("Missing Seedbot lesson " + id);
      links[id] = getDocsBaseUrl() + lesson.docsUrl + "#adventure-practice";
    }
  return <Workshop links={links} lang={lang} />;
}
