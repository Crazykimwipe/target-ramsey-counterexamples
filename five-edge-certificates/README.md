# Every five-edge target attains its ordinary Ramsey threshold

Let $G$ be a finite simple graph with five edges and no isolated vertices. In any red–blue colouring of $K_{R(G)}$ there is a monochromatic copy of $G$. We prove that there is also an edge-disjoint Ramsey chain ending in $G$. Together with the earlier result for targets of at most four edges, this rules out a strict target Ramsey gap at every size below six. [Chartrand and Zhang, Theorems 1.4, 1.5, 2.2 and 3.1](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/)

There are 26 possible five-edge targets up to isomorphism. Two already have published proofs of equality. The five-edge matching is covered by Theorem 1.5. For the banner, a four-cycle with one pendant edge, Chartrand and Zhang explicitly give $TR(G)=R(G)=6$. [Theorem 1.5](https://combinatorialpress.com/jcmcc-articles/volume-131/target-ramsey-numbers-in-graphs/) · [Banner, Figure 3 and p. 29](https://bica.the-ica.org/Volumes/107/Reprints/Problem_1-Reprint.pdf)

## The step from five edges to four

Each of the other 24 targets has a row in [the certificate](five-certificates.json). The row supplies an integer $7\le n\le12$ and an explicit colouring of $K_{n-1}$ avoiding $G$ in both colours. Thus $R(G)\ge n$. Start with a monochromatic $G$ in $K_{R(G)}$. Restrict to $n$ vertices containing this copy, labelled so its edges match the row. The first $v(G)$ labels are the target vertices. Put all five edges of this copy aside for the last link of the chain.

The row specifies a four-edge subgraph $F$ obtained by deleting one edge from $G$, and a set $S$ of at most nine of the $n$ vertices. The checker verifies that the complete graph on $S$, after removal of the reserved edges lying in $S$, contains a monochromatic copy of $F$ in every two-colouring. It enumerates every placement of $F$ in this remaining graph and attempts to give each placement both colours. When all but one edge in a placement have the same colour, the final edge must have the other colour. The search branches on both choices whenever an edge is not forced. Every branch closes. This establishes a four-edge link disjoint from the five-edge target.

The lower-bound colourings in the file are two red cliques partitioning the host vertices, a single red clique with every other edge blue, or the $3\times3$ rook graph with pairs from the same row or column coloured red. The checker tests these witnesses by trying all injections respecting a given colour. The graph6 labels use [McKay's encoding](https://users.cecs.anu.edu.au/~bdm/data/formats.html). Coverage is established inside the checker: start with a single edge and add successive edges with zero, one or two new endpoints. Canonicalization by all edge orders and orientations, renaming vertices in order of appearance, identifies the 26 distinct results. [Checker](five.mjs) · [Independent catalogue count](https://users.cecs.anu.edu.au/~bdm/data/graphs.html)

## The three remaining links

Write $P_k$ for a path on $k$ vertices. Each certificate with $n\ge8$ verifies that $F$ contains at least one of $P_4$, $K_{1,3}$ or $P_3\sqcup K_2$. Fix one such three-edge graph $T$. Any graph on $n\ge6$ vertices with more than $n$ edges contains $T$:

- In a graph with no $K_{1,3}$ all degrees are at most two.
- In a graph with no $P_4$, every nontrivial component is a star or a triangle. To see this, a cycle of length at least four contains a $P_4$, and an edge joining a triangle to the rest of its component also produces a $P_4$. A tree component with no $P_4$ has diameter at most two. Each component therefore has at most as many edges as vertices.
- Suppose the graph has a $P_4$ and avoids $P_3\sqcup K_2$. An edge with both ends outside the path would give the forbidden graph. An edge from an outside vertex to either end of the path is disjoint from the $P_3$ on the other three vertices. For an edge to an internal path vertex, take the $P_3$ from the outside vertex through that internal vertex to its nearer path end, and use the opposite path edge. Thus all edges are internal to the four path vertices, giving at most six.

After setting aside $G$ and $F$, the remaining graph has $\binom n2-9>2n$ edges for $n\ge8$. Some colour has more than $n$ edges and therefore supplies $T$.

For the two rows with $n=7$, the four-edge graph $F$ is the five-vertex tree with degrees $3,2,1,1,1$. It contains **all three** choices of $T$. There are 12 remaining edges, so one colour has at least six. Since a matching on seven vertices has size at most three, this colour contains a $P_3$. At most three edges have both ends on that $P_3$, so some other edge reaches outside it. If disjoint, it gives $P_3\sqcup K_2$. If attached at the middle, it gives a claw. If attached at an end, it gives a $P_4$.

Each choice of $T$ contains a $P_3$. After the three-edge link is set aside, there are $\binom n2-12>2\lfloor n/2\rfloor$ remaining edges for every $n\ge7$. One colour has more edges than a matching can contain, so it supplies a $P_3$ disjoint from the later links. Any remaining edge supplies the first link. The five links have the required sizes, inclusions, monochromaticity and pairwise disjointness.

Run the checker with Node.js 20 or later. It uses the two local files and has no package dependencies.

~~~sh
node five.mjs
~~~
