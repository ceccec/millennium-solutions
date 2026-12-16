---
title: "Definitions in asymmetric.lean"
---

[← axiom index](/AXIOMS)

## `asymmetric.lean` — 18 definition(s), 27 theorem(s)

```lean
def uuidBytes : Nat := 16
def publicKeyBytes : Nat := 32
def signatureBytes : Nat := 64
def checkBits : Nat := 32
def payloadBits : Nat := 42 + 48
def bitsOf (n : Nat) : Nat := 8 * n
def containersOf (n : Nat) : Nat := (n + uuidBytes - 1) / uuidBytes
def widths : List Nat := List.range (8 * uuidBytes + 1)
def checkOf (_secret payload : Nat) : Nat := payload % 4
def tagOf (secret payload : Nat) : Nat := (secret * 7 + payload * 3) % 16
def p : Nat := 2 ^ 255 - 19
def L : Nat := 2 ^ 252 + 27742317777372353535851937790883648493
def isoFloor : Nat := 128
def mlKemSizes : List (Nat × Nat × Nat × Nat × Nat) := [(512, 1, 800, 768, 32), (768, 3, 1184, 1088, 32), (1024, 5, 1568, 1568, 32)]
def mlDsaSizes : List (Nat × Nat × Nat × Nat) := [(44, 2, 1312, 2420), (65, 3, 1952, 3309), (87, 5, 2592, 4627)]
def slhDsaSizes : List (Nat × Nat × Nat × Nat) := [(128, 1, 32, 7856), (192, 3, 48, 16224), (256, 5, 64, 29792)]
def lmsSizes : List (Nat × Nat × Nat × Nat) := [(24, 5, 26, 32), (32, 5, 34, 32)]
def settledHere : Nat := 27
```
