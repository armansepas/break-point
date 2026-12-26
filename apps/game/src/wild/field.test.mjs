import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Field} from './field.ts';
test('movement, attack range, puzzle pause, victory and code buff',()=>{
 const f=new Field(1,[true,true,false],0);
 f.keys.add('KeyD');f.keys.add('Space');f.tick(.03);assert.ok(f.hero.x>300);assert.equal(f.actors[2].hp,4);
 f.hero={x:f.actors[2].x-50,y:f.actors[2].y};f.keys.delete('KeyD');
 for(let i=0;i<100;i++)f.tick(.03);
 assert.equal(f.mode,'puzzle');const time=f.clock;f.tick(1);assert.equal(f.clock,time);
 f.resolve(true,true);assert.equal(f.mode,'clear');assert.equal(f.power,3);
});
test('failing and retreating cannot clear a stage',()=>{
 const f=new Field(0,[false,false,false],0);f.mode='puzzle';f.current=0;f.resolve(false);assert.equal(f.actors[0].dead,false);
 f.shield=0;f.hp=1;f.hurt();assert.equal(f.mode,'fallen');
});
