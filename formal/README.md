# Two Ramsey obstructions in Lean

From this directory, with Elan installed, run

```sh
lake build
```

The project pins Lean 4.19.0 and uses its standard library. Both theorems print their kernel axioms: `propext`, `Classical.choice`, and `Quot.sound`. [Elan](https://github.com/leanprover/elan)

**The bowtie on nine vertices.** Colour cross edges of a 5+4 partition red and internal edges blue. The bowtie consists of triangles 012 and 034. The theorem quantifies over every placement of its five distinct vertices, every placement of a second copy with one of its six edges deleted, and either colour for each link. It proves that two such monochromatic copies must share an edge. This excludes the last two links of any target chain ending in the bowtie. Lean checks the side assignments of the five vertices by finite reduction, proves that a monochromatic copy lies on the side of order five, and derives the contradiction from the ten available edges. [Bowtie.lean](Bowtie.lean)

**Every fixed profile with at least three links.** The theorem enumerates the edges of the complete graph on `m+1` vertices, represents each link by a list of distinct edges, and derives complete coverage from the link sizes and pairwise disjointness. With exactly two red edges, the two-edge link must consist of that very pair. A prescribed pair cannot have both the adjacent and disjoint types, since an injective vertex relabelling preserves incidence. The formal obstruction applies even to packings without the nesting condition. In particular it gives the lower bound `m+2` for prescribed ascending profiles. [FixedProfile.lean](FixedProfile.lean)

This directory verifies the two lower-bound obstructions. A separate Lean certificate verifies the finite placement lemma in the bowtie upper bound. The extremal path argument and global minimality are supplied by the written proofs and the independent graph checkers. [Upper-bound Lean certificate](../five-edge-certificates/upper-formal/) · [Full proof](../README.md)
