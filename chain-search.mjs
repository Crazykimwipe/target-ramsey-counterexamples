import assert from 'node:assert/strict';
const cutoff = 2 ** 32;
const bit = (a, b) => 2 ** (Math.max(a,b) * (Math.max(a,b)-1) / 2 + Math.min(a,b));
let seed = 20261130;
function nextRandom() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / cutoff;
}

function copies(template,hostOrder) {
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
export const prepareProfile = (edges,n=9) => edges.map((_, i) => copies(edges.slice(0, i+1),n));

export function readGraph(line) {
    const n = line.charCodeAt(0)-63;
    assert.ok(n >= 2 && n <= 10);
    const edgeCount = n*(n-1)/2;
    assert.equal(line.length, 1+Math.ceil(edgeCount/6));
    let mask = 0;
    for (let i=0; i<edgeCount; i++) {
        const byte = line.charCodeAt(1+Math.floor(i/6)) - 63;
        assert.ok(byte >= 0 && byte < 64);
        if (byte & (32 >> (i%6))) mask += 2 ** i;
    }
    return mask;
}

export function findChain(red, sizes,n=9) {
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
    const upperBits = 2**Math.max(0,n*(n-1)/2-32)-1;
    return search(sizes.length-1, red|0, hi, ~red, upperBits^hi) ? chain : null;
}

// Validate each returned embedding directly on graph6 characters.
export function checkChain(line, chain, edges) {
    const occupied = new Set();
    assert.equal(chain.length, edges.length);
    for (const [i, vertices] of chain.entries()) {
        assert.equal(new Set(vertices).size, vertices.length);
        let first;
        for (const [x,y] of edges.slice(0,i+1)) {
            const [a,b] = [vertices[x],vertices[y]].sort((u,v) => u-v);
            assert.ok(0 <= a && a < b && b < line.charCodeAt(0)-63);
            const k = b*(b-1)/2+a;
            assert.ok(!occupied.has(k));
            occupied.add(k);
            const colour = ((line.charCodeAt(1+Math.floor(k/6))-63) >> (5-k%6)) & 1;
            first ??= colour;
            assert.equal(colour, first);
        }
    }
    assert.equal(occupied.size, edges.length*(edges.length+1)/2);
}

