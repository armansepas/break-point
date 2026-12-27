"use client";
import {Shield,FlaskConical,Crosshair,Snowflake,Swords,Eye,Zap} from "lucide-react";
import {roles,storeRole} from "../lib/heroes";
export function HeroRoster({role,change,field=false}:{role:number;change:(n:number)=>void;field?:boolean}){
 const hero=roles[role];
 return <div className="roster">
 <div className="roster-grid">{[Shield,FlaskConical,Crosshair,Snowflake,Swords,Eye,Zap].map((Icon,i)=>
  <button key={i} aria-pressed={role===i} style={{color:roles[i].color}} onClick={()=>{if(i!==role){storeRole(i);change(i)}}}>
   <Icon size={21}/>{roles[i].name}
  </button>)}</div>
 <p>{field?<><b style={{color:hero.color}}>{hero.passive} · {hero.move}</b> — {hero.effect} Press Q or tap the star. Changing heroes restarts the field with earned seals intact.</>:hero.skill}</p>
 </div>
}
