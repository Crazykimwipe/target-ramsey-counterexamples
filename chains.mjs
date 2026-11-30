import fs from 'node:fs';
import assert from 'node:assert/strict';

// The first five edges form a path, the sixth closes its cycle, and
// the last joins opposite vertices of the cycle to make the domino.
const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]];
const hostOrder = 9;
const cutoff = 2 ** 32;
const bit = (a, b) => 2 ** (Math.max(a,b) * (Math.max(a,b)-1) / 2 + Math.min(a,b));
let seed = 20261130;
function nextRandom() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / cutoff;
}

function copies(template) {
    const order = 1 + Math.max(...template.flat());
    const maps = new Map();
    function visit(vertices) {
        if (vertices.length === order) {
            const mask = template.reduce((sum, [a,b]) => sum + bit(vertices[a], vertices[b]), 0);
            if (!maps.has(mask)) maps.set(mask, vertices);
            return;
        }
        for (let v=0; v<hostOrder; v++) {
            if (!vertices.includes(v)) visit([...vertices, v]);
        }
    }
    visit([]);
    const layouts = [...maps.entries()];
    for (let i=layouts.length-1; i>0; i--) {
        const j = Math.floor(nextRandom() * (i+1));
        [layouts[i], layouts[j]] = [layouts[j], layouts[i]];
    }
    return {
        lo: Int32Array.from(layouts, ([mask]) => mask),
        hi: Int32Array.from(layouts, ([mask]) => Math.floor(mask/cutoff)),
        vertices: layouts.map(([,vertices]) => vertices)
    };
}
const sizes = edges.map((_, i) => copies(edges.slice(0, i+1)));

function readGraph(line) {
    assert.equal(line.length, 7);
    assert.equal(line[0], 'H');
    let mask = 0;
    for (let i=0; i<36; i++) {
        const byte = line.charCodeAt(1+Math.floor(i/6)) - 63;
        assert.ok(byte >= 0 && byte < 64);
        if (byte & (32 >> (i%6))) mask += 2 ** i;
    }
    return mask;
}

function findChain(red) {
    const chain = [];
    function search(level, redLo, redHi, blueLo, blueHi) {
        if (level < 0) return true;
        const {lo, hi, vertices} = sizes[level];
        for (let i=0; i<lo.length; i++) {
            const a = lo[i], b = hi[i];
            if ((a & redLo) === a && (b & redHi) === b) {
                if (search(level-1, redLo ^ a, redHi ^ b, blueLo, blueHi)) {
                    chain[level] = vertices[i];
                    return true;
                }
            } else if ((a & blueLo) === a && (b & blueHi) === b) {
                if (search(level-1, redLo, redHi, blueLo ^ a, blueHi ^ b)) {
                    chain[level] = vertices[i];
                    return true;
                }
            }
        }
        return false;
    }
    const hi = Math.floor(red/cutoff);
    return search(6, red|0, hi, ~red, 15^hi) ? chain : null;
}

// Validate each returned embedding directly on graph6 characters.
function checkChain(line, chain) {
    const occupied = new Set();
    assert.equal(chain.length, 7);
    for (const [i, vertices] of chain.entries()) {
        assert.equal(new Set(vertices).size, vertices.length);
        let first;
        for (const [x,y] of edges.slice(0,i+1)) {
            const [a,b] = [vertices[x],vertices[y]].sort((u,v) => u-v);
            assert.ok(0 <= a && a < b && b < 9);
            const k = b*(b-1)/2+a;
            assert.ok(!occupied.has(k));
            occupied.add(k);
            const colour = ((line.charCodeAt(1+Math.floor(k/6))-63) >> (5-k%6)) & 1;
            first ??= colour;
            assert.equal(colour, first);
        }
    }
    assert.equal(occupied.size, 28);
}

const rows = fs.readFileSync(process.argv[2], 'ascii').trim().split(/\r?\n/);
assert.equal(rows.length, 274668);
assert.equal(new Set(rows).size, rows.length);
for (const [i, line] of rows.entries()) {
    const chain = findChain(readGraph(line));
    assert.ok(chain, 'Fixed profile failed on row ' + (i+1) + ': ' + line);
    checkChain(line, chain);
}
console.log('Verified a monochromatic, edge-disjoint chain on each of 274668 graphs.');
