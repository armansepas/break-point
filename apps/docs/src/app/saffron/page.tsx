"use client";

import { GameLink } from "@/components/GameLink";
import { useReducer } from "react";
import { initial, receipt, menu, stages, update } from "./order";
import styles from "./demo.module.css";

const price = (cents: number) => "$" + (cents / 100).toFixed(2);

export default function Saffron() {
  const [state, send] = useReducer(update, initial);
  const { items, subtotal, fee, total } = receipt(state.basket);
  const [title, detail, next] = stages[state.stage];
  return (
    <main className={styles.demo}>
      <a href="/docs/Saffron/_Saffron">← Saffron project guide</a>
      <header>
        <small>SAFFRON · FOOD DELIVERY LAB</small>
        <h1>Dinner for two</h1>
        <p>Add two bowls with tofu. What happens to the delivery fee when you remove one?</p>
        <p>Practice only. No payment, address or account needed. Refresh to start over.</p>
      <p><GameLink href="/world?track=order">Open the order workshops ↗</GameLink> · <a href="/docs/Saffron/Saffron%20Order%20Journey">Follow order 42</a> · <a href="/docs/Saffron/Saffron%20Capstone%20-%20Run%20the%20City">Run the seven services</a></p>
      </header>
      <div className={styles.grid}>
        <section>
          <h2>Olive Kitchen</h2>
          {menu.map((dish, i) => (
            <fieldset key={dish.name} disabled={!!state.stage || (!i && state.soldOut)}>
              <legend>{dish.name} · {price(dish.cents)}</legend>
              {!i && state.soldOut ? "Sold out" :
                [0, 1].map(extra => (
                  <button key={extra} onClick={() => send({ type: "change", id: i * 2 + extra, by: 1 })}>
                    {extra ? "Add with " + dish.side.toLowerCase() + " · " + price(dish.cents + dish.extra) : "Add plain"}
                  </button>
                ))}
            </fieldset>
          ))}
          {!state.stage && <button onClick={() => send({ type: "stock" })}>
            {state.soldOut ? "Restore rice stock" : "Simulate rice selling out"}
          </button>}
        </section>
        <section aria-live="polite">
          <small>STEP {state.stage + 1} OF {stages.length}</small>
          <h2>{title}</h2>
          <p>{detail}</p>
          {items.map(line => (
            <div className={styles.line} key={line.id}>
              <b>{line.count} × {line.name}</b> · {price(line.cents)}
              {!state.stage && <div>{([-1, 1] as const).map(by =>
                <button key={by} disabled={by > 0 && state.soldOut && line.id < 2}
                  aria-label={(by > 0 ? "Add one " : "Remove one ") + line.name}
                  onClick={() => send({ type: "change", id: line.id, by })}>{by > 0 ? "+" : "−"}</button>)}</div>}
            </div>
          ))}
          <p>Food {price(subtotal)} + delivery {price(fee)}</p>
          <h2>Total {price(total)}</h2>
          <p>Delivery costs $3 below $20 and is free from $20.</p>
          {subtotal > 0 && state.stage === 0 && (
            <p>{fee ? price(2000 - subtotal) + " more food would unlock free delivery." : "Your food total qualifies for free delivery."}</p>
          )}
          {state.error && <p role="alert"><strong>{state.error}</strong></p>}
          {next && <button className={styles.primary} disabled={!items.length}
            onClick={() => send({ type: "advance", from: state.stage })}>{next}</button>}
          <button onClick={() => send({ type: "reset" })}>Start over</button>
        </section>
      </div>
      <details>
        <summary>Why does removing $10 of food save only $7?</summary>
        <p>Two bowls with tofu cost $20, so delivery is free. One costs $10 plus $3 delivery. The total moves from $20 to $13. Try a $19 basket next.</p>
      </details>
      <details>
        <summary>Can an old basket promise you the last bowl?</summary>
        <p>Add a bowl and a wrap. Simulate rice selling out, then place the order. The kitchen needs a fresh stock check. Remove just the bowl and try again. Your wrap stays in the basket.</p>
      </details>
      <section className={styles.study}>
        <small>UNDER THE HOOD</small>
        <h2>{state.error ? "Why keep the wrap?" : state.stage ? "What if the phone tries again?" : "What makes two bowls different?"}</h2>
        {state.error ? (
          <p>Stock belongs to the kitchen. The list of choices belongs to you. The failed order leaves the basket intact. <a href="/docs/SQL/SQL%20Transactions%20and%20Isolation">Follow the last portion in SQL</a>.</p>
        ) : state.stage ? (
          <p>Once the kitchen accepts an order, repeating the same tap should never start a second meal. <a href="/docs/Saffron/_Saffron#when-the-confirmation-goes-missing">Trace a lost confirmation</a>.</p>
        ) : (
          <p>Try a plain bowl and one with tofu. They get separate lines. Add another plain bowl and only its count changes. <a href="/docs/React/React%20State%20and%20Rendering">See how React updates a screen</a>.</p>
        )}
      </section>
    </main>
  );
}
