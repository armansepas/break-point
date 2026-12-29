import { GameLink } from "@/components/GameLink";
import { PinButton } from "@/components/Pins";
import { notFound } from "next/navigation";
import { subjects } from "../catalog";

export function generateStaticParams() {
  return subjects.map(({ id }) => ({ subject: id }));
}

type Props = { params: Promise<{ subject: string }> };
async function lookup({ params }: Props) {
  const { subject } = await params;
  return subjects.find((item) => item.id === subject) ?? notFound();
}

export async function generateMetadata(props: Props) {
  return { title: (await lookup(props)).title + " · Interviews" };
}

export default async function Subject(props: Props) {
  const subject = await lookup(props);
  return (
    <main>
      <header className="intro">
        <a href="/interviews">← All interviews</a>
        <h1>{subject.title}</h1>
        <p>{subject.interviewCount} questions. Open a set to read it, or practise with answers hidden.</p>
      </header>
      <ul className="interview-sets">
        {subject.sets.map((set) => (
          <li key={set.id}>
            <PinButton id={set.id} title={set.label} />
            <a href={set.docsUrl}>{set.label} <small>{set.count ? `· ${set.count} questions` : "· Flashcards"}</small></a>
            {set.count > 0 && <GameLink aria-label={"Practise " + set.label} href={"/practice?interview=" + encodeURIComponent(set.id)}>Practise ↗</GameLink>}
          </li>
        ))}
      </ul>
    </main>
  );
}
