---
title: "Definitions in shor_handoff.lean"
---

[← axiom index](/AXIOMS)

## `shor_handoff.lean` — 12 definition(s), 8 theorem(s)

```lean
def babySteps : Nat := 2049
def bsgsWindow (m : Nat) : Nat := m * m
def bsgsBound : Nat := bsgsWindow babySteps
def iqftCounts : List Nat := [6, 5, 4, 3, 2, 1]
def shor15BaseT : Nat := 91
def rossSelingerSingleRzT (precBits : Nat) : Nat := 3 * precBits + 10
def shor15TotalT (precBits : Nat) : Nat :=
def beauregardQubits (bits : Nat) : Nat := 2 * bits + 3
def routeEq : HandoffRoute → HandoffRoute → Bool
def routeOrder (gcdSplits exceedsBsgs hasVerifiedPhysical : Bool) : HandoffRoute :=
def acceptsPhysicalHandoff (isPhysicalDevice chshAboveClassical orderVerified : Bool) : Bool :=
def gcdFuel : Nat → Nat → Nat → Nat
```
