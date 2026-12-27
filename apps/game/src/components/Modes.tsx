import {
  ArrowUpRight,
  Compass,
  Swords,
  Castle,
  Radio,
  ListOrdered,
  Lightbulb,
  BookOpen,
  History,
  NotebookPen,
} from "lucide-react";

export const modes = [
  {
    path: "/world",
    name: "Saffron City",
    icon: Compass,
    action: "Follow two rice bowls from checkout to the door.",
    tag: "Guided story",
  },
  {
    path: "/adventure",
    name: "Language arenas",
    icon: Swords,
    action: "Hunt three guards. Solve puzzles in JavaScript, SQL or Python.",
    tag: "Action",
  },
  {
    path: "/games",
    name: "Classic battles",
    icon: Castle,
    action: "Answer at your pace to recover eight relics.",
    tag: "Turn based",
  },
  {
    path: "/arcade/beacon",
    name: "Beacon keeper",
    icon: Lightbulb,
    action: "Light the towers to send a number in binary.",
    tag: "New · Puzzle",
  },
  {
    path: "/arcade/dispatch",
    name: "Night dispatch",
    icon: ListOrdered,
    action: "Route parcels through a queue and a stack.",
    tag: "New · Strategy",
  },
  {
    path: "/incidents",
    name: "On call",
    icon: Radio,
    action: "Investigate two charges for one dinner.",
    tag: "Simulation",
  },
  {
    path: "/practice",
    name: "Practice",
    icon: BookOpen,
    action: "Work through a mixed set of questions.",
    tag: "Study",
  },
  {
    path: "/review",
    name: "Review",
    icon: History,
    action: "Revisit cards due today.",
    tag: "Recall",
  },
  {
    path: "/mistakes",
    name: "Mistakes",
    icon: NotebookPen,
    action: "Retry the questions that tripped you up.",
    tag: "Repair",
  },
];
export function modeFor(path: string) {
  return modes.find(
    (m) =>
      path === m.path || (m.path === "/games" && path.startsWith("/games/")),
  );
}
export function ModeGrid() {
  return (
    <div className="mode-grid">
      {modes.map(({ path, name, icon: Icon, action, tag }) => (
        <a key={path} href={path}>
          <small>
            <Icon size={18} />
            {tag}
            <ArrowUpRight size={17} />
          </small>
          <h2>{name}</h2>
          <p>{action}</p>
        </a>
      ))}
    </div>
  );
}
