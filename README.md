# Smallest counterexamples for target Ramsey numbers

The manuscript includes the bowtie theorem, the first square-grid gap, and the bounded-degree bounds. The six-vertex ladder calculation and the auxiliary fixed-profile obstruction have separate proofs in this repository. The repository also supplies the verification code and certificates cited in the paper. [PDF](paper.pdf) | [TeX](paper.tex)

[Paper (PDF)](paper.pdf) · [Review with Gemini](REVIEW.md)

**The bowtie has ordinary Ramsey number 9 and target Ramsey number 10. Every graph with fewer than five vertices or fewer than six edges has equal ordinary and target Ramsey numbers. The bowtie is the unique counterexample with five vertices and six edges, up to isomorphism.**

**Among square grids, the first gap occurs at 3×3.** On twelve vertices every red–blue colouring contains a monochromatic 3×3 grid. On thirteen vertices a chain ending in that grid can still fail. Two independent enumerations prove the ordinary threshold of twelve. The degree argument also gives an eventual gap for the whole family of two-row ladders. [Grid proof and reproducible code](square-grids/) · [格子の日本語版](square-grids/README.ja.md)

三角形2個が1頂点を共有した「蝶ネクタイ」が最小反例です。同じ色の蝶ネクタイを必ず見つけるには9頂点で足ります。辺を使い回さずに、辺数が1本から6本までの単色図形を順に並べ、最後を蝶ネクタイにするには10頂点必要です。小さい図形は、次の図形の一部と同じ形にします。

```text
1 ─ 2
 \ /
  0
 / \
3 ─ 4
```

Chartrand and Zhang asked if these two numbers could differ. Lecomte established that infinitely many connected graphs exhibit a gap, and in Remark 14 asked for the smallest counterexample by vertex count or edge count. The same graph attains both minima. For square grids, the first strict gap occurs at side length three: the ordinary number is 12 and the target number is at least 14. The grid result has two independent exhaustive proofs. [Square grids and ladders](square-grids/) [Original question](https://bica.the-ica.org/Volumes/107/Reprints/Problem_1-Reprint.pdf) · [Lecomte, Remark 14](https://arxiv.org/abs/2608.06446)

[日本語で証明を読む](README.ja.md)

## Why nine vertices fail

Split the vertices into five and four. Colour all edges crossing the split red and all internal edges blue. Write $B$ for the bowtie. Both $B$ and every five-edge subgraph of $B$ span five vertices, are connected and contain a triangle. Indeed, deleting one edge preserves connectivity and leaves the other triangle intact.

The last two links of a chain must therefore be blue, since the red graph is bipartite. Each must lie entirely in the five-vertex part. They need $6+5=11$ distinct edges there, but the part has only ten. This proves $TR(B)\ge10$. The ordinary value $R(B)=9$ was known and is also verified here. [Lin and Li, *On Ramsey numbers of fans*](https://doi.org/10.1016/j.dam.2008.05.004)

## Why ten vertices suffice

We find the same prescribed profile in every colouring of $K_{10}$. In the diagram above take successive prefixes of the edge list $12,20,03,34,01,04$ as the six abstract templates. Their copies in the host are monochromatic and edge-disjoint. Their colours and vertex sets may differ.

The search finds and checks a chain on 274,666 of the 274,668 nine-vertex graphs, identifying colourings that differ by a vertex relabelling. Any extension of one of these graphs inherits its chain. For each of the other two representatives we check all $2^9=512$ ways to colour the edges to one extra vertex. This exhausts every ten-vertex colouring. A separate direct test finds a monochromatic bowtie on every nine-vertex graph. Two blue cliques of order four with red crossing edges avoid a bowtie on eight vertices. [Bowtie checker](bowtie.mjs) · [Independent catalogue audit](catalogue.mjs)

A second proof of the upper bound starts with any monochromatic bowtie on ten vertices. Set its centre aside. On the other nine vertices only two disjoint edges have been used. A local check shows that every colouring of this smaller host supplies the five-edge link. Elementary edge counts then supply the four shorter links. This proof runs without a graph catalogue. [Short proof and local verification](five-edge-certificates/bowtie-upper.md)

The local upper-bound lemma is also proved in Lean 4.19.0. Its statement quantifies over every edge colouring. A binary decision tree has 3,938 leaves; each leaf supplies an actual five-vertex placement. Lean proves that the checker implies the theorem, and verifies the tree by kernel reduction using `decide`. [Upper-bound theorem and Lean reproduction](five-edge-certificates/upper-formal/)

## Why the example is smallest

Chartrand and Zhang give equality for every target on at most four edges, for the matching of five edges, and for $K_4$. We check the remaining five-edge targets, allowing disconnected ones. This excludes every smaller edge count. A graph on at most four vertices either has at most five edges or is $K_4$, which excludes every smaller vertex count. All graphs here are finite, simple, undirected and have no isolated vertices. [Chartrand–Zhang, Theorems 1.4–1.5 and Section 4](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/)

The five-edge computation uses a local implication that avoids needing a table of ordinary Ramsey numbers. A connected component with at most five edges has at most six vertices. We enumerate all such components up to relabelling, then all multisets of components with five edges in total. There are **26** targets. Only the five-edge matching uses ten vertices. For each other target $G$ the checker works as follows.

1. Start at $n=|V(G)|$. At each order below nine, either find a colouring with no monochromatic $G$ (so $R(G)>n$), or exhibit a full chain in every colouring at that order. In the latter case equality is proved.
2. For targets that reach nine, verify in **every colouring of $K_9$** that either it has no monochromatic $G$ or it has a full chain ending in $G$. By the first step $R(G)\ge9$. In a colouring of $K_{R(G)}$ take a monochromatic $G$ and extend its vertex set to nine vertices. This nine-vertex subgraph contains the target, so the verified implication supplies a chain. The reverse inequality follows by taking the last link of any chain.

Every positive witness is checked edge by edge on the original graph6 string, including disjointness across links. Negative cases use a separate enumeration of injective vertex placements in both colours. For orders below nine we obtain the catalogue by removing isolated vertices from the nine-vertex list. Adding isolated vertices back gives a bijection onto the appropriate subset of that list. The catalogue audit canonicalizes all inputs and independently computes the number of isomorphism classes by Burnside's lemma. [Five-edge classification](five-edges.mjs) · [Witness checker](chain-search.mjs)

**Uniqueness at the two minima.** Up to relabelling there are five isolate-free graphs with five vertices and six edges. Each of the four other graphs contains the banner (a square with one pendant edge) after deleting one edge. Its target number is six. Take a monochromatic copy of one of the four graphs in $K_{R(G)}$. Any noncomplete graph on five vertices has a vertex cover of size at most three. Removing that cover leaves a clique with no edge of the chosen copy. If $R(G)\ge9$, the clique has at least six vertices and supplies a banner chain; append the original copy.

For the three nonbipartite graphs, two blue copies of $K_4$ with all crossing edges red show $R(G)\ge9$. Each is connected (on five vertices a disconnected isolate-free graph has at most four edges). The bipartite case is $K_{2,3}$: on nine vertices use a $3\times3$ array and colour pairs sharing a row or column red. In the red graph, each pair has at most two common neighbours. The blue graph is isomorphic to the red graph by the invertible change of coordinates $(x,y)\mapsto(x+y,x-y)$ modulo three. This colouring avoids a monochromatic $K_{2,3}$. [Five target shapes](uniqueness.mjs) · [Banner verification](profiles/README.md)

One can also see the shape classification by hand. Every such five-vertex, six-edge graph is connected and has two distinct simple cycles. If it contains a five-cycle, its sixth edge is a chord that creates a four-cycle. If it has no four-cycle, both cycles must therefore be triangles. Two triangles sharing an edge also create a four-cycle. So they share exactly one vertex and use all six edges, giving the bowtie. Every other case has a four-cycle, and connectivity gives an edge from the fifth vertex to this cycle, forming a spanning banner.

## Reproduce

For a quick independent check of the five-edge minimum, run `node five-edge-certificates/five.mjs`. It builds its own catalogue and checks local constraints for the four-edge link without downloading graph data. The accompanying argument extends the resulting placements to full chains. [Independent proof and certificates](five-edge-certificates/)

Use Node.js 20 or later. The graph checks use only its standard library. From the repository root run

```sh
curl -fL https://users.cecs.anu.edu.au/~bdm/data/graph9.g6 -o graph9.g6
node catalogue.mjs graph9.g6
node bowtie.mjs graph9.g6
node five-edges.mjs graph9.g6
node uniqueness.mjs
node profiles/banner.mjs
```

In Windows PowerShell use `curl.exe`. The reference file has SHA-256 `839f67ecc73b1f539128694badebe27adf4f0fb1ee6d0663b7ad9868100d5123`. A locally generated `geng -q 9 > graph9.g6` works too. The catalogue audit and mathematical statements are invariant under changing vertex labels. The number of witnesses is invariant for a fixed profile and complete search. [McKay's graph catalogue](https://users.cecs.anu.edu.au/~bdm/data/graphs.html) · [nauty](https://pallini.di.uniroma1.it/) · [Public CI](https://github.com/Crazykimwipe/target-ramsey-counterexamples/actions)

## Fixed profiles and earlier results

For the banner, $TR(G)=R(G)=6$, but each of its eleven fixed profiles needs seven vertices. Four profiles are necessary and sufficient if one wants a collection that works on six vertices. In general, a fixed profile with $m\ge3$ links requires at least $m+2$ vertices. At order $m+1$ every edge would be used. Colour exactly two edges red. The red links must consist of the single size-two link. Adjacent and disjoint red pairs force different shapes. [Banner proof and all eleven profiles](profiles/README.md) · [Lean source and formal verification scope](formal/)

Version 1.0.0 established $R(D)=8$ and $TR(D)=9$ for the six-vertex ladder. Its proof, checks and archived release are available separately. [Domino proof](domino.md) · [Version 1.0.0 DOI](https://doi.org/10.5281/zenodo.24684735)

Crazykimwipe directed and published this project. Claude Code (Opus 5.5, max effort) proposed the ladder and the study of the banner. OpenAI Codex discovered the bowtie obstruction, established both minima and the profile results, and implemented the verification. The source search on November 30, 2026 covered the original problem, the target and fixed-profile papers, Lecomte's preprint, and searches for subsequent work on the smallest example, bowties and friendship graphs. The ordinary Ramsey number and the general existence of counterexamples belong to earlier work. Historical priority for the specific minimum claims is subject to the limits of this search.
