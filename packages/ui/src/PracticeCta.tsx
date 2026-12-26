export function PracticeCta({
  lessonId,
  gameBaseUrl,
  challengeCount,
}: {
  lessonId: string;
  gameBaseUrl?: string;
  challengeCount?: number;
}) {
  const base = (gameBaseUrl || "http://localhost:3001").replace(/\/$/, "");
  return (
    <aside style={{ marginTop: 42, fontWeight: 550 }}>
      <a href={base + "/practice?lesson=" + encodeURIComponent(lessonId)}>
        Practice this note · {challengeCount}{" "}
        {challengeCount === 1 ? "question" : "questions"} ↗
      </a>
    </aside>
  );
}
