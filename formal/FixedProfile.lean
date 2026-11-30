import Std

/-!
A fixed two-edge shape prevents a packing on the counting bound.
No mathlib or native decision procedure is used.
-/
namespace TargetRamsey

abbrev Edge := Nat × Nat

/-- Only the orientation (smaller endpoint, larger endpoint) occurs. -/
def host : Nat → List Edge
  | 0 => []
  | n+1 => host n ++ (List.range n).map (fun i => (i,n))

theorem mem_host {i j n : Nat} (hij : i < j) (hjn : j < n) : (i,j) ∈ host n := by
  induction n with
  | zero => omega
  | succ n ih =>
    by_cases h : j = n
    · subst j
      simp [host, List.mem_map, hij, List.mem_range]
    · exact List.mem_append_left _ (ih (by omega))

def largeSizes : Nat → List Nat
  | 0 => []
  | k+1 => (k+3) :: largeSizes k

private theorem big_size {x k : Nat} (hx : x ∈ largeSizes k) : 3 ≤ x := by
  induction k with
  | zero => simp [largeSizes] at hx
  | succ k ih =>
    rcases List.mem_cons.mp hx with h | h
    · omega
    · exact ih h

private theorem host_size (k : Nat) : (host (k+3)).length = (largeSizes k).sum + 3 := by
  induction k with
  | zero => decide
  | succ k ih =>
    change ((host (k+3)) ++ _).length = ((k+3) :: largeSizes k).sum + 3
    simp [ih, Nat.add_assoc, Nat.add_left_comm, Nat.add_comm]

theorem length_bound {α : Type} [DecidableEq α] {a b : List α}
    (ha : a.Nodup) (hs : a ⊆ b) : a.length ≤ b.length := by
  induction a generalizing b with
  | nil => simp
  | cons x xs ih =>
    obtain ⟨hn,hd⟩ := List.nodup_cons.mp ha
    have hx : x ∈ b := hs (by simp)
    have sub : xs ⊆ b.erase x := by
      intro y hy
      have hne : y ≠ x := by intro he; exact hn (he ▸ hy)
      exact (List.mem_erase_of_ne hne).mpr (hs (List.mem_cons_of_mem _ hy))
    have hl := ih hd sub
    have hb : b.length ≠ 0 := by
      intro h; have hnil := List.eq_nil_of_length_eq_zero h; simp [hnil] at hx
    rw [List.length_erase_of_mem hx] at hl
    simp only [List.length_cons]; omega

/-- Links of sizes 1 and 2 are recorded separately. Big links are stored in
descending size order. For k big links there are m=k+2 links on m+1 vertices.
No nesting hypothesis is needed for the obstruction. -/
structure Packing (k : Nat) where
  one : Edge
  left : Edge
  right : Edge
  big : List (List Edge)
  sizes : big.map List.length = largeSizes k
  disjoint : (one :: left :: right :: big.flatten).Nodup
  inside : (one :: left :: right :: big.flatten) ⊆ host (k+3)

theorem Packing.covers {k} (p : Packing k) :
    host (k+3) ⊆ p.one :: p.left :: p.right :: p.big.flatten := by
  intro e he
  apply Classical.byContradiction
  intro missing
  have distinct := List.nodup_cons.mpr (And.intro missing p.disjoint)
  have sub : e :: p.one :: p.left :: p.right :: p.big.flatten ⊆ host (k+3) := by
    intro f hf
    rcases List.mem_cons.mp hf with rfl | hf
    · exact he
    · exact p.inside hf
  have h := length_bound distinct sub
  simp [host_size, p.sizes] at h
  omega

/-- Monochromatic links; the single edge imposes no restriction. -/
def Monochromatic {k} (p : Packing k) (red : Edge → Prop) : Prop :=
  (red p.left ↔ red p.right) ∧
    ∀ l ∈ p.big, ∀ e ∈ l, ∀ f ∈ l, red e ↔ red f

def Touch (a b : Edge) : Prop :=
  a.1 = b.1 ∨ a.1 = b.2 ∨ a.2 = b.1 ∨ a.2 = b.2

/-- Packing in the colouring with precisely a and b red forces precisely those
two edges to be the two-link. -/
theorem two_link_forced {k} (p : Packing k) {a b : Edge} (hab : a ≠ b)
    (ha : a ∈ host (k+3)) (hb : b ∈ host (k+3))
    (mono : Monochromatic p (fun e => e = a ∨ e = b)) :
    (p.left = a ∧ p.right = b) ∨ (p.left = b ∧ p.right = a) := by
  have flat := (List.nodup_cons.mp (List.nodup_cons.mp (List.nodup_cons.mp p.disjoint).2).2).2
  have noBig : ∀ x ∈ p.big.flatten, ¬(x = a ∨ x = b) := by
    intro x hx hr
    obtain ⟨l,hl,hxl⟩ := List.mem_flatten.mp hx
    have hd : l.Nodup := (List.pairwise_flatten.mp flat).1 _ hl
    have sub : l ⊆ [a,b] := by
      intro y hy
      have := (mono.2 l hl x hxl y hy).mp hr
      simpa using this
    have small := length_bound hd sub
    have large : 3 ≤ l.length := by
      apply big_size (k := k)
      rw [← p.sizes]
      exact List.mem_map_of_mem hl
    simp at small
    omega
  have tiny : ∀ x, (x = a ∨ x = b) → x ∈ host (k+3) →
      x = p.one ∨ x = p.left ∨ x = p.right := by
    intro x hr hx
    have hcov := p.covers hx
    simp only [List.mem_cons] at hcov
    rcases hcov with h | h | h | h
    · exact Or.inl h
    · exact Or.inr (Or.inl h)
    · exact Or.inr (Or.inr h)
    · exact False.elim (noBig x h hr)
  have resa := tiny a (Or.inl rfl) ha
  have resb := tiny b (Or.inr rfl) hb
  have hne : p.left ≠ p.right := by
    intro h
    exact (List.nodup_cons.mp (List.nodup_cons.mp p.disjoint).2).1 (by simp [h])
  have leftRed : p.left = a ∨ p.left = b := by
    apply Classical.byContradiction
    intro hn
    have hn' := mt mono.1.mpr hn
    have eqOne : ∀ x, (x = a ∨ x = b) →
        (x = p.one ∨ x = p.left ∨ x = p.right) → x = p.one := by
      intro x hx h
      rcases h with h | rfl | rfl
      · exact h
      · exact False.elim (hn hx)
      · exact False.elim (hn' hx)
    exact hab ((eqOne a (Or.inl rfl) resa).trans (eqOne b (Or.inr rfl) resb).symm)
  have rightRed := mono.1.mp leftRed
  rcases leftRed with hl | hl <;> rcases rightRed with hr | hr
  · exact False.elim (hne (hl.trans hr.symm))
  · exact Or.inl ⟨hl,hr⟩
  · exact Or.inr ⟨hl,hr⟩
  · exact False.elim (hne (hl.trans hr.symm))

/-- A fixed two-link adjacency cannot work in every colouring of K_(k+4),
where the number of links is m=k+3. -/
theorem fixed_profile_obstruction (k : Nat) (shape : Prop) :
    ¬ (∀ red : Edge → Prop, ∃ p : Packing (k+1),
      Monochromatic p red ∧ (Touch p.left p.right ↔ shape)) := by
  intro all
  obtain ⟨u,mu,hu⟩ := all (fun e => e = (0,1) ∨ e = (0,2))
  obtain ⟨v,mv,hv⟩ := all (fun e => e = (0,1) ∨ e = (2,3))
  obtain h | h := two_link_forced u (a := (0,1)) (b := (0,2)) (by decide)
    (mem_host (by decide) (by omega)) (mem_host (by decide) (by omega)) mu <;>
    have yes : shape := hu.mp (by simp [Touch,h.1,h.2]) <;>
    obtain t | t := two_link_forced v (a := (0,1)) (b := (2,3)) (by decide)
      (mem_host (by decide) (by omega)) (mem_host (by decide) (by omega)) mv <;>
    have no := hv.mpr yes <;> simp [Touch,t.1,t.2] at no

/-- An endpoint map may reverse the stored orientation of either undirected edge. -/
def image (f : Nat → Nat) (a : Edge) (flip : Bool) : Edge :=
  if flip then (f a.2, f a.1) else (f a.1, f a.2)

def CopyOf (a b x y : Edge) : Prop :=
  ∃ f : Nat → Nat, (∀ u v, f u = f v → u = v) ∧ ∃ i j : Bool,
    (image f a i = x ∧ image f b j = y) ∨
    (image f a i = y ∧ image f b j = x)

private theorem touch_swap (a b : Edge) : Touch a b ↔ Touch b a := by
  simp [Touch, eq_comm, or_assoc, or_left_comm, or_comm]

theorem CopyOf.incidence {a b x y : Edge} (hc : CopyOf a b x y) :
    Touch x y ↔ Touch a b := by
  obtain ⟨f,hinj,i,j,h⟩ := hc
  have same : ∀ u v, f u = f v ↔ u = v :=
    fun u v => ⟨hinj u v, congrArg f⟩
  have images : Touch (image f a i) (image f b j) ↔ Touch a b := by
    cases i <;> cases j <;> simp [Touch,image,same,or_assoc,or_left_comm,or_comm]
  rcases h with ⟨rfl,rfl⟩ | ⟨rfl,rfl⟩
  · exact images
  · exact (touch_swap _ _).trans images

/-- Fixed-profile obstruction, expressed using actual copies of the two-edge
link, with arbitrary injective relabelling and edge order. -/
theorem no_universal_fixed_two_link (k : Nat) (a b : Edge) :
    ¬ (∀ red : Edge → Prop, ∃ p : Packing (k+1),
      Monochromatic p red ∧ CopyOf a b p.left p.right) := by
  intro universal
  apply fixed_profile_obstruction k (Touch a b)
  intro red
  obtain ⟨p,hm,hc⟩ := universal red
  exact ⟨p,hm,hc.incidence⟩

#print axioms no_universal_fixed_two_link
end TargetRamsey
