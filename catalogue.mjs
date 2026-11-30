import assert from 'node:assert/strict';
import fs from 'node:fs';

// Burnside's lemma. A graph fixed by a vertex permutation contains either
// all or none of each orbit of unordered vertex pairs.
const n = 9;
const pairs = [];
for (let b=1; b<n; b++) for (let a=0; a<b; a++) pairs.push([a,b]);
function pairIndex(a,b) {
    return Math.max(a,b)*(Math.max(a,b)-1)/2 + Math.min(a,b);
}
let fixedSum = 0n, permutations = 0n;
function burnside(p) {
    if (p.length < n) {
        for (let v=0; v<n; v++) if (!p.includes(v)) burnside([...p,v]);
        return;
    }
    const seen = new Uint8Array(pairs.length);
    let orbits = 0;
    for (let i=0; i<pairs.length; i++) {
        if (seen[i]) continue;
        orbits++;
        let j = i;
        while (!seen[j]) {
            seen[j] = 1;
            const [a,b] = pairs[j];
            j = pairIndex(p[a],p[b]);
        }
    }
    permutations++;
    fixedSum += 1n << BigInt(orbits);
}
burnside([]);
assert.equal(permutations, 362880n);
assert.equal(fixedSum % permutations, 0n);
const expected = Number(fixedSum/permutations);
assert.equal(expected, 274668);

const population = Array.from({length: 512}, (_, i) => i.toString(2).replaceAll('0','').length);
function neighbours(line) {
    assert.equal(line.length, 7);
    assert.equal(line[0], 'H');
    const adj = Array(n).fill(0);
    pairs.forEach(([a,b], i) => {
        const c = line.charCodeAt(1+Math.floor(i/6))-63;
        assert.ok(c >= 0 && c < 64);
        if ((c >> (5 - i%6)) & 1) {
            adj[a] |= 1<<b;
            adj[b] |= 1<<a;
        }
    });
    return adj;
}

// A canonical adjacency mask. The ordered partition starts with one cell.
// Refine each cell by neighbour counts into every current cell, sorted
// lexicographically. Resolve a tie by trying every first vertex of that
// cell and taking the smallest final mask. Isomorphic inputs traverse
// corresponding trees. Vertices exchanged by a transposition have
// equivalent branches and can be tried just once.
function canonical(adj, cells) {
    while (cells.length < n) {
        const masks = cells.map(cell => cell.reduce((m,v) => m | (1<<v), 0));
        const refined = [];
        for (const cell of cells) {
            if (cell.length === 1) { refined.push(cell); continue; }
            const groups = new Map();
            for (const v of cell) {
                let key = 0;
                for (const m of masks) key = 10*key + population[adj[v] & m];
                if (!groups.has(key)) groups.set(key, []);
                groups.get(key).push(v);
            }
            for (const k of [...groups.keys()].sort((a,b) => a-b)) refined.push(groups.get(k));
        }
        if (refined.length === cells.length) break;
        cells = refined;
    }
    if (cells.length === n) {
        let mask = 0;
        pairs.forEach(([a,b],i) => {
            if (adj[cells[a][0]] & (1 << cells[b][0])) mask += 2**i;
        });
        return mask;
    }
    const i = cells.findIndex(cell => cell.length > 1);
    const tried = [];
    let best = Infinity;
    for (const v of cells[i]) {
        if (tried.some(w => ((adj[v]^adj[w]) & ~((1<<v)|(1<<w))) === 0)) continue;
        tried.push(v);
        const next = cells.slice();
        next.splice(i, 1, [v], cells[i].filter(w => w !== v));
        best = Math.min(best, canonical(adj, next));
    }
    return best;
}
const unique = new Set();
const initial = [Array.from({length:n}, (_,v) => v)];
const rows = fs.readFileSync(process.argv[2], 'ascii').trim().split(/\r?\n/);
for (const row of rows) unique.add(canonical(neighbours(row), initial));
assert.equal(rows.length, expected);
assert.equal(unique.size, expected);
console.log('Burnside count and number of distinct canonical masks both equal', expected);
