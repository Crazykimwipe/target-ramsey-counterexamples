import assert from 'node:assert/strict';

// Sparse exact polynomials in D, r and s. A key i,j,k represents D^i r^j s^k.
const monomial = (i,j,k) => new Map([[[i,j,k].join(','),1n]]);
const one = monomial(0,0,0), D = monomial(1,0,0);
const r = monomial(0,1,0), s = monomial(0,0,1);
function add(a,b,sign=1n) {
    const out = new Map(a);
    for (const [k,v] of b) {
        const c = (out.get(k) ?? 0n) + sign*v;
        if (c) out.set(k,c); else out.delete(k);
    }
    return out;
}
const sub = (a,b) => add(a,b,-1n);
function mul(a,b) {
    let out = new Map();
    for (const [ka,ca] of a) for (const [kb,cb] of b) {
        const ea = ka.split(',').map(Number), eb = kb.split(',').map(Number);
        const key = ea.map((e,i) => e+eb[i]).join(',');
        out = add(out,new Map([[key,ca*cb]]));
    }
    return out;
}
const D2=mul(D,D), q=add(D2,one), n=add(mul(q,r),s);
const blueOrder=sub(n,r), redMax=mul(D,r);
const twiceCapacity=add(mul(blueOrder,sub(blueOrder,one)),mul(redMax,add(redMax,one)));
const difference=sub(mul(D2,mul(n,n)),mul(q,twiceCapacity));
const nonnegative=add(mul(mul(q,mul(D,sub(D,one))),r),mul(s,sub(q,s)));
assert.equal(sub(difference,nonnegative).size,0);
console.log('Verified the optimization identity coefficient by coefficient in Z[D,r,s].');

// Independent finite example: compute the maximum number of grid edges that
// can meet r distinguished vertices, then check every choice of r.
const edges=[];
for(let i=0;i<9;i++) {
    if(i%3<2) edges.push([i,i+1]);
    if(i<6) edges.push([i,i+3]);
}
const touch=Array(10).fill(0);
for(let set=0;set<512;set++) {
    const count = set.toString(2).replaceAll('0','').length;
    const hit = edges.filter(([u,v]) => (set & ((1<<u)|(1<<v))) !== 0).length;
    touch[count]=Math.max(touch[count],hit);
}
assert.deepEqual(touch,[0,4,6,9,12,12,12,12,12,12]);
const tri=k=>k*(k+1)/2;
function testsAt(order) {
    return Array.from({length:order+1},(_,j)=>{
        const clique=order-j;
        return clique*(clique-1)/2 + tri(touch[Math.min(j,9)]);
    });
}
assert.equal(testsAt(13)[1],76);
assert.ok(testsAt(13).some(c=>c<tri(12)));
assert.ok(testsAt(14).every(c=>c>=tri(12)));
console.log('The one-vertex cut in K13 can supply at most 76 of 78 required edges.');
