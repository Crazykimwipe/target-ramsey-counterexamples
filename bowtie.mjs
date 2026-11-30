import fs from 'node:fs';
import assert from 'node:assert/strict';
import {prepareProfile, readGraph, findChain, checkChain} from './chain-search.mjs';

// Path 1-2-0-3-4, then close the triangle on the left and the one on the right.
const edges = [[1,2],[2,0],[0,3],[3,4],[0,1],[0,4]];
const small = prepareProfile(edges,9);
const large = prepareProfile(edges,10);
const rows = fs.readFileSync(process.argv[2],'ascii').trim().split(/\r?\n/);
assert.equal(rows.length,274668);
let lifted = 0;
function hasBowtie(row) {
    function colour(a,b) {
        const k=Math.max(a,b)*(Math.max(a,b)-1)/2+Math.min(a,b);
        return ((row.charCodeAt(1+Math.floor(k/6))-63)>>(5-k%6))&1;
    }
    for (let v=0;v<9;v++) for (let c=0;c<=1;c++) {
        const ends=[];
        for (let b=1;b<9;b++) for (let a=0;a<b;a++) {
            if (a===v || b===v || colour(a,b)!==c || colour(a,v)!==c || colour(b,v)!==c) continue;
            // Two vertex-disjoint edges in v's same-colour neighbourhood.
            const mask=(1<<a)|(1<<b);
            if (ends.some(e=>!(e&mask))) return true;
            ends.push(mask);
        }
    }
    return false;
}
function check(row,sizes,n) {
    const chain = findChain(readGraph(row),sizes,n);
    if (!chain) return false;
    checkChain(row,chain,edges);
    return true;
}
for (const row of rows) {
    assert.ok(hasBowtie(row));
    if (check(row,small,9)) continue;
    lifted++;
    // graph6 stores the 36 edges of K9 in exactly six characters. Follow
    // them with all nine bits at the new vertex and three zero padding bits.
    for (let bits=0;bits<512;bits++) {
        const suffix = String.fromCharCode(63+(bits>>3),63+((bits&7)<<3));
        const extended = 'I'+row.slice(1)+suffix;
        assert.ok(check(extended,large,10), 'No witnessed chain in '+extended);
    }
}
console.log('K9 representatives with a checked chain:',rows.length-lifted);
console.log('Remaining representatives:',lifted,'; checked K10 extensions:',512*lifted);
