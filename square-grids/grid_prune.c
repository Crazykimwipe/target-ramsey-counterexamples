/* Compile alongside Brendan McKay's geng with -DPRUNE=grid_prune.
   Nine vertices of a grid consist of a centre, four spokes, and four
   distinct corners connecting successive spoke endpoints in cyclic order. */
#include "gtools.h"

static int four_representatives(unsigned a, unsigned b, unsigned c, unsigned d)
{
    if (!a || !b || !c || !d) return 0;
    const unsigned p=a|b, q=c|d;
    if (__builtin_popcount(p|q)<4) return 0;
    const unsigned pairs[]={p,q,a|c,a|d,b|c,b|d};
    for (int i=0;i<6;++i) if (!(pairs[i] & (pairs[i]-1))) return 0;
    return __builtin_popcount(p|c)>=3 && __builtin_popcount(p|d)>=3 &&
           __builtin_popcount(q|a)>=3 && __builtin_popcount(q|b)>=3;
}

static int grid_in(const unsigned adj[],int n)
{
    for (int hub=0;hub<n;hub++) {
        unsigned nb=adj[hub];
        if (__builtin_popcount(nb)<4) continue;
        for (unsigned ii=nb;ii;ii&=ii-1) {
            int a=__builtin_ctz(ii);
            for (unsigned jj=ii&(ii-1);jj;jj&=jj-1) {
                int b=__builtin_ctz(jj);
                for (unsigned kk=jj&(jj-1);kk;kk&=kk-1) {
                    int c=__builtin_ctz(kk);
                    for (unsigned tt=kk&(kk-1);tt;tt&=tt-1) {
                        int d=__builtin_ctz(tt);
                        unsigned rest=~((1U<<hub)|(1U<<a)|(1U<<b)|(1U<<c)|(1U<<d));
                        unsigned ab=adj[a]&adj[b]&rest, cd=adj[c]&adj[d]&rest;
                        unsigned ac=adj[a]&adj[c]&rest, bd=adj[b]&adj[d]&rest;
                        unsigned ad=adj[a]&adj[d]&rest, bc=adj[b]&adj[c]&rest;
                        if (four_representatives(ab,cd,ac,bd) ||
                            four_representatives(ab,cd,ad,bc) ||
                            four_representatives(ac,bd,ad,bc)) return 1;
                    }
                }
            }
        }
    }
    return 0;
}

int grid_prune(graph *g,int n,int maxn)
{
    (void)maxn;
    if (n<9) return 0;
    unsigned red[32]={0}, blue[32];
    unsigned all=(1U<<n)-1;
    for (int i=0;i<n;i++) {
        setword word=g[i];
        while (word) {
            int j=FIRSTBIT(word);
            red[i] |= 1U<<j;
            word ^= bit[j];
        }
        blue[i]=all^(1U<<i)^red[i];
    }
    return grid_in(red,n) || grid_in(blue,n);
}
