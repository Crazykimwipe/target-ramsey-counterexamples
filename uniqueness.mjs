import assert from 'node:assert/strict';

const pairs=[];
for(let b=1;b<5;b++) for(let a=0;a<b;a++) pairs.push([a,b]);
function permutations(xs) {
    if (!xs.length) return [[]];
    return xs.flatMap(v=>permutations(xs.filter(w=>v!==w)).map(p=>[v,...p]));
}
const maps=permutations([0,1,2,3,4]);
function image(edges,p) {
    let mask=0;
    for(const [u,v] of edges) {
        const a=Math.min(p[u],p[v]), b=Math.max(p[u],p[v]);
        mask |= 1<<(b*(b-1)/2+a);
    }
    return mask;
}
const banner=[[0,1],[1,2],[2,3],[3,0],[0,4]];
const bowtie=[[0,1],[1,2],[2,0],[0,3],[3,4],[4,0]];
const bannerMasks=maps.map(p=>image(banner,p));
const bowtieMasks=maps.map(p=>image(bowtie,p));
const representatives=[];
for(let mask=0;mask<1024;mask++) {
    const edges=pairs.filter((_,i)=>mask & (1<<i));
    if (edges.length!==6 || new Set(edges.flat()).size!==5) continue;
    if (Math.min(...maps.map(p=>image(edges,p)))!==mask) continue;
    assert.ok(bowtieMasks.includes(mask) || bannerMasks.some(b=>(mask & b)===b));
    representatives.push(mask);
}
assert.deepEqual(representatives,[95,119,222,235,237]);
console.log('Five six-edge targets of order five; every non-bowtie has a spanning banner.');
