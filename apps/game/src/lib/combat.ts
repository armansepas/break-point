export function beginFight(cards: number, role: number, relics = 0, boss=false) {
  const max = (role === 0 ? 4 : 3) + (relics >= 2 ? 1 : 0);
  return {
    max,
    hp: max,
    boss,
    focus:relics>=8?3:Math.min(3,Number(relics>=5)+(role===6?2:0)),
    revive:role===5,
    wards: Number(relics>=3)+Number(relics>=6)+Number(role===3),
    heals: (role === 1 ? 2 : 1) + Number(relics>=1)+Number(relics>=7),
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
  const hp = Math.min(state.max,state.hp+(correct?heal:guarded?0:-damage(state)));
  const revive=hp<=0&&state.revive;
  return {
    ...state,
    focus:Math.min(3,state.focus+Number(correct)),
    revive:state.revive&&!revive,
    wards: state.wards - Number(guarded)+Number(role===4&&chain>0&&chain%3===0),
    hp:revive?1:Math.max(0,hp),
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

export function damage(f:Fight){return f.boss && f.turn%3===0?2:1}
export function focusMove(f:Fight,move:"ward"|"recover"){
 if(!f.hp||!f.queue.length||f.focus<2)return f;
 if(move==="ward")return {...f,wards:f.wards+1,focus:f.focus-2};
 if(f.hp>=f.max)return f;
 return {...f,hp:Math.min(f.max,f.hp+2),focus:f.focus-2};
}
