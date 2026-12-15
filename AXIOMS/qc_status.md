---
title: "Definitions in qc_status.lean"
---

[← axiom index](/AXIOMS)

## `qc_status.lean` — 10 definition(s), 12 theorem(s)

```lean
def isWorld (g : Bool × Bool) : Bool := g.1
def isClosed (g : Bool × Bool) : Bool := g.2
def softwareClosed (gs : List (Bool × Bool)) : Bool :=
def worldClosed (gs : List (Bool × Bool)) : Bool :=
def allClosed (gs : List (Bool × Bool)) : Bool :=
def statusOf (disproven done : Bool) : Status :=
def toBool : Status → Bool
def kindIsComputed : Kind → Bool | .computed => true | _ => false
def kindIsMeasured : Kind → Bool | .measured => true | _ => false
def kindIsAccredited : Kind → Bool | .accredited => true | _ => false
```
