// Enumerate injective maps of the template vertices respecting the available
// edges. The callback may stop traversal after the first valid placement.
export function embeddings(template, n, available, inspect) {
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

// SAT search for a colouring avoiding both monochromatic outcomes of every
// listed template. A forced edge gets the opposite colour from the rest
// of its copy. When neither colour is forced, split on an uncoloured edge.
export function canAvoid(copies, edgeCount) {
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

