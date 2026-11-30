import Std

namespace BowtieHost

abbrev Edge := Nat × Nat

def edge (a b : Nat) : Edge := (min a b, max a b)

structure Placement where
  hub : Nat
  triA : Nat
  triB : Nat
  tailA : Nat
  tailB : Nat

def Placement.vertices (p : Placement) : List Nat :=
  [p.hub, p.triA, p.triB, p.tailA, p.tailB]

def Placement.edges (p : Placement) : List Edge :=
  [edge p.hub p.triA, edge p.hub p.triB, edge p.triA p.triB,
   edge p.hub p.tailA, edge p.tailA p.tailB]

/-- A valid placement in the simple graph on 0,...,8 with 01 and 23 missing. -/
def Legal (p : Placement) : Prop :=
  p.vertices.Nodup ∧ (∀ v ∈ p.vertices, v < 9) ∧
  (0, 1) ∉ p.edges ∧ (2, 3) ∉ p.edges

instance (p : Placement) : Decidable (Legal p) := by
  unfold Legal
  infer_instance

inductive Tree where
  | leaf (p : Placement) (colour : Bool)
  | branch (query : Edge) (red blue : Tree)

/-- A leaf records the placement and the branch colour of each of its five edges. -/
def check : Tree → List Edge → List Edge → Bool
  | .leaf p c, r, b => decide (Legal p ∧ ∀ e ∈ p.edges, e ∈ (if c then r else b))
  | .branch e tr tb, r, b => check tr (e :: r) b && check tb r (e :: b)

def Agrees (colour : Edge → Bool) (r b : List Edge) : Prop :=
  (∀ e ∈ r, colour e = true) ∧ (∀ e ∈ b, colour e = false)

theorem sound (tree : Tree) (colour : Edge → Bool) :
    ∀ r b, check tree r b = true → Agrees colour r b →
    ∃ p : Placement, Legal p ∧ ∃ c : Bool, ∀ e ∈ p.edges, colour e = c := by
  induction tree with
  | leaf p c =>
    intro r b valid agree
    have h : Legal p ∧ ∀ e ∈ p.edges, e ∈ (if c then r else b) := of_decide_eq_true valid
    refine ⟨p, h.1, c, ?_⟩
    intro e he
    have hm := h.2 e he
    cases c with
    | false => exact agree.2 e hm
    | true => exact agree.1 e hm
  | branch e _ _ ihr ihb =>
    intro r b valid agree
    have h := Bool.and_eq_true_iff.mp valid
    cases hc : colour e with
    | false =>
      apply ihb r (e :: b) h.2
      refine ⟨agree.1, ?_⟩
      intro f hf
      rcases List.mem_cons.mp hf with hfe | hb
      · simpa [hfe] using hc
      · exact agree.2 f hb
    | true =>
      apply ihr (e :: r) b h.1
      refine ⟨?_, agree.2⟩
      intro f hf
      rcases List.mem_cons.mp hf with hfe | hr
      · simpa [hfe] using hc
      · exact agree.1 f hr

end BowtieHost
