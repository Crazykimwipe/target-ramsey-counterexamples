# A linear surplus for targets of bounded maximum degree

Let $G$ be a finite simple graph without isolated vertices, with $m\ge1$ edges and maximum degree at most $D$, where $D\ge1$ is an integer. Write $TR(G)$ for its two-colour target Ramsey number. Then

$$D^2 TR(G)^2\ \ge\ (D^2+1)m(m+1).$$

In particular, for each fixed $D$ every such family with $m\to\infty$ satisfies $\liminf TR(G)/m\ge\sqrt{1+1/D^2}$. This is a uniform multiplicative improvement over the counting lower bound $m+1$ at large $m$.

## The colouring

Take $0\le r\le n$ and distinguish $r$ vertices of $K_n$. Colour every edge meeting one of them red; the blue edges form a clique of order $n-r$. A chain with target $G$ uses $m(m+1)/2$ distinct edges, in links of distinct sizes $1,\ldots,m$. Every red link has maximum degree at most $D$, since it embeds into $G$. All its edges meet the distinguished vertices. Summing the degrees at those vertices gives at most $Dr$, even if some edges are counted twice. Thus each red link has a size in $\{1,\ldots,Dr\}$. Adding the possible sizes and then the available blue edges gives the necessary condition

$$m(m+1)\ \le\ (n-r)(n-r-1)+Dr(Dr+1).\tag{1}$$

It applies at $n=TR(G)$ for every allowed $r$. More specifically, $Dr$ in (1) can be replaced by the maximum number of edges in $G$ incident with a set of at most $r$ vertices: pull the distinguished vertices of any red link back along its embedding into $G$.

## Optimizing the size of the set

Put $q=D^2+1$, and write $n=qr+s$ with $0\le s<q$. Expansion gives the exact identity

$$D^2n^2-q\big[(n-r)(n-r-1)+Dr(Dr+1)\big]
=qD(D-1)r+s(q-s).$$

Both terms on the right are nonnegative. Combining with (1) proves the theorem. For a particular small target, checking all integer $r$ in (1) can be sharper. For the three-by-three grid, $(m,D,n,r)=(12,4,13,1)$ gives $156>152$, proving $TR\ge14$.

The earlier domino note used the same colouring with the blue clique size fixed at $m$. Its degree argument yielded an additive improvement of order $\sqrt m$ at fixed $D$. Allowing the blue clique size to vary gives the linear surplus above. [Earlier construction](https://github.com/Crazykimwipe/target-ramsey-counterexamples/blob/v1.0.0/README.md#why-eight-vertices-can-fail)

## All sufficiently long ladders

Write $L_t=P_2\square P_t$ for the ordinary two-row ladder. For $t\ge3$ it has $2t$ vertices, $3t-2$ edges and maximum degree three. Consequently

$$TR(L_t)\ge\frac{\sqrt{10}}3\sqrt{(3t-2)(3t-1)}.$$

Mota, Sárközy, Schacht and Taraz prove $R(P_a\square P_b)=(3/2+o(1))ab$, with the error tending to zero as $ab\to\infty$. Their Corollary 1.4 therefore applies to $a=2$ fixed and $b=t\to\infty$. It follows that

$$\liminf_{t\to\infty}\frac{TR(L_t)}{R(L_t)}\ge\frac{\sqrt{10}}3>1.$$

Thus every sufficiently long ladder exhibits a strict gap. Counting edges alone would give limiting ratio at least one for this particular family. The argument leaves the onset of the eventual inequality undetermined. [Mota–Sárközy–Schacht–Taraz, Corollary 1.4, p. 3](https://arxiv.org/pdf/1602.05972#page=3)

For the square grid $\Gamma_t=P_t\square P_t$, the same theorem with $m=2t(t-1)$ and $D=4$ gives $\liminf TR(\Gamma_t)/R(\Gamma_t)\ge\sqrt{17}/3$. Lecomte's Corollary 4 gave $4/3$ from the counting bound. For the fixed-dimensional grid $P_t^{\square d}$, $d\ge2$, the lower limit is at least $\sqrt{4d^2+1}/3$, using the ordinary Ramsey upper bound in Lecomte's equation (5). [Lecomte, Corollary 4 and Theorem 6](https://arxiv.org/pdf/2608.06446#page=3)

The November 30, 2026 prior-art search covered Chartrand–Zhang's target-Ramsey papers, Lecomte's work and searches for target Ramsey bounds involving degree, vertex covers and ladders. We found no earlier publication stating the multiplicative degree inequality or the eventual strict separation for two-row ladders. This records the scope of the search.

## Reproduce the lower bound

Run `node check-degree.mjs` for an independent polynomial identity check and the three-by-three grid example. With Lean 4.19.0, run `lean -DwarningAsError=true ../formal/DegreeBound.lean`. The Lean theorem starts with a relaxed packing for each distinguished set size: the red edges of a link have been assigned to at most $D$ slots per distinguished vertex, red link sizes are distinct, the blue edges are distinct edges of the complementary clique, and the total is $m(m+1)/2$. The graph argument above provides these witnesses from any target chain. From this representation, Lean derives the capacities, the quotient–remainder inequality and the impossibility on 13 vertices for the grid. Both theorems use only the standard axioms `propext`, `Classical.choice` and `Quot.sound`. [Lean proof](../formal/DegreeBound.lean) · [Polynomial check](check-degree.mjs)
