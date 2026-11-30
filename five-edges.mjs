import fs from 'node:fs';
import assert from 'node:assert/strict';
import {prepareProfile,readGraph,findChain,checkChain} from './chain-search.mjs';

const pairs = n => Array.from({length:n},(_,b) =>
    Array.from({length:b},(_,a)=>[a,b])).flat();
const permutations = xs => xs.length ? xs.flatMap(x =>
    permutations(xs.filter(y=>x!==y)).map(p=>[x,...p])) : [[]];
const bit = (a,b) => 2**(Math.max(a,b)*(Math.max(a,b)-1)/2+Math.min(a,b));
const vertexCount = edges => 1+Math.max(...edges.flat());
function connected(n,edges) {
    const seen = new Set([0]);
    for (let i=1;i<n;i++) for (const [a,b] of edges) {
        if (seen.has(a)) seen.add(b);
        if (seen.has(b)) seen.add(a);
    }
    return seen.size === n;
}
// A connected graph with at most five edges has at most six vertices.
// Canonicalize the connected components, then take their multisets.
const components = [];
for (let n=2;n<=6;n++) {
    const p = pairs(n);
    const maps = permutations(Array.from({length:n},(_,i)=>i));
    for (let m=1;m<2**p.length;m++) {
        const edges = p.filter((_,i)=>m&(1<<i));
        if (edges.length>5 || !connected(n,edges)) continue;
        if (maps.some(f=>edges.reduce((s,[a,b])=>s+bit(f[a],f[b]),0)<m)) continue;
        components.push({name:n+'-'+m,edges});
    }
}
const targets = [];
function combine(start,edges,names) {
    if (edges.length===5) { targets.push({name:names.join('/'),edges}); return; }
    for (let i=start;i<components.length;i++) {
        const part = components[i];
        if (edges.length+part.edges.length>5) continue;
        const off = edges.length ? vertexCount(edges) : 0;
        combine(i,[...edges,...part.edges.map(e=>e.map(v=>v+off))],[...names,part.name]);
    }
}
combine(0,[],[]);
assert.equal(targets.length,26);

const nine = fs.readFileSync(process.argv[2],'ascii').trim().split(/\r?\n/);
assert.equal(nine.length,274668);
const graphs = Array.from({length:10},()=>[]);
graphs[9]=nine;
function colour(row,a,b) {
    const k = Math.max(a,b)*(Math.max(a,b)-1)/2+Math.min(a,b);
    return ((row.charCodeAt(1+Math.floor(k/6))-63)>>(5-k%6))&1;
}
// Appending isolated vertices embeds the unlabelled catalogue of order n
// into the catalogue of order nine. Invert that embedding explicitly.
for (const row of nine) {
    const isolated=[], active=[];
    for (let a=0;a<9;a++) {
        const hasEdge = Array.from({length:9},(_,b)=>b).some(b=>a!==b && colour(row,a,b));
        (hasEdge?active:isolated).push(a);
    }
    const vertices=[...active,...isolated];
    for (let n=Math.max(4,active.length);n<9;n++) {
        const p=pairs(n), chars=new Uint8Array(Math.ceil(p.length/6));
        p.forEach(([a,b],i)=>{chars[Math.floor(i/6)] |= colour(row,vertices[a],vertices[b])<<(5-i%6);});
        graphs[n].push(String.fromCharCode(n+63,...chars.map(x=>x+63)));
    }
}
assert.deepEqual(graphs.slice(4).map(g=>g.length),[11,34,156,1044,12346,274668]);

function containsTarget(row,edges) {
    const n=row.charCodeAt(0)-63, k=vertexCount(edges);
    const degree=Array.from({length:k},(_,v)=>edges.filter(e=>e.includes(v)).length);
    const order=Array.from({length:k},(_,i)=>i).sort((a,b)=>degree[b]-degree[a]);
    const previous=order.map((v,i)=>order.slice(0,i).filter(w=>
        edges.some(e=>e.includes(v)&&e.includes(w))));
    const image=Array(k);
    function extend(i,used,c) {
        if (i===k) return true;
        for (let x=0;x<n;x++) {
            if (used&(1<<x) || previous[i].some(w=>colour(row,x,image[w])!==c)) continue;
            image[order[i]]=x;
            if (extend(i+1,used|(1<<x),c)) return true;
        }
        return false;
    }
    return extend(0,0,0)||extend(0,0,1);
}

for (const {name,edges} of targets) {
    if (process.argv[3] && !name.includes(process.argv[3])) continue;
    const h=vertexCount(edges);
    if (h===10) { console.log(name,'five-edge matching: Chartrand–Zhang Theorem 1.5'); continue; }
    let done=false;
    for (let n=h;n<=9;n++) {
        // Below order nine one avoiding colouring proves R>n. If there is
        // none, every colouring must have a full chain at this order.
        if (n<9 && graphs[n].some(row=>!containsTarget(row,edges))) continue;
        const orders=permutations(edges);
        const layouts=[];
        let chains=0;
        for (const row of graphs[n]) {
            const mask=readGraph(row);
            let witnessed=false;
            for (let j=0;j<orders.length;j++) {
                layouts[j]??=prepareProfile(orders[j],n);
                const chain=findChain(mask,layouts[j],n);
                if (chain) {
                    checkChain(row,chain,orders[j]);
                    witnessed=true; chains++; break;
                }
                if (j===0 && !containsTarget(row,edges)) break;
            }
            if (!witnessed) assert.ok(n===9 && !containsTarget(row,edges),
                'Unresolved: '+name+' on '+row);
        }
        console.log(name,'n='+n,chains,'witnesses;',graphs[n].length-chains,'absences');
        done=true; break;
    }
    assert.ok(done);
}
