import { PinButton } from "@/components/Pins";
import { Folder, ArrowUpRight } from "lucide-react";
import { subjects } from "./catalog";

export const metadata = { title: "Interviews" };

export default function Interviews() {
  return (
    <main>
      <header className="intro">
        <h1>Interviews</h1>
        <p>Choose a subject to read worked answers or practise a set from memory.</p>
      </header>
      <div className="collections">
        {subjects.map((subject) => (
          <section key={subject.id}>
            <h2 className="pin-row">
              <a href={"/interviews/" + subject.id}>
                <Folder size={18} /> {subject.title} <ArrowUpRight size={16} />
              </a>
              <PinButton id={"interviews:" + subject.id} title={subject.title + " interviews"} />
            </h2>
            <p>{subject.sets.length} sets · {subject.interviewCount} questions</p>
          </section>
        ))}
      </div>
    </main>
  );
}
