# Four choices are necessary and sufficient for the banner on six vertices

Let $B$ be a square with one pendant edge, also called the banner. Chartrand and Zhang established $R(B)=TR(B)=6$. A *profile* specifies the shape of each link before the host colouring is known. For this same graph, **each of its eleven profiles has target Ramsey number seven**. If several profiles can be specified in advance and the colouring determines which one to use, **exactly four choices suffice on six vertices**. [Chartrand and Zhang, Figure 3 and pp. 29–30](https://bica.the-ica.org/Volumes/107/Reprints/Problem_1-Reprint.pdf)

正方形に辺を1本付けたグラフを考えます。6頂点あれば、どんな赤青の塗り分けでも、このグラフで終わる鎖を作れます。ところが鎖の形をあらかじめ1通りに決めると、どの形を選んでも7頂点が必要です。6頂点で必ず成功するために用意しておくべき形は、最小で4通りです。

## The two red edges obstruction

**Theorem.** Every prescribed profile $s$ of length $m\ge3$ satisfies $TR(s)\ge m+2$.

A chain on $K_{m+1}$ uses $1+2+\cdots+m=\binom{m+1}{2}$ edges, exhausting the host. Colour exactly two edges red. Each red edge must belong to a red link. The only way to write two as a sum of *distinct* positive link sizes is the single part two. Hence the second link consists of exactly those red edges. An adjacent pair forces $P_3$, and a disjoint pair forces $2K_2$. Both choices exist on $m+1\ge4$ vertices. Given a prescribed second link, choose the opposite type. This proves the claim.

## The eleven profiles

Links have no isolated vertices, following Chartrand and Zhang's definition of an ascending sequence. Every profile ending in $B$ is realized abstractly by ordering the five edges of one copy of $B$ and taking successive prefixes. To see this, compose its successive subgraph embeddings into $B$. Conversely, each ordering gives an ascending sequence after restricting to the endpoints of the chosen edges. The checker inspects all $5!$ orders and identifies shapes under all vertex relabellings. [Definition following Question 1.1](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/)

The first and last links are always $K_2$ and $B$. Write $P_k$ for the path on $k$ vertices. The claw is $K_{1,3}$ and the chair is a claw with one arm extended by one edge. The count in the last column is the number of six-vertex red graphs, up to vertex relabelling, admitting that profile. On seven vertices each profile succeeds in all 1,044 classes.

| Profile | Two edges | Three edges | Four edges | Classes out of 156 |
|---:|---|---|---|---:|
| 1 | $2K_2$ | $P_3+K_2$ | chair | 130 |
| 2 | $2K_2$ | $P_3+K_2$ | $P_5$ | 116 |
| 3 | $2K_2$ | $P_4$ | $C_4$ | 92 |
| 4 | $2K_2$ | $P_4$ | chair | 122 |
| 5 | $2K_2$ | $P_4$ | $P_5$ | 118 |
| 6 | $P_3$ | claw | chair | 118 |
| 7 | $P_3$ | $P_3+K_2$ | chair | 132 |
| 8 | $P_3$ | $P_3+K_2$ | $P_5$ | 134 |
| 9 | $P_3$ | $P_4$ | $C_4$ | 88 |
| 10 | $P_3$ | $P_4$ | chair | 130 |
| 11 | $P_3$ | $P_4$ | $P_5$ | 128 |

The following five colourings already force four choices. Colour the indicated graph red and its complement in $K_6$ blue. Add isolated red vertices as necessary.

| Red edges form | Profiles that work |
|---|---|
| $K_4$ | 3 |
| $K_{1,4}$ | 6 |
| $C_5$ | 1, 2, 5, 8, 10, 11 |
| A triangle with a pendant edge at each vertex | 2, 5, 7, 8, 10, 11 |
| Two disjoint triangles | 1, 7 |

The first two rows force profiles 3 and 6. Neither appears in the last three rows, and those rows have empty common intersection. This forces two more choices. Conversely, **profiles 1, 2, 3, 6** together cover all 156 classes. The checker finds eleven distinct four-element sets with this property.

## Minimum order and size for a prescribed profile

Chartrand and Zhang's Question 4.1 asks whether some prescribed profile $s$ ending in $H$ satisfies $TR(s)>R(H)$. Lecomte's Remark 13 already gives large examples. The banner realizes this inequality with both the **minimum edge count, five, and the minimum vertex count, five**. This is the prescribed-profile question. The stronger inequality $TR(H)>R(H)$ allows the choice of profile to depend on the colouring. [Question 4.1 and Theorems 1.4, 1.5, 2.2, 3.1](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/) · [Lecomte, Remarks 13–14](https://arxiv.org/abs/2608.06446)

Chartrand and Zhang give equality for all profiles with at most four edges. Among graphs on at most four vertices, the only remaining targets are $K_4$ and the diamond $D=K_4-e$. Their Section 4 records equality for every $K_4$ profile.

For the diamond, a nine-vertex colouring with no monochromatic diamond is given by the cells of a $3\times3$ grid. Colour two cells red if they share a row or a column and blue otherwise. Every adjacent pair in either colour has exactly one common neighbour of that colour. A diamond would need two. Thus $R(D)\ge10$.

In any colouring of $K_{R(D)}$, choose a monochromatic diamond. Its two degree-three vertices meet all its edges. Deleting these two vertices leaves a complete graph on at least eight vertices disjoint from the diamond's *edges*. The four-edge link in any prescribed diamond profile is $C_4$ or a triangle with one pendant edge (the paw). Their ordinary Ramsey numbers are six and seven, respectively, and every prescribed prefix ending in either graph works at its ordinary Ramsey number by Chartrand and Zhang's Theorem 3.1. Build the prefix in the remaining complete graph and append the diamond. This gives $TR(s)=R(D)$ for every such profile. [Chartrand and Zhang, Sections 3 and 4](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/)

## Verify

Run from the repository root with Node.js 20 or later.

```sh
node profiles/banner.mjs
```

The program visits all $2^{15}=32{,}768$ and $2^{21}=2{,}097{,}152$ labelled red graphs. For each previously unseen one it marks its orbit under adjacent vertex transpositions, which generate all vertex permutations. This yields 156 and 1,044 representatives directly, with no external catalogue. For each representative and profile it embeds every link in all possible ways and searches backwards over disjoint monochromatic placements. It checks the positive witnesses and enumerates every subset of profiles as a possible set of choices.

Claude Opus identified the banner as an extremal example for Question 4.1 and established the lower bound for ten profiles. OpenAI Codex derived the universal two-edge obstruction, classified all eleven thresholds, determined the four-choice minimum and checked vertex minimality. Crazykimwipe directed the project.
