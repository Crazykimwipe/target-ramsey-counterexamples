import assert from 'node:assert/strict';
import { embeddings, canAvoid } from './host.mjs';

const target = [[0,1],[1,2],[2,0],[0,3],[3,4],[4,0]];
const triangleWithTail = target.slice(1); // Delete the spoke 0--1.
const host = [1,2,3,4,5,6,7,8,9]; // Omit the hub of the reserved bowtie.
const edgeId = (a,b) => Math.max(a,b)*(Math.max(a,b)-1)/2 + Math.min(a,b);
const reserved = new Set(target.map(([a,b]) => edgeId(a,b)));
const copies = new Map();
embeddings(triangleWithTail,host.length,
    (a,b) => !reserved.has(edgeId(host[a],host[b])),
    p => {
        const copy = triangleWithTail.map(([a,b]) => edgeId(p.get(a),p.get(b))).sort((a,b) => a-b);
        copies.set(copy.join(','),copy);
        return false;
    });
assert.ok(!canAvoid([...copies.values()],36));
const tailPath = [1,2,0,3,4];
const triangleWithTailEdges = new Set(triangleWithTail.map(([a,b]) => edgeId(a,b)));
for (let i=0; i<4; i++) assert.ok(triangleWithTailEdges.has(edgeId(tailPath[i],tailPath[i+1])));
console.log('K9 minus two independent edges forces the triangle with a two-edge tail;',
            copies.size, 'distinct copies checked.');
