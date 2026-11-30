import fs from 'node:fs';
import assert from 'node:assert/strict';

const records = JSON.parse(fs.readFileSync(new URL('./five-certificates.json', import.meta.url)));
const order = edges => new Set(edges.flat()).size;
const edgeId = (a,b) => Math.max(a,b)*(Math.max(a,b)-1)/2 + Math.min(a,b);

function decode(line) {
    const n = line.charCodeAt(0)-63;
    const result = [];
    for (let b=1; b<n; b++) for (let a=0; a<b; a++) {
        const i = edgeId(a,b);
        if ((line.charCodeAt(1+Math.floor(i/6))-63) & (32 >> (i%6))) result.push([a,b]);
    }
    assert.equal(order(result),n);
    return result;
}

// The input has at most five edges and ten nonisolated vertices. Visit every
// ordering and orientation of the edges, label vertices by first appearance,
// and use the lexicographically least endpoint string as canonical name.
function canonical(edges) {
    let best;
    const labels = new Map();
    function visit(used, name) {
        if (name.length === 2*edges.length) {
            if (best === undefined || name < best) best = name;
            return;
        }
        for (let i=0; i<edges.length; i++) {
            if (used & (1<<i)) continue;
            for (const [a,b] of [edges[i], [edges[i][1],edges[i][0]]]) {
                const newA = !labels.has(a), newB = !labels.has(b);
                if (newA) labels.set(a,labels.size);
                if (newB) labels.set(b,labels.size);
                const prefix = name + labels.get(a) + labels.get(b);
                if (best === undefined || prefix <= best.slice(0,prefix.length)) {
                    visit(used|(1<<i), prefix);
                }
                if (newB) labels.delete(b);
                if (newA) labels.delete(a);
            }
        }
    }
    visit(0,'');
    return best;
}

function auditCatalogue() {
    let current = [[[0,1]]];
    for (let m=2; m<=5; m++) {
        const next = new Map();
        for (const graph of current) {
            const n = order(graph);
            const existing = new Set(graph.map(([a,b]) => edgeId(a,b)));
            // Introduce up to two new vertices as the final edge is added.
            for (let b=1; b<n+2; b++) for (let a=0; a<b; a++) {
                if (b===n+1 && a!==n) continue;
                if (existing.has(edgeId(a,b))) continue;
                const extended = [...graph,[a,b]];
                next.set(canonical(extended),extended);
            }
        }
        current = [...next.values()];
    }
    assert.equal(current.length,26);
    assert.equal(records.length,26);
    assert.deepEqual(new Set(records.map(r => canonical(decode(r.graph6)))),
                     new Set(current.map(canonical)));
}

// Enumerate injective maps of the template vertices respecting the available
// edges. The callback may stop traversal after the first valid placement.
function embeddings(template, n, available, inspect) {
    const neighbours = new Map();
    for (const [a,b] of template) {
        if (!neighbours.has(a)) neighbours.set(a,[]);
        if (!neighbours.has(b)) neighbours.set(b,[]);
        neighbours.get(a).push(b);
        neighbours.get(b).push(a);
    }
    const vertices = [...neighbours.keys()].sort((a,b) => neighbours.get(b).length-neighbours.get(a).length);
    const map = new Map();
    function visit(used) {
        if (map.size === vertices.length) return inspect(map);
        const v = vertices[map.size];
        for (let w=0; w<n; w++) {
            if (used & (1<<w)) continue;
            if (!neighbours.get(v).every(u => !map.has(u) || available(w,map.get(u)))) continue;
            map.set(v,w);
            if (visit(used | (1<<w))) return true;
            map.delete(v);
        }
        return false;
    }
    return visit(0);
}

function checkLowerBound(template, {n,colouring,a}) {
    function isRed(x,y) {
        if (colouring==='rook') {
            assert.equal(n,10);
            return Math.floor(x/3)===Math.floor(y/3) || x%3===y%3;
        }
        if (colouring==='clique') return x<a && y<a;
        assert.equal(colouring,'two cliques');
        return (x<a)===(y<a);
    }
    for (const colour of [false,true]) {
        assert.ok(!embeddings(template,n-1,(x,y) => isRed(x,y)===colour,() => true));
    }
}

// SAT search for a colouring avoiding both monochromatic outcomes of every
// listed template. A forced edge gets the opposite colour from the rest
// of its copy. When neither colour is forced, split on an uncoloured edge.
function canAvoid(copies, edgeCount) {
    const incident = Array.from({length:edgeCount}, () => []);
    for (const copy of copies) for (const edge of copy) incident[edge].push(copy);
    const colours = new Int8Array(edgeCount).fill(-1);
    function search(firstEdge,firstColour) {
        const assigned = [];
        const queue = [[firstEdge,firstColour]];
        let conflict = false;
        while (queue.length && !conflict) {
            const [edge,colour] = queue.pop();
            if (colours[edge]>=0) {
                conflict = colours[edge]!==colour;
                continue;
            }
            colours[edge]=colour;
            assigned.push(edge);
            for (const copy of incident[edge]) {
                if (copy.some(e => colours[e]===1-colour)) continue;
                const free = copy.filter(e => colours[e]<0);
                if (!free.length) { conflict=true; break; }
                if (free.length===1) queue.push([free[0],1-colour]);
            }
        }
        let possible = false;
        if (!conflict) {
            const next = colours.findIndex((value,i) => value<0 && incident[i].length>0);
            possible = next<0 || search(next,0) || search(next,1);
        }
        for (const edge of assigned) colours[edge]=-1;
        return possible;
    }
    const first = incident.findIndex(list => list.length>0);
    return first<0 || search(first,0);
}

const broom = [[0,1],[0,2],[0,3],[3,4]];
const smallLinks = [
    [[0,1],[1,2],[2,3]], // P4
    [[0,1],[0,2],[0,3]], // claw
    [[0,1],[1,2],[3,4]]  // P3 plus an edge
];
const smallNames = new Set(smallLinks.map(canonical));
const banner = [[0,1],[1,2],[2,3],[3,0],[0,4]];
const matching = [[0,1],[2,3],[4,5],[6,7],[8,9]];
auditCatalogue();
let checked = 0;
for (const record of records) {
    const graph = decode(record.graph6);
    if (record.prior) {
        assert.equal(canonical(graph), canonical(record.prior==='banner' ? banner : matching));
        continue;
    }
    checkLowerBound(graph,record);
    const {n, drop, host} = record;
    assert.ok(order(graph)<=n && n>=7);
    const four = graph.filter((_,i) => i!==drop);
    assert.equal(four.length,4);
    assert.equal(new Set(host).size,host.length);
    assert.ok(host.every(v => Number.isInteger(v) && v>=0 && v<n));
    const blocked = new Set(graph.map(([a,b]) => edgeId(a,b)));
    const copies = new Map();
    embeddings(four,host.length,
        (a,b) => !blocked.has(edgeId(host[a],host[b])),
        p => {
            const copy = four.map(([a,b]) => edgeId(p.get(a),p.get(b))).sort((a,b) => a-b);
            copies.set(copy.join(','),copy);
            return false;
        });
    assert.ok(!canAvoid([...copies.values()],host.length*(host.length-1)/2),
              'Failed to force the four-edge link for ' + record.graph6);
    const threes = four.map((_,i) => canonical(four.filter((_,j) => i!==j)));
    if (n===7) {
        assert.equal(canonical(four),canonical(broom));
        assert.ok([...smallNames].every(name => threes.includes(name)));
    } else {
        assert.ok(threes.some(name => smallNames.has(name)));
    }
    checked++;
}
assert.equal(checked,24);
console.log('All 26 five-edge targets covered: 24 residual-host proofs and two prior theorems.');
