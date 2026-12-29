"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronRight, Menu, X } from "lucide-react";
import { modes } from "./Modes";
import "./game-frame.css";

const Toolbar = createContext<HTMLDivElement | null>(null);
const MenuOpen = createContext(false);
export function useGameMenu() {
  return useContext(MenuOpen);
}

// Keep game state in its owner while rendering controls in a predictable place.
export function GameTools({ children }: { children: ReactNode }) {
  const target = useContext(Toolbar);
  return target ? createPortal(children, target) : null;
}

export function GameFrame({
  mode,
  children,
}: {
  mode: (typeof modes)[number];
  children: ReactNode;
}) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const Icon = mode.icon;
  return (
    <Toolbar.Provider value={target}>
      <MenuOpen.Provider value={open}>
        <div className="game-frame">
          <div
            className="game-bar wrap"
            role="region"
            aria-label="Game controls"
          >
            <div className="game-title">
              <Icon aria-hidden />
              {mode.name}
            </div>
            <div className="game-tools" ref={setTarget} />
            <button
              className="game-switch"
              aria-haspopup="dialog"
              aria-label="Game menu"
              aria-expanded={open}
              onClick={() => {
                dialog.current?.showModal();
                setOpen(true);
              }}
            >
              <Menu aria-hidden />
              <span>Menu</span>
            </button>
          </div>
          <dialog
            className="game-menu"
            aria-labelledby="game-menu-title"
            ref={dialog}
            onClose={() => setOpen(false)}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <div>
              <h2 id="game-menu-title">{mode.name}</h2>
              <button
                aria-label="Close game menu"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <p>{mode.action}</p>
            <button className="gold" onClick={() => dialog.current?.close()}>
              Return to game
            </button>
            <nav aria-label="Switch games">
              <a href="/play">
                All games <ChevronRight />
              </a>
              {modes
                .filter((m) => m.path !== mode.path)
                .map((m) => (
                  <a href={m.path} key={m.path}>
                    <m.icon />
                    {m.name}
                    <ChevronRight />
                  </a>
                ))}
            </nav>
          </dialog>
          {children}
        </div>
      </MenuOpen.Provider>
    </Toolbar.Provider>
  );
}
