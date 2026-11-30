import assert from 'node:assert/strict';

// Enumerate every distinct placement of a six-cycle with one opposite chord.
const template = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]];
const copies = new Set();
function placements(vertices) {
    if (vertices.length === 6) {
        let mask = 0;
        for (const [i,j] of template) {
            const [a,b] = [vertices[i],vertices[j]].sort((x,y) => x-y);
            mask |= 1 << (b*(b-1)/2 + a);
        }
        copies.add(mask);
        return;
    }
    for (let i=0; i<8; i++) {
        if (!vertices.includes(i)) placements([...vertices,i]);
    }
}
placements([]);
assert.equal(copies.size, 5040);
const allEdges = (1 << 28)-1;
let nodes = 0;
function canAvoidDomino(red, blue) {
    nodes++;
    // Every copy needs at least one edge of EACH colour. If the remaining
    // slots of a missing colour reduce to one edge, that edge is forced.
    let previous;
    do {
        previous = red | blue;
        for (const mask of copies) {
            if (!(mask & red)) {
                const free = mask & ~(red | blue);
                if (!free) return false;
                if (!(free & (free-1))) red |= free;
            }
            if (!(mask & blue)) {
                const free = mask & ~(red | blue);
                if (!free) return false;
                if (!(free & (free-1))) blue |= free;
            }
        }
    } while ((red | blue) !== previous);
    const free = allEdges & ~(red | blue);
    if (!free) return true;
    const edge = free & -free;
    return canAvoidDomino(red | edge, blue) || canAvoidDomino(red, blue | edge);
}
// Interchanging colours lets us fix the first edge red.
assert.equal(canAvoidDomino(1,0), false);
console.log('R(D) <= 8: rejected every colouring, using', nodes, 'search nodes.');
