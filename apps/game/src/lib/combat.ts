export function beginFight(cards: number, role: number, relics = 0) {
  const max = (role === 0 ? 4 : 3) + (relics >= 2 ? 1 : 0);
  return {
    max,
    hp: max,
    wards: relics >= 3 ? 1 : 0,
    heals: (role === 1 ? 2 : 1) + (relics >= 1 ? 1 : 0),
    chain: 0,
    queue: Array.from({ length: cards }, (_, i) => i),
    turn: 1,
    xp: 0,
  };
}
export type Fight = ReturnType<typeof beginFight>;
export function strike(
  state: Fight,
  correct: boolean,
  role: number,
  xp: number,
): Fight {
  if (!state.hp || !state.queue.length) return state;
  const [current, ...rest] = state.queue;
  const chain = correct ? state.chain + 1 : 0;
  const heal = role === 2 && chain > 0 && chain % 2 === 0 ? 1 : 0;
  const guarded = !correct && state.wards > 0;
  return {
    ...state,
    wards: state.wards - Number(guarded),
    hp: Math.min(state.max, state.hp + (correct ? heal : guarded ? 0 : -1)),
    chain,
    queue: correct ? rest : [...rest, current],
    turn: state.turn + 1,
    xp: state.xp + xp,
  };
}
export function heal(state: Fight): Fight {
  if (
    !state.hp ||
    !state.heals ||
    state.hp === state.max ||
    !state.queue.length
  )
    return state;
  return { ...state, hp: state.hp + 1, heals: state.heals - 1 };
}
