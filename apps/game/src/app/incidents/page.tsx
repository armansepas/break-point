"use client";

import { Player } from "@/components/Navbar";
import { useState, useContext, useEffect } from "react";
import { Activity, ArrowRight, Check, Download, RotateCcw } from "lucide-react";
import { docs } from "@/lib/world";
import { policies, replay } from "./replay";
import "./incident.css";

const evidence = {
  "Gateway": [
    "02:42:08   Mina taps Pay once · order 42",
    "02:42:09   POST /charge · pay-42-a · key r81",
    "02:42:12   Response timed out · retry scheduled",
    "02:42:13   POST /charge · pay-42-a · key r82",
    "02:42:14   Receipt C702 received",
  ],
  "Provider ledger": [
    "02:42:10   C701 · order 42 · r81 · $24 captured",
    "02:42:14   C702 · order 42 · r82 · $24 captured",
    "02:42:15   Total collected $48 · expected $24",
  ],
  "Deploy diff": [
    "02:35:00   checkout / release 8.4",
    "           charge(order, {",
    "−            key: payment.attemptId",
    "+            key: request.id",
    "           })",
  ],
};
const diagnoses = [
  ["Mina tapped twice", "The gateway recorded one tap. What created the second request?"],
  ["The retry used a different key", ""],
  ["The first payment failed", "The first receipt was captured before the timeout. A missing reply leaves the outcome unknown."],
];
const stages = ["Investigate", "Replay", "Recover", "Handoff"];

export default function Incident() {
  const [stage, setStage] = useState(0);
  const [source, setSource] = useState<keyof typeof evidence>("Gateway");
  const [feedback, setFeedback] = useState("");
  const [policy, setPolicy] = useState<keyof typeof policies>("request");
  const [run, setRun] = useState<ReturnType<typeof replay>>();
  const [note, setNote] = useState("");
  const owner=useContext(Player);
  useEffect(()=>{
    if(owner)try{
      const n=Number(localStorage.getItem(owner+":inc-042"));
      if(Number.isInteger(n)&&n>=0&&n<stages.length)setStage(n);
    }catch{}
  },[owner]);
  function advance(next: number) {
    if(owner)try{localStorage.setItem(owner+":inc-042",String(next))}catch{}

    setFeedback("");
    setStage(next);
  }
  const resolved = stage === 3;
  const report = "# INC-042 · One dinner, two charges\n\n" +
    "Impact: Order 42 was charged $48 instead of $24.\n\n" +
    "Cause: A retry after a timeout used a new key.\n\n" +
    "Recovery: Reused the payment attempt key, verified a second order, and refunded C702.\n\n" +
    "Prevention: " + note.trim() + "\n";
  return (
    <main className="incident wrap">
      <div className="flex flex-wrap justify-between gap-3 font-mono text-xs">
        <span>SAFFRON CITY / ON-CALL SIMULATOR</span>
        <span className={resolved ? "healthy" : "alert"}>
          ● INC-042 · {resolved ? "RESOLVED" : "P1 / CHECKOUT"}
        </span>
      </div>
      <h1>One dinner, two charges</h1>
      <p>02:43 AM · Mina ordered a $24 dinner. Her bank shows two charges. Trace the extra payment and restore checkout.</p>
      <ol>{stages.map((label, i) => <li key={label} aria-current={i === stage ? "step" : undefined}>
        {i < stage ? <Check size={15}/> : "0" + (i + 1)} {label}
      </li>)}</ol>
      <div className="incident-grid">
        <section>
          <h2><Activity size={19}/> Incident evidence</h2>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(evidence) as (keyof typeof evidence)[]).map(key =>
              <button key={key} aria-pressed={source === key} onClick={() => setSource(key)}>{key}</button>)}
          </div>
          <pre>{evidence[source].join("\n")}</pre>
          <p>In this simulation the provider saves a receipt under a key. Sending the same payment with that key returns the receipt without charging again.</p>
          <a href={docs + "/docs/Saffron/Saffron%20Payment%20and%20Refund%20Lifecycle"} target="_blank" rel="noreferrer">Field guide · Payments and refunds ↗</a>
        </section>
        <section>
          {stage === 0 && <>
            <h2>What caused the extra charge?</h2>
            <p>Compare the gateway requests with the provider’s receipts and the latest code change.</p>
            {diagnoses.map(([label, hint]) => <button className="choice" key={label}
              onClick={() => hint ? setFeedback(hint) : advance(1)}>{label}<ArrowRight size={16}/></button>)}
          </>}
          {stage === 1 && <>
            <h2>Test a repair</h2>
            <p>The retry used r82 instead of r81. Choose how to assign keys. Mina’s retry should reuse C1 and her next order should get C2.</p>
            <label>Key policy
              <select value={policy} onChange={e => {
                setPolicy(e.target.value as keyof typeof policies);
                setRun(undefined);
              }}>
                {Object.entries(policies).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <button className="primary" onClick={() => setRun(replay(policy))}>Run simulation</button>
            {run && <div aria-live="polite">
              {run.map(row => <div className="result" key={row.label}>
                <span>{row.label} · {row.key}</span>
                <strong className={row.pass ? "healthy" : "alert"}>{row.receipt} {row.pass ? "✓" : "×"}</strong>
              </div>)}
              {run.every(row => row.pass)
                ? <button className="primary" onClick={() => advance(2)}>Deploy simulated fix →</button>
                : <p>{policy === "customer" ? "A customer can place two orders. This key hides the second purchase." : "Each request gets a fresh key, so the retry charges Mina again."}</p>}
            </div>}
          </>}
          {stage === 2 && <>
            <h2>What does Mina still need?</h2>
            <p>New retries are safe. Both original receipts still show a successful capture. Keep the first payment for the delivered dinner.</p>
            <button className="choice" onClick={() => setFeedback("That would return $48 for a $24 overcharge.")}>Refund both captures</button>
            <button className="choice" onClick={() => advance(3)}>Refund C702 once and verify the balance</button>
            <button className="choice" onClick={() => setFeedback("The fix protects future requests. The ledger still shows $48 collected.")}>Close the alert without a refund</button>
          </>}
          {resolved && <>
            <h2 className="healthy"><Check/> Checkout restored</h2>
            <p>C702 refunded · $48 − $24 = $24 net. The payment key now stays the same across retries and changes for a new purchase. This is called idempotency.</p>
            <label>What test would you add before the next release?
              <textarea rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Simulate a lost reply and check…"/>
            </label>
            {note.trim() && <a className="primary" download="INC-042.md" href={"data:text/markdown;charset=utf-8," + encodeURIComponent(report)}><Download size={16}/> Save handoff</a>}
            <button onClick={() => { advance(0); setSource("Gateway"); setPolicy("request"); setRun(undefined); setNote(""); }}><RotateCcw size={15}/> Replay</button>
          </>}
          <div role="status">{feedback}</div>
          <p><a href="/world">Back to Saffron City →</a></p>
        </section>
      </div>
    </main>
  );
}
