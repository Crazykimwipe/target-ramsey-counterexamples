# The target Ramsey number of the six-vertex ladder

This is the version 1.0.0 result. Version 2.0.0 determines the minimum vertex and edge counts in the general question. [Minimum counterexample](README.md)

**The ordinary Ramsey number of the domino is 8. Its target Ramsey number is 9.** The domino consists of two squares sharing an edge.

```text
0 — 1 — 2
|   |   |
5 — 4 — 3
```

完全グラフの各辺を赤か青で塗ります。8頂点あれば、どんな塗り方でも単色のはしごが現れます。さらに、辺数が1本から7本までの単色図形を、辺を使い回さずに順に並べ、最後をはしごにするには、ちょうど9頂点が必要です。下の証明では8頂点で失敗する塗り方を手で確認できます。9頂点では全274,668種類を計算で検証しました。

A Ramsey chain ending in a graph $D$ consists of pairwise edge-disjoint monochromatic graphs of sizes $1,2,\ldots,e(D)$. Each is isomorphic to a subgraph of the next. They can share vertices and consecutive links can have different colours. Chartrand and Zhang asked whether $TR(G)>R(G)$ can occur. Lecomte answered yes using asymptotic families, and asked for the smallest example in Remark 14. The domino provides a six-vertex, seven-edge example with both numbers exact. The minimum order and minimum size over all graphs remain open here. Chartrand and Zhang proved equality for all targets with at most four edges. [Original problem](https://bica.the-ica.org/Volumes/107/Reprints/Problem_1-Reprint.pdf) · [Small targets](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/) · [Lecomte, Remark 14](https://arxiv.org/abs/2608.06446)

## Why eight vertices can fail

Colour the seven edges incident to a single vertex of $K_8$ red and every other edge blue. A chain for the domino would use $1+2+\cdots+7=28$ edges, all of $K_8$. Every red link is a star. Because it embeds in the domino, its size is at most three. There can be at most one red link of each size, so the red links can cover at most $1+2+3=6$ red edges. Seven need covering. Thus $TR(D)\ge9$.

More generally, if $G$ has $m$ edges and maximum degree $\Delta$, then $TR(G)\ge m+s+1$ for every nonnegative integer $s$ with $s\Delta(s\Delta+1)/2<m$. In $K_{m+s}$ colour the edges meeting a fixed set of $s$ vertices red, leaving a blue $K_m$. A chain needs $\binom{m+1}{2}$ edges, so at least $m$ must be red. A red link embeds in $G$ and has a vertex cover of size at most $s$, hence has at most $s\Delta$ edges. Summing its possible distinct sizes gives the contradiction. For $s=0$, the usual counting bound $TR(G)\ge m+1$ also follows directly.

## Why nine vertices suffice

Every colouring of $K_9$ contains edge-disjoint monochromatic copies of the **same prescribed sequence**
```text
one edge,  P3,  P4,  P5,  P6,  C6,  domino
```
where $P_k$ is a path on $k$ vertices. The first five templates are prefixes of the path 0–1–2–3–4–5. Adding edge 5–0 closes the cycle. Adding 1–4 gives the domino. This verifies the abstract inclusions required of a chain.

Represent the colouring by the graph of its red edges. For each of the 274,668 unlabelled graphs on nine vertices, the program finds seven vertex maps and rechecks them on the original graph6 input, testing every link for monochromaticity and every pair of links for disjointness of edges. Changing vertex names preserves these witnesses. [Chain search and witness checker](chains.mjs)

The catalogue can be audited independently of its supplier. Burnside's lemma counts the graph orbits as the average of $2^{c(\pi)}$ over all $9!$ vertex permutations, where $c(\pi)$ is the number of orbits on unordered vertex pairs. A separate calculation canonicalizes every input graph by ordered partition refinement and individualization, and finds exactly that many distinct masks. Equal neighbour-count vectors are refined together. The search takes the least mask over all choices in the first tied cell, skipping only pairs exchanged by a vertex transposition that fixes the graph. Thus isomorphic graphs receive the same mask. Each mask is a relabelling of its input, so the converse also holds. [Catalogue audit](catalogue.mjs)

## The ordinary number

On seven vertices take red $K_5\cup K_2$ and blue $K_{5,2}$. The connected domino cannot fit in a red component. Both its bipartition classes have size three, so it cannot fit in blue either. On eight vertices the checker enumerates all 5,040 distinct domino edge sets and branches on edge colours, fixing the first edge red by symmetry. A colouring that avoids a monochromatic domino must give each template an edge of each colour. If one colour is missing and only one free edge remains, its colour is forced. If no free edge remains the branch closes. Every branch closes. [Ordinary Ramsey checker](ordinary.mjs)

## Reproduce

Use Node.js 20 or later. The three checks use standard modules. From the repository directory run

```sh
curl -fL https://users.cecs.anu.edu.au/~bdm/data/graph9.g6 -o graph9.g6
node ordinary.mjs
node catalogue.mjs graph9.g6
node chains.mjs graph9.g6
```

In Windows PowerShell use `curl.exe` in the first line. The downloaded input has SHA-256 `839f67ecc73b1f539128694badebe27adf4f0fb1ee6d0663b7ad9868100d5123`. As an alternative, generate all graphs locally with `geng -q 9 > graph9.g6` from nauty. Both checkers accept arbitrary record order and vertex labels. [McKay's graph catalogue](https://users.cecs.anu.edu.au/~bdm/data/graphs.html) · [nauty](https://pallini.di.uniroma1.it/) · [Public test runs](https://github.com/Crazykimwipe/target-ramsey-counterexamples/actions)

## Attribution

Crazykimwipe directed and published the project. Claude Code (Opus 5.5, max effort) proposed the star obstruction and the domino candidate. OpenAI Codex verified the obstruction, computed the ordinary and target numbers independently of Claude's draft, and implemented the fixed-profile proof and catalogue audit. The November 30, 2026 source search covered the original question, subsequent papers, and queries for the domino, six-vertex ladder and target Ramsey chains. We found no previous exact target value for this graph. The ordinary value is included with a standalone check. Historical priority has not been established.
