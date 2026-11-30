# The first square grid with a target Ramsey gap

Let $\Gamma_t=P_t\square P_t$ with $t\ge2$. **The smallest side length with $TR(\Gamma_t)>R(\Gamma_t)$ is three.** The ordinary diagonal Ramsey number of the nine-vertex grid is exactly **12**, and its target Ramsey number is **at least 14**. Lecomte asked for the first such grid after proving a gap for every sufficiently large square. [Lecomte, Remarks 5 and 14](https://arxiv.org/abs/2608.06446)

## Twelve vertices for a monochromatic grid

[日本語の証明と検証手順](README.ja.md)

On eleven vertices, split into parts of size eight and three. Colour edges within each part blue and crossing edges red. The grid is connected and has nine vertices, so it fits in neither blue component. Its two bipartition classes have sizes five and four, so neither orientation fits in the red complete bipartite graph. This proves $R(\Gamma_3)\ge12$.

For the upper bound, colour the edges of a complete graph in red and blue and represent the colouring by its red graph. The following counts identify colourings related by a vertex permutation. Colour names stay fixed. Both enumerations below obtain the same counts independently.

| Vertices | Colourings avoiding a monochromatic grid |
| ---: | ---: |
| 8 | 12,346 |
| 9 | 71,790 |
| 10 | 55,158 |
| 11 | 4,518 |
| 12 | **0** |

**Standalone enumeration.** Start from one vertex. For each surviving graph add a new vertex with each possible set of red neighbours. It is enough to consider the new vertex as one of minimum red degree: deleting such a vertex in any survivor gives a smaller survivor. Relabel that parent to the representative in the previous catalogue. Its deleted vertex is then recovered by one of the tested neighbourhoods.

On each candidate the program searches for an injection of the nine lattice points preserving all twelve edges, in each colour. Every positive witness is rechecked against Manhattan distances. Since the parent avoided the grid, the new vertex belongs to that witness. Its incident edges used by the witness are the only new edges whose colours matter. All neighbourhoods preserving those colours can be discarded by the same witness. Survivors are merged by a canonical adjacency code using ordered partition refinement, individualization, and transpositions of twins. Distinct isomorphism classes cannot share a code, since a code is itself an actual labelling. At order twelve the program throws an error on the very first survivor, before any deduplication. [C++ implementation](enumerate.cpp)

**Independent enumeration.** McKay's `geng` generates unlabelled graphs using canonical augmentation. A C callback prunes whenever one colour contains a grid, a property preserved under vertex extension. It chooses a centre and four of its neighbours. For each of the three cyclic orders of those neighbours, the four corners must be distinct representatives from the common-neighbour sets of successive pairs, outside the five chosen vertices. Hall's condition on the fifteen nonempty subfamilies is necessary and sufficient. This tests the same grid by a different characterization. The surviving eleven-vertex graphs are provided as graph6 records. [Callback](grid_prune.c) · [All 4,518 representatives](critical11.g6) · [nauty and Traces](https://pallini.di.uniroma1.it/)

## Why the two Ramsey numbers differ

The grid has twelve edges. On thirteen vertices colour the twelve edges at one vertex red, all others blue. A target chain would exhaust all $1+2+\cdots+12=78$ edges. Every red link is a star and embeds into the grid, so it has at most four edges. Only one link of each size occurs, and the red links can use at most $1+2+3+4=10$ of the twelve red edges. Thus $TR(\Gamma_3)\ge14$. For $t=2$ the target is the four-cycle, for which $R=TR=6$ by the four-edge result of Chartrand and Zhang. This proves minimality of $t=3$. The exact value of $TR(\Gamma_3)$ remains open here. [Chartrand and Zhang, sections 3 and 4](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/)

The same colouring with a set of distinguished vertices yields a general bound. For an $m$-edge target of maximum degree $D$, one has $D^2 TR(G)^2\ge(D^2+1)m(m+1)$. As a consequence, **every sufficiently long two-row ladder** also has a strict gap. For square grids the resulting asymptotic lower bound on the ratio increases from $4/3$ to $\sqrt{17}/3$. [Proof and applications](degree-bound.md)

## Reproduce

From this directory, run the standalone program with a C++17 compiler compatible with GCC or Clang. It starts from one vertex and needs no input files. The algebra check uses Node.js 20 or later.

```sh
g++ -O3 -std=c++17 enumerate.cpp -o enumerate
./enumerate
node check-degree.mjs
```

On Linux with Bash, curl, GCC, make, and sha256sum installed, run the independent method with `bash check-nauty.sh`. The script downloads the pinned official source archive and verifies its digest before compiling. The primary check works offline.

The November 30, 2026 literature search included square grids, the gear graph, and the generalized Jahangir graph $J_{2,4}$, another name for this nine-vertex graph. Path-versus-Jahangir results concern different Ramsey numbers. We located no earlier determination of the first square grid in Lecomte's target-Ramsey question. This is a dated search statement. [Ali, Baskoro and Tomescu on paths versus generalized Jahangir graphs](https://arxiv.org/abs/0805.1455)
