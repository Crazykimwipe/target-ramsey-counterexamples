// Enumerate red graphs whose red and blue parts both avoid a 3 by 3 grid.
// Standalone C++17. No input data, graph library, or Ramsey table is needed.
#include <algorithm>
#include <array>
#include <cassert>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <stdexcept>
#include <unordered_map>
#include <vector>

using Mask = unsigned;
using Graph = std::array<Mask,12>;
using Image = std::array<int,9>;
static int pop(Mask s) { return __builtin_popcount(s); }
static int first(Mask s) { return __builtin_ctz(s); }
static Mask one(int i) { return 1u<<i; }
static bool touches(int a,int b) {
    return std::abs(a/3-b/3)+std::abs(a%3-b%3)==1;
}

// Inject the nine labelled lattice points into the host; nonedges of the
// template are unrestricted. Cache which earlier lattice points constrain
// each step. A witness is checked separately against the actual coordinates.
struct GridFinder {
    const std::array<int,9> order{4,1,0,3,6,7,8,5,2};
    std::array<std::vector<int>,9> earlier;
    std::array<int,9> degree{};
    GridFinder() {
        for (int i=0;i<9;i++) for (int j=0;j<9;j++) {
            if (!touches(order[i],order[j])) continue;
            degree[i]++;
            if(j<i) earlier[i].push_back(order[j]);
        }
    }
    bool search(const Graph& g,int n,Image& image) const {
        if(n<9) return false;
        std::array<Mask,5> degreeOK{};
        for(int v=0;v<n;v++)
            for(int d=2;d<=std::min(4,pop(g[v]));d++) degreeOK[d]|=one(v);
        const auto visit=[&](auto&& self,int i,Mask free)->bool {
            if(i==9) return true;
            Mask choices=free & degreeOK[degree[i]];
            for(int u:earlier[i]) choices &= g[image[u]];
            for(;choices;choices &= choices-1) {
                int v=first(choices);
                image[order[i]]=v;
                if(self(self,i+1,free^one(v))) return true;
            }
            return false;
        };
        return visit(visit,0,one(n)-1);
    }
};
static const GridFinder finder;

// Refine the ordered partition by counts of neighbours in each current
// cell. Try all individualizations in the first tied cell. Swapping twins
// fixes the graph and leaves the partition unchanged, so try just one.
// Each possible leaf is an actual labelling; isomorphic inputs give the
// same set of leaf codes. The least code is consequently canonical.
using Cells=std::array<Mask,12>;
static uint64_t canonical(const Graph& g,int n,Cells cells,int count) {
    while(count<n) {
        Cells refined{};
        int next=0;
        for(int i=0;i<count;i++) {
            Mask cell=cells[i];
            if(!(cell&(cell-1))) {refined[next++]=cell;continue;}
            std::array<std::pair<uint64_t,int>,12> sig;
            int size=0;
            for(Mask it=cell;it;it&=it-1) {
                const int v=first(it);
                uint64_t key=0;
                for(int j=0;j<count;j++) key=(key<<4)|pop(g[v]&cells[j]);
                sig[size++]={key,v};
            }
            std::sort(sig.begin(),sig.begin()+size);
            for(int k=0;k<size;k++) {
                if(k==0 || sig[k].first!=sig[k-1].first) next++;
                refined[next-1]|=one(sig[k].second);
            }
        }
        if(next==count) break;
        cells=refined; count=next;
    }
    if(count==n) {
        uint64_t code=0;
        for(int b=1;b<n;b++) for(int a=0;a<b;a++)
            code=(code<<1)|bool(g[first(cells[b])]&cells[a]);
        return code;
    }
    int i=0;
    while(pop(cells[i])==1) i++;
    uint64_t best=UINT64_MAX;
    Mask tried=0;
    for(Mask it=cells[i];it;it&=it-1) {
        const int v=first(it);
        bool twin=false;
        for(Mask seen=tried;seen;seen&=seen-1) {
            const int w=first(seen);
            if(((g[v]^g[w]) & ~(one(v)|one(w)))==0) {twin=true;break;}
        }
        if(twin) continue;
        tried|=one(v);
        Cells child=cells;
        for(int j=count;j>i+1;j--) child[j]=child[j-1];
        child[i]=one(v); child[i+1]=cells[i]^one(v);
        best=std::min(best,canonical(g,n,child,count+1));
    }
    return best;
}

// A checked grid in one extension often rules out many others. All old
// edges stay the same. Only the spokes from the NEW vertex used by this
// witness must keep their colour. Mark exactly these compatible extensions.
static void mark(const Graph& colour,int last,const Image& img,bool red,
                 std::vector<bool>& covered) {
    Mask used=0, required=0;
    for(int v:img) {
        if(v<0 || v>last || (used&one(v))) throw std::logic_error("invalid injection");
        used|=one(v);
    }
    for(int a=0;a<9;a++) for(int b=0;b<a;b++) if(touches(a,b)) {
        if(!(colour[img[a]]&one(img[b]))) throw std::logic_error("missing grid edge");
        if(img[a]==last) required|=one(img[b]);
        if(img[b]==last) required|=one(img[a]);
    }
    if(!required) throw std::logic_error("grid already present in parent");
    Mask all=one(last)-1, optional=all^required;
    for(Mask s=optional;;s=(s-1)&optional) {
        covered[red ? (required|s) : (all^(required|s))]=true;
        if(!s) break;
    }
}

int main() {
    std::unordered_map<uint64_t,Graph> parents{{0,Graph{}}};
    for(int n=2;n<=12;n++) {
        const int last=n-1;
        std::unordered_map<uint64_t,Graph> children;
        for(const auto& entry:parents) {
            const Graph& parent=entry.second;
            std::vector<bool> covered(one(last),false);
            // Choose a minimum-degree vertex to delete in any survivor.
            // Its degree cannot exceed the previous minimum plus one.
            int minimum=last;
            std::array<Mask,12> ofDegree{};
            for(int i=0;i<last;i++) {
                int d=pop(parent[i]); minimum=std::min(minimum,d); ofDegree[d]|=one(i);
            }
            for(Mask s=0;s<one(last);s++) {
                if(covered[s]) continue;
                int d=pop(s);
                if(d>minimum+1 || (d==minimum+1 && (ofDegree[minimum]&~s))) continue;
                Graph red=parent, blue{};
                red[last]=s;
                for(int i=0;i<last;i++) if(s&one(i)) red[i]|=one(last);
                for(int i=0;i<n;i++) blue[i]=(one(n)-1)^one(i)^red[i];
                Image img{};
                if(finder.search(red,n,img)) {mark(red,last,img,true,covered);continue;}
                if(finder.search(blue,n,img)) {mark(blue,last,img,false,covered);continue;}
                if(n==12) throw std::runtime_error("a twelve-vertex avoidance colouring survived");
                Cells initial{}; initial[0]=one(n)-1;
                children.emplace(canonical(red,n,initial,1),red);
            }
        }
        std::printf("%d %zu\n",n,children.size()); std::fflush(stdout);
        parents.swap(children);
    }
}
