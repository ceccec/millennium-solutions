---
title: "Definitions in transition.lean"
---

[← axiom index](/AXIOMS)

## `transition.lean` — 36 definition(s), 8 theorem(s)

```lean
abbrev Zw := Int × Int × Int × Int
def zadd (x y : Zw) : Zw := (x.1 + y.1, x.2.1 + y.2.1, x.2.2.1 + y.2.2.1, x.2.2.2 + y.2.2.2)
def zneg (x : Zw) : Zw := (-x.1, -x.2.1, -x.2.2.1, -x.2.2.2)
def zsub (x y : Zw) : Zw := zadd x (zneg y)
def zmul (x y : Zw) : Zw :=
def zconj (x : Zw) : Zw := (x.1, -x.2.2.2, -x.2.2.1, -x.2.1)
def z0 : Zw := (0, 0, 0, 0)
def z1 : Zw := (1, 0, 0, 0)
def zi : Zw := (0, 0, 1, 0)
def w1 : Zw := (0, 1, 0, 0)
abbrev M2 := Zw × Zw × Zw × Zw
abbrev Vec2 := Zw × Zw
def mul2 (p q : M2) : M2 :=
def adj2 (p : M2) : M2 := (zconj p.1, zconj p.2.2.1, zconj p.2.1, zconj p.2.2.2)
def apply2 (m : M2) (v : Vec2) : Vec2 :=
def scaleVec (s : Zw) (v : Vec2) : Vec2 := (zmul s v.1, zmul s v.2)
def direction (prev next : Vec2) : Vec2 := (zsub next.1 prev.1, zsub next.2 prev.2)
def I2 : M2 := (z1, z0, z0, z1)
def X2 : M2 := (z0, z1, z1, z0)
def Y2 : M2 := (z0, zneg zi, zi, z0)
def Z2 : M2 := (z1, z0, z0, zneg z1)
def S2 : M2 := (z1, z0, z0, zi)
def T2 : M2 := (z1, z0, z0, w1)
def H2 : M2 := (z1, z1, z1, zneg z1)
def P0 : M2 := (z1, z0, z0, z0)
def exactGates : List M2 := [I2, X2, Y2, Z2, S2, T2]
def allUnitaries : List M2 := [I2, X2, Y2, Z2, S2, T2, H2]
def chainGates : List M2 := [I2, X2, Z2, S2, T2]
def ket0 : Vec2 := (z1, z0)
def ket1 : Vec2 := (z0, z1)
def ketPlus : Vec2 := (z1, z1)
def ketMinus : Vec2 := (z1, zneg z1)
def probeStates : List Vec2 := [ket0, ket1, ketPlus, ketMinus]
def nextStep (u : Nat) : Nat := (2 * u) % 9
def prevStep (u : Nat) : Nat := (5 * u) % 9
def z9Units : List Nat := [1, 2, 4, 8, 7, 5]
```
