---
title: "Definitions in quantum_circuits.lean"
---

[← axiom index](/AXIOMS)

## `quantum_circuits.lean` — 33 definition(s), 16 theorem(s)

```lean
abbrev Zw := Int × Int × Int × Int
def zadd (x y : Zw) : Zw := (x.1 + y.1, x.2.1 + y.2.1, x.2.2.1 + y.2.2.1, x.2.2.2 + y.2.2.2)
def zneg (x : Zw) : Zw := (-x.1, -x.2.1, -x.2.2.1, -x.2.2.2)
def zmul (x y : Zw) : Zw :=
def zconj (x : Zw) : Zw := (x.1, -x.2.2.2, -x.2.2.1, -x.2.1)
def norm (x : Zw) : Zw := zmul x (zconj x)
def wpow (k : Nat) : Zw :=
def P : Zw := (1, 0, 1, 0)   -- 1 + i
def M : Zw := (1, 0, -1, 0)  -- 1 − i
def root2 (n : Int) : Zw := (0, n, 0, -n)
abbrev State := Zw × Zw × Zw × Zw
def step (s : State) : Gate → State
def run (gs : List Gate) : State := gs.foldl step ((1, 0, 0, 0), (0, 0, 0, 0), (0, 0, 0, 0), (0, 0, 0, 0))
def bell : List Gate := [.rz 0 2, .sx 0, .rz 0 2, .rz 1 2, .sx 1, .rz 1 2, .cz, .rz 1 2, .sx 1, .rz 1 2]
def chsh (ka kb : Nat) : List Gate := bell ++ [.rz 0 4, .sx 0, .rz 0 ka, .sx 0, .rz 1 4, .sx 1, .rz 1 kb, .sx 1]
def corr (gs : List Gate) : Zw := let s := run gs; zadd (zadd (norm s.1) (norm s.2.2.2)) (zneg (zadd (norm s.2.1) (norm s.2.2.1)))
def total (gs : List Gate) : Zw := let s := run gs; zadd (zadd (norm s.1) (norm s.2.1)) (zadd (norm s.2.2.1) (norm s.2.2.2))
def scaleZw (c : Int) (x : Zw) : Zw := (c * x.1, c * x.2.1, c * x.2.2.1, c * x.2.2.2)
def scaleState (c : Int) (s : State) : State := (scaleZw c s.1, scaleZw c s.2.1, scaleZw c s.2.2.1, scaleZw c s.2.2.2)
def init00 : State := ((1, 0, 0, 0), (0, 0, 0, 0), (0, 0, 0, 0), (0, 0, 0, 0))
def basisStates : List State :=
def stepDagger (s : State) : Gate → State
def runDagger (gs : List Gate) (s : State) : State := gs.reverse.foldl stepDagger s
def veDir (ref next : Nat) : Nat := (next + 14 - ref) % 14
def units15 : List Nat := [1, 2, 4, 7, 8, 11, 13, 14]
def shorMul (a x : Nat) : Nat := (a * x) % 15
def shorPow7 (k : Nat) : Nat := (7 ^ k) % 15
abbrev Vec4 := Int × Int × Int × Int
def groverOracle (t : Nat) (v : Vec4) : Vec4 :=
def groverDiff2 (v : Vec4) : Vec4 :=
def qftRow (mult : Nat) (k : Nat) (s : State) : Zw :=
def qft4 (s : State) : State := (qftRow 2 0 s, qftRow 2 1 s, qftRow 2 2 s, qftRow 2 3 s)
def iqft4 (s : State) : State := (qftRow 6 0 s, qftRow 6 1 s, qftRow 6 2 s, qftRow 6 3 s)
```
