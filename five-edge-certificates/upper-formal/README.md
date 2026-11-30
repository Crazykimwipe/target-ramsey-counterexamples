# A kernel-checked Ramsey lemma on nine vertices

Every two-colouring of the edges of $K_9$ minus two disjoint edges contains a monochromatic triangle with a path of length two attached to one vertex. This is the finite step in the upper bound for the bowtie's target Ramsey number. [Upper-bound proof](../bowtie-upper.md)

The strong form in Lean quantifies over every function from unordered edge labels (stored as pairs of naturals with smaller endpoint first) to booleans. It returns five distinct vertices in the range 0 through 8 and verifies that all five template edges have the same colour. None can be either of the deleted edges 01 and 23. Entries of the colour function on other pairs are irrelevant. [Statement and certificate](HostCertificate.lean) · [Template and soundness proof](HostProof.lean)

With Lean 4.19.0 and Node.js 20 or later, run these commands from this directory in a POSIX shell. The generator needs no packages.

~~~sh
node generate.mjs
lean -o HostProof.olean HostProof.lean
LEAN_PATH=. lean -DwarningAsError=true HostCertificate.lean
~~~

The JavaScript generator visits the 5,540 distinct copies in the incomplete host and emits a decision tree. A leaf gives a particular five-vertex placement and its colour. A branch asks for the colour of one edge and considers both choices. The Lean theorem on trees proves that successful leaf and branch checks imply the existence of the requested placement for an arbitrary colouring. The concrete tree has 3,937 branches and 3,938 leaves; the certificate theorem uses ordinary kernel reduction.
