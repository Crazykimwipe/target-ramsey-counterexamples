import fs from 'node:fs';
import assert from 'node:assert/strict';

import {prepareProfile, readGraph, findChain, checkChain} from './chain-search.mjs';

// The first five edges form a path, the sixth closes its cycle, and
// the last joins opposite vertices of the cycle to make the domino.
const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]];
const sizes = prepareProfile(edges);
const rows = fs.readFileSync(process.argv[2], 'ascii').trim().split(/\r?\n/);
assert.equal(rows.length, 274668);
assert.equal(new Set(rows).size, rows.length);
for (const [i, line] of rows.entries()) {
    const chain = findChain(readGraph(line), sizes);
    assert.ok(chain, 'Fixed profile failed on row ' + (i+1) + ': ' + line);
    checkChain(line, chain, edges);
}
console.log('Verified a monochromatic, edge-disjoint chain on each of 274668 graphs.');
