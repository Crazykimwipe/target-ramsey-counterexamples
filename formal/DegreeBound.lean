import Std

namespace TargetRamseyDegree

abbrev Edge := Nat × Nat

/-- All undirected edges of the blue clique, numbered locally 0,...,b-1. -/
def clique : Nat → List Edge
  | 0 => []
  | b+1 => clique b ++ (List.range b).map (fun x => (x,b))

private theorem sum_snoc (l : List Nat) (a : Nat) : (l ++ [a]).sum = l.sum + a := by
  induction l with
  | nil => simp
  | cons x xs ih => simp [ih, Nat.add_assoc]

private theorem clique_len (b : Nat) : (clique b).length = (List.range b).sum := by
  induction b with
  | zero => decide
  | succ b ih => simp [clique, List.range_succ, ih, sum_snoc]

private theorem erase_weight {α : Type} [DecidableEq α] (w : α → Nat)
    {a : α} {s : List α} (h : a ∈ s) :
    w a + ((s.erase a).map w).sum = (s.map w).sum := by
  induction s with
  | nil => simp at h
  | cons x xs ih =>
    by_cases e : x = a
    · subst x; simp
    · have neq : a ≠ x := Ne.symm e
      have hx : a ∈ xs := (List.mem_cons.mp h).resolve_left neq
      rw [List.erase_cons_tail (by simpa using e)]
      simp only [List.map_cons, List.sum_cons]
      have he := ih hx
      omega

private theorem weight_bound {α : Type} [DecidableEq α] (w : α → Nat)
    {a b : List α} (hd : a.Nodup) (hs : a ⊆ b) :
    (a.map w).sum ≤ (b.map w).sum := by
  induction a generalizing b with
  | nil => simp
  | cons x xs ih =>
    obtain ⟨hn,ht⟩ := List.nodup_cons.mp hd
    have hx : x ∈ b := hs (by simp)
    have sub : xs ⊆ b.erase x := by
      intro y hy
      have ne : y ≠ x := by intro e; exact hn (e ▸ hy)
      exact (List.mem_erase_of_ne ne).mpr
        (hs (List.mem_cons_of_mem _ hy))
    have bound := ih ht sub
    have eq := erase_weight w hx
    simp only [List.map_cons, List.sum_cons]
    omega

private theorem unit_sum {α : Type} (s : List α) :
    (s.map (fun _ => 1 : α → Nat)).sum = s.length := by
  induction s with
  | nil => rfl
  | cons a s ih => simp [ih, Nat.add_comm]

private theorem twice_range (n : Nat) :
    (2 : Int) * ((List.range n).sum : Int) = (n : Int) * ((n : Int)-1) := by
  induction n with
  | zero => decide
  | succ n ih =>
    simp only [List.range_succ, sum_snoc, Int.natCast_add,
      Int.natCast_succ, Int.mul_add, ih, Int.add_sub_cancel, Int.add_mul, Int.one_mul]
    simp only [Int.mul_sub, Int.mul_one]
    omega

private theorem bucket_bound {α : Type} (D : Nat) {buckets : List (List α)}
    (h : ∀ bucket ∈ buckets, bucket.length ≤ D) :
    buckets.flatten.length ≤ buckets.length*D := by
  induction buckets with
  | nil => simp
  | cons bucket tail ih =>
    have h1 := h bucket (by simp)
    have h2 := ih (fun z hz => h z (by simp [hz]))
    simp only [List.flatten_cons, List.length_append, List.length_cons, Nat.succ_mul]
    omega

/-- In each red link assign an edge to one distinguished endpoint (choose
either when both are distinguished). The buckets contain the assigned edges
and are disjoint within that assignment. Each bucket has size at most D.
Blue edges are pairs of local vertex labels of the complementary clique. -/
structure Packing (m D r b : Nat) where
  red : List (List (List Edge))
  blue : List Edge
  slots : ∀ l ∈ red, l.length = r
  degree : ∀ l ∈ red, ∀ bucket ∈ l, bucket.length ≤ D
  distinctSizes : (red.map (fun l => l.flatten.length)).Nodup
  blueDistinct : blue.Nodup
  blueInside : blue ⊆ clique b
  uses : (red.map (fun l => l.flatten.length)).sum + blue.length =
    (List.range (m+1)).sum

theorem capacity {m D r b : Nat} (p : Packing m D r b) :
    (m : Int)*(m+1) ≤ (b : Int)*(b-1) + ((D*r : Nat) : Int)*(((D*r : Nat) : Int)+1) := by
  let redSizes := p.red.map (fun l => l.flatten.length)
  have sub : redSizes ⊆ List.range (D*r+1) := by
    intro i hi
    obtain ⟨l,hl,rfl⟩ := List.mem_map.mp hi
    have ub := bucket_bound D (p.degree l hl)
    rw [p.slots l hl, Nat.mul_comm] at ub
    exact List.mem_range.mpr (by omega)
  have redBound := weight_bound id p.distinctSizes sub
  simp only [List.map_id] at redBound
  have blueBound := weight_bound (fun _ : Edge => 1) p.blueDistinct p.blueInside
  simp only [unit_sum, clique_len] at blueBound
  have total := p.uses
  have allBound : (List.range (m+1)).sum ≤ (List.range (D*r+1)).sum + (List.range b).sum := by
    omega
  have castBound := Int.ofNat_le.mpr allBound
  have mshape := twice_range (m+1)
  have rshape := twice_range (D*r+1)
  have bshape := twice_range b
  simp only [Int.natCast_succ, Int.add_sub_cancel, Int.natCast_add]
    at castBound mshape rshape
  rw [Int.mul_comm ((m : Int)+1) _] at mshape
  rw [Int.mul_comm (((D*r : Nat) : Int)+1) _] at rshape
  omega

theorem identity (D r s : Int) :
    let q := D*D+1
    let n := q*r+s
    D*D*n*n - q*((n-r)*(n-r-1)+(D*r)*(D*r+1)) =
      q*D*(D-1)*r+s*(q-s) := by
  dsimp
  simp only [Int.sub_eq_add_neg, Int.add_mul, Int.mul_add, Int.neg_mul,
    Int.mul_neg, Int.neg_add, Int.neg_neg, Int.one_mul, Int.mul_one,
    Int.mul_comm, Int.mul_left_comm, Int.mul_assoc]
  omega

theorem degree_lower_bound {n m D : Nat} (hD : 1 ≤ D)
    (universal : ∀ r, r ≤ n → Nonempty (Packing m D r (n-r))) :
    ((D : Int)*D+1) * ((m : Int)*(m+1)) ≤ (D : Int)*D*n*n := by
  let q := D*D+1
  let r := n/q
  let s := n%q
  have hq : 0 < q := by dsimp [q]; omega
  have hdecomp : q*r+s = n := Nat.div_add_mod _ _
  have hs : s < q := Nat.mod_lt _ hq
  have hr : r ≤ n := Nat.div_le_self _ _
  obtain ⟨p⟩ := universal r hr
  have cap := capacity p
  rw [Int.ofNat_sub hr, Int.natCast_mul] at cap
  have castq : (q : Int) = (D : Int)*D+1 := by simp [q]
  have dec : (q : Int)*r+s = (n : Int) := by
    have h := congrArg Int.ofNat hdecomp
    simpa only [Int.ofNat_add, Int.ofNat_mul] using h
  have alg := identity (D : Int) (r : Int) (s : Int)
  dsimp only at alg
  rw [←castq, dec] at alg
  have hprod : 0 ≤ (q : Int)*D*((D : Int)-1)*r :=
    Int.mul_nonneg (Int.mul_nonneg
      (Int.mul_nonneg (Int.ofNat_nonneg q) (Int.ofNat_nonneg D)) (by omega))
      (Int.ofNat_nonneg r)
  have hrest : 0 ≤ (s : Int)*((q : Int)-s) := Int.mul_nonneg (Int.ofNat_nonneg s) (by omega)
  have hc := Int.mul_le_mul_of_nonneg_left cap (Int.ofNat_nonneg q)
  rw [←castq]
  omega

theorem grid13_obstruction : ¬ Nonempty (Packing 12 4 1 12) := by
  rintro ⟨packing⟩
  have h := capacity packing
  omega

#print axioms degree_lower_bound
#print axioms grid13_obstruction

end TargetRamseyDegree
