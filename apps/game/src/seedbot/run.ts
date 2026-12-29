import { withLog, unpack } from "./log";
import type { Language, Result, Trial } from "./campaign";
export function execute(
  language: Language,
  source: string,
  cases: Trial[],
  finish: (r: Result[]) => void,
  log = false,
) {
  const worker = new Worker("/practice-runtime/" + language + ".js", {
    type: "module",
  });
  const rows: Result[] = [];
  let timer = setTimeout(
    () => stop("Runtime download timed out. Retry when connected."),
    45000,
  );
  function cancel() {
    clearTimeout(timer);
    worker.terminate();
  }
  function stop(error?: string) {
    cancel();
    finish(error ? cases.map(() => ({ error })) : rows);
  }
  worker.onerror = () =>
    stop("Could not load the local runtime. Please retry.");
  worker.onmessage = ({ data }) => {
    if (data.ready) {
      clearTimeout(timer);
      timer = setTimeout(
        () => stop("Time limit reached. Check that each loop can end."),
        10000,
      );
      worker.postMessage({
        source: log ? withLog(language, source) : source,
        inputs: cases.map((t) => t.input),
      });
    } else {
      rows.push(log ? unpack(data) : data);
      if (rows.length === cases.length) stop();
    }
  };
  return cancel;
}
