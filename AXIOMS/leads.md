---
title: "Definitions in leads.lean"
---

[← axiom index](/AXIOMS)

## `leads.lean` — 6 definition(s), 6 theorem(s)

```lean
def pushAllowed (closable _depositor : Nat) : Bool := closable == 0
def octaveGap (n : Nat) : Nat := (8 - n % 8) % 8
def totalLeads (closable depositor unbuilt : Nat) : Nat := closable + depositor + unbuilt
def isUnit15 (d : Nat) : Bool := (List.range 15).any (fun e => (d * e) % 15 == 1)
def span15 : List Nat := (List.range 4).map (fun k => (2 ^ k) % 15)
def refl15 (d : Nat) : Nat := (15 - d) % 15
```
