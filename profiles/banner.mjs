import assert from 'node:assert/strict';

// Edge ij occupies bit j(j-1)/2+i for i<j.
function edge(i, j) {
    if (i > j) return edge(j, i);
    return 1 << (j * (j - 1) / 2 + i);
}
function injections(order, hostOrder, visit, image = [], used = 0) {
    if (image.length === order) {
        visit(image);
        return;
    }
    for (let v = 0; v < hostOrder; v++) {
        if (used & (1 << v)) continue;
        image.push(v);
        injections(order, hostOrder, visit, image, used | (1 << v));
        image.pop();
    }
}
const shapes = {
    K2: [[0,1]],
    P3: [[0,1],[1,2]], '2K2': [[0,1],[2,3]],
    P4: [[0,1],[1,2],[2,3]], 'P3+K2': [[0,1],[1,2],[3,4]],
    claw: [[0,1],[0,2],[0,3]],
    C4: [[0,1],[1,2],[2,3],[3,0]], P5: [[0,1],[1,2],[2,3],[3,4]],
    chair: [[0,1],[0,2],[0,3],[3,4]],
    banner: [[0,1],[1,2],[2,3],[3,0],[0,4]]
};

// Compact the edge support: isolated vertices are absent from the profiles.
function placements(edges, n) {
    const support = [...new Set(edges.flat())];
    const pairs = edges.map(([u,v]) => [support.indexOf(u), support.indexOf(v)]);
    const masks = new Set();
    injections(support.length, n, image => {
        let mask = 0;
        for (const [u,v] of pairs) mask |= edge(image[u], image[v]);
        masks.add(mask);
    });
    return masks;
}
function profileList() {
    const types = new Map();
    for (const [name, pairs] of Object.entries(shapes)) {
        for (const mask of placements(pairs, 5)) {
            assert.ok(!types.has(mask));
            types.set(mask, name);
        }
    }
    const profiles = new Map();
    // A chain of abstract inclusions embeds in the banner by composing its
    // embeddings. Its successive edge differences therefore order the five edges.
    injections(5, 5, order => {
        let mask = 0;
        const names = [];
        for (const i of order) {
            mask |= edge(...shapes.banner[i]);
            const name = types.get(mask);
            assert.ok(name);
            names.push(name);
        }
        profiles.set(names.join('/'), names);
    });
    return [...profiles.entries()].sort(([a],[b]) => a.toLowerCase() < b.toLowerCase() ? -1 : 1)
        .map(([,names]) => names);
}
// Partition all 2^binom(n,2) labelled colourings into orbits under adjacent
// vertex transpositions. The outer loop explicitly visits every mask index.
function* representatives(n) {
    const total = 2 ** (n*(n-1)/2);
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    const swaps = [];
    for (let i = 0; i+1 < n; i++) {
        const shift = Math.ceil(n*(n-1)/4);
        const map = new Int32Array(1 << shift);
        // Lookup tables for the lower and upper halves of an edge mask.
        const other = new Int32Array(map.length);
        const move = v => v === i ? i+1 : v === i+1 ? i : v;
        for (let v=1; v<n; v++) for (let u=0; u<v; u++) {
            const from = edge(u,v), to = edge(move(u),move(v));
            const table = from < map.length ? map : other;
            table[from < map.length ? from : from >> shift] = to;
        }
        for (const table of [map,other]) {
            for (let x=1; x<table.length; x++) table[x] = table[x & -x] | table[x & (x-1)];
        }
        swaps.push(mask => map[mask & (map.length-1)] | other[mask >> shift]);
    }
    for (let red=0; red<total; red++) {
        if (visited[red]) continue;
        queue[0] = red;
        visited[red] = 1;
        let tail = 1;
        for (let head=0; head<tail; head++) {
            for (const swap of swaps) {
                const next = swap(queue[head]);
                if (visited[next]) continue;
                visited[next] = 1;
                queue[tail++] = next;
            }
        }
        yield [red, tail];
    }
}
function realize(available, profile, k = profile.length-1, used = 0) {
    if (k < 0) return [];
    for (const mask of available[profile[k]]) {
        if (mask & used) continue;
        const shorter = realize(available, profile, k-1, used | mask);
        if (shorter) return [...shorter, mask];
    }
    return null;
}
function allCopies(n, profiles) {
    return Object.fromEntries([...new Set(profiles.flat())].map(name =>
        [name, placements(shapes[name], n)]));
}
function monochromaticCopies(copies, red) {
    return Object.fromEntries(Object.entries(copies).map(([name, masks]) =>
        [name, [...masks].filter(m => (m & red) === m || !(m & red))]));
}
function audit(n, profiles) {
    const full = (1 << (n*(n-1)/2))-1;
    const copies = allCopies(n, profiles);
    const successes = profiles.map(() => 0);
    const missing = profiles.map(() => null);
    const possibleProfiles = new Map();
    let count = 0, labelled = 0, containing = 0;
    for (const [red, size] of representatives(n)) {
        labelled += size;
        count++;
        const mono = m => (m & red) === m || !(m & red);
        const available = monochromaticCopies(copies, red);
        if (available.banner.length) containing++;
        let choices = 0;
        for (const [i,profile] of profiles.entries()) {
            const witness = realize(available, profile);
            if (!witness) {
                missing[i] ??= red;
                continue;
            }
            let taken = 0;
            for (const [j,mask] of witness.entries()) {
                assert.ok(copies[profile[j]].has(mask) && mono(mask) && !(taken & mask));
                taken |= mask;
            }
            successes[i]++;
            choices |= 1 << i;
        }
        possibleProfiles.set(red,choices);
    }
    assert.equal(labelled, full+1);
    console.log('n =', n, 'labelled =', labelled, 'orbits =', count);
    return {count, containing, successes, missing, possibleProfiles};
}
const profiles = profileList();
assert.equal(profiles.length, 11);
const six = audit(6, profiles), seven = audit(7, profiles);
assert.equal(six.count, 156);
assert.equal(seven.count, 1044);
assert.equal(six.containing, 156);
assert.equal(seven.containing, 1044);
assert.ok([...six.possibleProfiles.values()].every(choices => choices));
assert.ok(six.successes.every(number => number < six.count));
assert.deepEqual(six.successes, [130,116,92,122,118,118,132,134,88,130,128]);
assert.ok(seven.successes.every(number => number === seven.count));
for (const [i, labels] of profiles.entries()) {
    console.log(labels.slice(1,4).join(' / '), six.successes[i], seven.successes[i], 'first missing K6 mask', six.missing[i]);
}
let minMenu = Infinity, bestMenus = [];
for (let mask=1; mask<(1<<profiles.length); mask++) {
    const labels = profiles.flatMap((_,i) => mask & (1<<i) ? [i+1] : []);
    if (labels.length > minMenu || ![...six.possibleProfiles.values()].every(options => options & mask)) continue;
    if (labels.length < minMenu) { minMenu = labels.length; bestMenus = []; }
    bestMenus.push(labels);
}
console.log('Minimum menu:', minMenu, 'all minimum menus:', JSON.stringify(bestMenus));
assert.equal(minMenu, 4);
assert.equal(bestMenus.length, 11);
assert.ok(bestMenus.some(labels => labels.join(',') === '1,2,3,6'));
const options = new Set(six.possibleProfiles.values());
const minimal = [...options].filter(c => ![...options].some(other => other !== c && (c & other) === other));
for (const c of minimal) {
    const red = [...six.possibleProfiles].find(([,choices]) => choices === c)[0];
    console.log('K6 minimal option set:', red, profiles.flatMap((_,i) => c & (1<<i) ? [i+1] : []));
}
for (const [red, ids] of [
    [63, [3]], [75, [6]], [236, [1,2,5,8,10,11]],
    [1191, [2,5,7,8,10,11]], [3873, [1,7]]
]) {
    const options = ids.reduce((mask,id) => mask | (1<<(id-1)), 0);
    assert.equal(six.possibleProfiles.get(red), options);
}
