import FixedProfile

namespace TargetRamsey.Bowtie

abbrev V := Fin 5
abbrev W := Fin 9

/-- The six edges of two triangles with one common vertex. -/
def ends : Fin 6 → V × V
  | 0 => (0,1)
  | 1 => (0,2)
  | 2 => (1,2)
  | 3 => (0,3)
  | 4 => (0,4)
  | _ => (3,4)

/-- Deletion index 6 means leave every edge in place. -/
def keep (d : Fin 7) : List (Fin 6) :=
  (List.finRange 6).filter (fun i => i.val != d.val)

def smallSide (w : W) : Bool := decide (w.val ≥ 5)

def sidePattern (a b c d e : Bool) : V → Bool
  | 0 => a
  | 1 => b
  | 2 => c
  | 3 => d
  | _ => e

/-- Equal sides are blue, different sides red. -/
def MonoSides (s : V → Bool) (d : Fin 7) (blue : Bool) : Prop :=
  ∀ i : Fin 6, i.val ≠ d.val → (s (ends i).1 == s (ends i).2) = blue

instance (s : V → Bool) (d : Fin 7) (blue : Bool) :
    Decidable (MonoSides s d blue) :=
  inferInstanceAs (Decidable (∀ i : Fin 6, i.val ≠ d.val → _))

/-- All 32 possible assignments of five vertices to the two sides, with all
possible omissions. This check also covers the unmodified bowtie. -/
private theorem side_check :
    ∀ a b c d e : Bool, ∀ skip : Fin 7, ∀ blue : Bool,
    MonoSides (sidePattern a b c d e) skip blue →
      b = a ∧ c = a ∧ d = a ∧ e = a := by decide

private theorem all_same (s : V → Bool) {d} {b} (hm : MonoSides s d b) :
    ∀ i, s i = s 0 := by
  have hpat : sidePattern (s 0) (s 1) (s 2) (s 3) (s 4) = s := by
    funext i
    match i with
    | 0 | 1 | 2 | 3 | 4 => rfl
  have h := side_check (s 0) (s 1) (s 2) (s 3) (s 4) d b (hpat ▸ hm)
  intro i
  match i with
  | 0 => rfl
  | 1 => exact h.1
  | 2 => exact h.2.1
  | 3 => exact h.2.2.1
  | 4 => exact h.2.2.2

/-- A monochromatic embedding has five distinct vertices. The side of size
four is too small, so every one of its vertices lies on the side of size five. -/
private theorem in_five {f : V → W} (hd : (List.ofFn f).Nodup) {d b}
    (hm : MonoSides (fun i => smallSide (f i)) d b) : ∀ i, (f i).val < 5 := by
  have uniform := all_same _ hm
  by_cases h : smallSide (f 0) = true
  · have sub : List.ofFn f ⊆ ([5,6,7,8] : List W) := by
      intro v hv
      obtain ⟨i,rfl⟩ := List.mem_ofFn.mp hv
      have hi : smallSide (f i) = true := (uniform i).trans h
      exact (show ∀ x : W, smallSide x = true → x ∈ ([5,6,7,8] : List W) by decide) _ hi
    have count := length_bound hd sub
    simp at count
  · intro i
    have hi := uniform i
    simp [smallSide] at hi h
    omega

def edgeImage (f : V → W) (i : Fin 6) : Edge :=
  let x := (f (ends i).1).val
  let y := (f (ends i).2).val
  (min x y, max x y)

def support (f : V → W) (d : Fin 7) : List Edge := (keep d).map (edgeImage f)

private theorem in_host {f : V → W} (hd : (List.ofFn f).Nodup) {d b}
    (hm : MonoSides (fun i => smallSide (f i)) d b) :
    support f d ⊆ host 5 := by
  have small := in_five hd hm
  have get (x : V) : (List.ofFn f)[x.val]? = some (f x) := by
    match x with
    | 0 | 1 | 2 | 3 | 4 => rfl
  intro e he
  obtain ⟨i,_,rfl⟩ := List.mem_map.mp he
  have sep : (ends i).1.val ≠ (ends i).2.val := by
    exact (show ∀ j : Fin 6, (ends j).1.val ≠ (ends j).2.val by decide) i
  have ne : (f (ends i).1).val ≠ (f (ends i).2).val := by
    intro bad
    have eqv : f (ends i).1 = f (ends i).2 := Fin.ext bad
    apply sep
    exact List.getElem?_inj (xs := List.ofFn f) (by simp) hd
      (by rw [get, get, eqv])
  unfold edgeImage
  apply mem_host
  · omega
  · have h1 := small (ends i).1
    have h2 := small (ends i).2
    omega

/-- In the explicit red K_(5,4) colouring of K9, a monochromatic bowtie and
a monochromatic one-edge deletion cannot have pairwise distinct host edges. -/
theorem no_disjoint_bowtie_and_deletion (f g : V → W) (d : Fin 6)
    (hf : (List.ofFn f).Nodup) (hg : (List.ofFn g).Nodup)
    (bf bg : Bool)
    (mf : MonoSides (fun i => smallSide (f i)) 6 bf)
    (mg : MonoSides (fun i => smallSide (g i)) d.castSucc bg) :
    ¬ (support f 6 ++ support g d.castSucc).Nodup := by
  intro disjoint
  have sub : support f 6 ++ support g d.castSucc ⊆ host 5 := by
    intro x hx
    rcases List.mem_append.mp hx with h | h
    · exact in_host hf mf h
    · exact in_host hg mg h
  have bound := length_bound disjoint sub
  have full : (keep 6).length = 6 := by decide
  have partialSize : ∀ j : Fin 6, (keep j.castSucc).length = 5 := by decide
  have ten : (host 5).length = 10 := by decide
  simp [support, full, partialSize, ten] at bound

#print axioms no_disjoint_bowtie_and_deletion
end TargetRamsey.Bowtie
