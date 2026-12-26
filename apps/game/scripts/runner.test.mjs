import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import {run as js} from './runners/javascript.mjs';
import {run as sql} from './runners/sql.mjs';
globalThis.fetch=()=>new Response(fs.readFileSync(new URL('../public/practice-runtime/python.wasm',import.meta.url)));
const {run:py}=await import('./runners/python.mjs');
test('QuickJS executes learner functions in a new realm, catching syntax errors and loops',()=>{
 assert.equal(js('function solve(a){ return a*2 }',2),4);
 assert.notEqual(js('function solve(a){ return a }',2),4);
 assert.equal(js('function solve(a){ return typeof fetch }',2),'undefined');
 assert.throws(()=>js('function solve(}',2));
 assert.throws(()=>js('function solve(){while(true){}}',2),/interrupted/);
});
test('WASI Python returns lists and reports syntax errors',async()=>{
 assert.deepEqual(await py('def solve(a): return a[::-1]',[2,3]),[3,2]);
 await assert.rejects(py('def solve(a) return a',0),/SyntaxError/);
});
test('SQL runs on fresh fixtures',()=>{
 const query='SELECT * FROM loot';
 assert.deepEqual(sql(query,'CREATE TABLE loot(x); INSERT INTO loot VALUES(1);'),[[1]]);
 assert.throws(()=>sql(query,'CREATE TABLE other(x);'),/no such table/);
});
