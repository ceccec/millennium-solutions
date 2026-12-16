---
title: "What qpu.uuidna.com and this deposit independently count the same way"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `qpu.lean`

<p class="paper-src"><code>src/iso/iec-4879-quantum/qpu.lean</code> · namespace <code>Qpu</code> · 24 theorems · wing <code>the ring</code></p>

WHY THIS FILE EXISTS, AND THE THREE THINGS IT REFUSES TO SAY.

Two systems, stated independently, turn out to count some of the same things. That is worth deciding
exactly, because "they agree" is the kind of sentence that grows in the telling. So:

  1 · IT DOES NOT SAY THE SYSTEMS ARE THE SAME. They share arithmetic, which is what the theorems below
      decide, and nothing more. A knockout bracket and an n-bit register are also the same integer.
  2 · IT DOES NOT SAY EITHER VALIDATES THE OTHER. qpu's numbers are qpu's report of itself, served over
      the network on one day. This file decides what follows FROM those numbers if they are as reported —
      an implication, not a corroboration, and the difference is the whole honesty of it.
  3 · IT DOES NOT SAY THE AGREEMENTS ARE MEANINGFUL. Two of them are structural and one is a coincidence
      that is named as such below rather than left to look like a finding.

No axioms, no Mathlib, no sorry.

<p class="paper-h">Definitions</p>

<pre class="thm-statement paper-defs"><code>coins := 2
rays := 7
faces := 14
vertices := 8
hexbit := 4
bits := 32
qubits := 3
levels := 2
clayN := ["quantum", "processing", "unit"].length
claySeed := clayMint (clayN - clayN)
clayCoins := claySeed + claySeed
clayRays := clayN + clayCoins + clayCoins
clayVertices := clayMint clayN
clayHexbit := clayMint clayCoins
clayBits := clayMint (clayN + clayCoins)
clayFaces := clayVertices + clayHexbit + clayCoins
clayPlane := clayCoins * clayCoins * clayRays
clayAmplitudes := clayMint clayBits
clayCoil := clayCoins * clayRays</code></pre>

<div class="thm" id="thm-qpu-the_served_constants_satisfy_the_relations_qpu_states">
<p class="thm-label"><strong>Theorem 909</strong> (<code>the_served_constants_satisfy_the_relations_qpu_states</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_the_served_constants_satisfy_the_relations_qpu_states.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>r</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>coins</mi><mo>⋅</mo><mi>r</mi></mrow><mo>=</mo><mi>faces</mi></mrow><mo>=</mo><mrow><mi>r</mi><mo>=</mo><mi>rays</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>v</mi><mo>⋅</mo><mi>hexbit</mi></mrow><mo>=</mo><mi>bits</mi></mrow><mo>=</mo><mrow><mi>v</mi><mo>=</mo><mi>vertices</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>k</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>7</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><msup><mi>levels</mi><mi>k</mi></msup><mo>=</mo><mi>vertices</mi></mrow><mo>=</mo><mrow><mi>k</mi><mo>=</mo><mi>qubits</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mi>faces</mi><mo>=</mo><mrow><mi>coins</mi><mo>⋅</mo><mi>rays</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mi>bits</mi><mo>=</mo><mrow><mi>vertices</mi><mo>⋅</mo><mi>hexbit</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mi>faces</mi><mo>=</mo><mn>14</mn></mrow></mrow><mo>∧</mo><mrow><mi>bits</mi><mo>=</mo><mn>32</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 24).all (fun r =&gt; (coins * r == faces) == (r == rays)) ∧ (List.range 24).all (fun v =&gt; (v * hexbit == bits) == (v == vertices)) ∧ (List.range 8).all (fun k =&gt; (levels ^ k == vertices) == (k == qubits)) ∧ faces = coins * rays ∧ bits = vertices * hexbit ∧ faces = 14 ∧ bits = 32</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall r \in \{0,\dots,23\},\; \mathrm{coins} \cdot r = \mathrm{faces} = r = \mathrm{rays} \land \forall v \in \{0,\dots,23\},\; v \cdot \mathrm{hexbit} = \mathrm{bits} = v = \mathrm{vertices} \land \forall k \in \{0,\dots,7\},\; \mathrm{levels}^{k} = \mathrm{vertices} = k = \mathrm{qubits} \land \mathrm{faces} = \mathrm{coins} \cdot \mathrm{rays} \land \mathrm{bits} = \mathrm{vertices} \cdot \mathrm{hexbit} \land \mathrm{faces} = 14 \land \mathrm{bits} = 32</code></pre></details>
</div>
<p class="thm-remark">── 1 · qpu's OWN TWO RELATIONS HOLD ON ITS OWN NUMBERS ─────────────────────────────────────────────────── Its Lean states `theorem around : faces = coins * rays` and `theorem cube : bits = vertices * hexbit`. Decided here on the served values, which is the only part of its report this tree can check: if the constants are as served, the relations follow. A service reporting numbers that do not satisfy its own stated theorems would be caught by exactly this, and that is the reason to write it down. PINNED, NOT RESTATED. Writing `faces = coins * rays` over three defs compares constants to constants and decides nothing — the certificate shape this deposit removed from 42 theorems earlier today, and which I reproduced here hours later until the detector said so. The law is that the relation holds at EXACTLY the served values and at no other in range: coins * r reaches faces only at r = rays, and v * hexbit reaches bits only at v = vertices. A served constant that drifted would break the iff, not just the equality.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 60 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_is_two_sevens_on_both_sides">
<p class="thm-label"><strong>Theorem 910</strong> (<code>fourteen_is_two_sevens_on_both_sides</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_is_two_sevens_on_both_sides.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mn>2</mn><mo>⋅</mo><mi>n</mi></mrow><mo>=</mo><mi>Rays.DIMENSIONS</mi></mrow><mo>=</mo><mrow><mi>n</mi><mo>=</mo><mi>Rays.N</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>coins</mi><mo>⋅</mo><mi>n</mi></mrow><mo>=</mo><mi>faces</mi></mrow><mo>=</mo><mrow><mrow><mn>2</mn><mo>⋅</mo><mi>n</mi></mrow><mo>=</mo><mi>Rays.DIMENSIONS</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mi>faces</mi><mo>=</mo><mi>Rays.DIMENSIONS</mi></mrow></mrow><mo>∧</mo><mrow><mi>rays</mi><mo>=</mo><mi>Rays.N</mi></mrow></mrow><mo>∧</mo><mrow><mi>Rays.DIMENSIONS</mi><mo>=</mo><mn>14</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 24).all (fun n =&gt; (2 * n == Rays.DIMENSIONS) == (n == Rays.N)) ∧ (List.range 24).all (fun n =&gt; (coins * n == faces) == (2 * n == Rays.DIMENSIONS)) ∧ faces = Rays.DIMENSIONS ∧ rays = Rays.N ∧ Rays.DIMENSIONS = 14</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,23\},\; 2 \cdot n = \mathrm{Rays.DIMENSIONS} = n = \mathrm{Rays.N} \land \forall n \in \{0,\dots,23\},\; \mathrm{coins} \cdot n = \mathrm{faces} = 2 \cdot n = \mathrm{Rays.DIMENSIONS} \land \mathrm{faces} = \mathrm{Rays.DIMENSIONS} \land \mathrm{rays} = \mathrm{Rays.N} \land \mathrm{Rays.DIMENSIONS} = 14</code></pre></details>
</div>
<p class="thm-remark">── 2 · AND THE FIRST CROSS FORMULA: FOURTEEN, FROM TWO SIDES ───────────────────────────────────────────── qpu reaches 14 as coins * rays = 2 * 7. src/iso/iec-9834-8-identifiers/rays.lean reaches it as DIMENSIONS = 2 * N with N = 7, written before this file existed and for an unrelated purpose — the reading width of a vortex trace. The integer is the same and the DERIVATIONS ARE THE SAME SHAPE: a pair times seven.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 51 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-hexbit_times_rays_is_what_this_deposit_reads">
<p class="thm-label"><strong>Theorem 911</strong> (<code>hexbit_times_rays_is_what_this_deposit_reads</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_hexbit_times_rays_is_what_this_deposit_reads.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>hexbit</mi><mo>⋅</mo><mi>n</mi></mrow><mo>=</mo><mi>Rays.DIGITS_READ</mi></mrow><mo>=</mo><mrow><mi>n</mi><mo>=</mo><mi>rays</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mn>4</mn><mo>⋅</mo><mi>n</mi></mrow><mo>=</mo><mi>Rays.DIGITS_READ</mi></mrow><mo>=</mo><mrow><mrow><mn>2</mn><mo>⋅</mo><mi>n</mi></mrow><mo>=</mo><mi>Rays.DIMENSIONS</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>hexbit</mi><mo>⋅</mo><mi>rays</mi></mrow><mo>=</mo><mi>Rays.DIGITS_READ</mi></mrow></mrow><mo>∧</mo><mrow><mi>Rays.DIGITS_READ</mi><mo>=</mo><mn>28</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>hexbit</mi><mo>⋅</mo><mi>rays</mi></mrow><mo>=</mo><mrow><mn>2</mn><mo>⋅</mo><mi>faces</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 24).all (fun n =&gt; (hexbit * n == Rays.DIGITS_READ) == (n == rays)) ∧ (List.range 24).all (fun n =&gt; (4 * n == Rays.DIGITS_READ) == (2 * n == Rays.DIMENSIONS)) ∧ hexbit * rays = Rays.DIGITS_READ ∧ Rays.DIGITS_READ = 28 ∧ hexbit * rays = 2 * faces</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,23\},\; \mathrm{hexbit} \cdot n = \mathrm{Rays.DIGITS\_READ} = n = \mathrm{rays} \land \forall n \in \{0,\dots,23\},\; 4 \cdot n = \mathrm{Rays.DIGITS\_READ} = 2 \cdot n = \mathrm{Rays.DIMENSIONS} \land \mathrm{hexbit} \cdot \mathrm{rays} = \mathrm{Rays.DIGITS\_READ} \land \mathrm{Rays.DIGITS\_READ} = 28 \land \mathrm{hexbit} \cdot \mathrm{rays} = 2 \cdot \mathrm{faces}</code></pre></details>
</div>
<p class="thm-remark">── 3 · AND THE SECOND: TWENTY-EIGHT, WHICH NEITHER SIDE NAMES THE SAME WAY ─────────────────────────────── qpu carries hexbit = 4 and rays = 7 without multiplying them. rays.lean carries DIGITS_READ = 4 * N = 28. So the product of two of qpu's constants is a third constant of this deposit, and neither file mentions the other. That is the cross formula: hexbit * rays = DIGITS_READ.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 51 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-thirty_two_is_derived_there_and_declared_here">
<p class="thm-label"><strong>Theorem 912</strong> (<code>thirty_two_is_derived_there_and_declared_here</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_thirty_two_is_derived_there_and_declared_here.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>v</mi><mo>⋅</mo><mi>hexbit</mi></mrow><mo>=</mo><mi>Rays.DIGITS_TOTAL</mi></mrow><mo>=</mo><mrow><mi>v</mi><mo>=</mo><mi>vertices</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>t</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>39</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>t</mi><mo>-</mo><mi>Rays.DIGITS_READ</mi></mrow><mo>=</mo><mn>4</mn></mrow><mo>=</mo><mrow><mi>t</mi><mo>=</mo><mi>Rays.DIGITS_TOTAL</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mi>bits</mi><mo>=</mo><mi>Rays.DIGITS_TOTAL</mi></mrow></mrow><mo>∧</mo><mrow><mi>bits</mi><mo>=</mo><mrow><mi>vertices</mi><mo>⋅</mo><mi>hexbit</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mi>Rays.DIGITS_TOTAL</mi><mo>=</mo><mn>32</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 24).all (fun v =&gt; (v * hexbit == Rays.DIGITS_TOTAL) == (v == vertices)) ∧ (List.range 40).all (fun t =&gt; (t - Rays.DIGITS_READ == 4) == (t == Rays.DIGITS_TOTAL)) ∧ bits = Rays.DIGITS_TOTAL ∧ bits = vertices * hexbit ∧ Rays.DIGITS_TOTAL = 32</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall v \in \{0,\dots,23\},\; v \cdot \mathrm{hexbit} = \mathrm{Rays.DIGITS\_TOTAL} = v = \mathrm{vertices} \land \forall t \in \{0,\dots,39\},\; t - \mathrm{Rays.DIGITS\_READ} = 4 = t = \mathrm{Rays.DIGITS\_TOTAL} \land \mathrm{bits} = \mathrm{Rays.DIGITS\_TOTAL} \land \mathrm{bits} = \mathrm{vertices} \cdot \mathrm{hexbit} \land \mathrm{Rays.DIGITS\_TOTAL} = 32</code></pre></details>
</div>
<p class="thm-remark">── 4 · THIRTY-TWO, REACHED BY MULTIPLICATION ON ONE SIDE AND DECLARED ON THE OTHER ─────────────────────── qpu DERIVES bits = vertices * hexbit = 8 * 4. rays.lean DECLARES DIGITS_TOTAL = 32 outright. Same integer, and the asymmetry is the interesting half: one side has an account of why it is 32 and the other does not.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 67 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-the_capacity_law_holds_at_thirty_two_and_at_one_hundred_twenty_two">
<p class="thm-label"><strong>Theorem 913</strong> (<code>the_capacity_law_holds_at_thirty_two_and_at_one_hundred_twenty_two</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_the_capacity_law_holds_at_thirty_two_and_at_one_hundred_twenty_two.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>w</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>127</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><msup><mn>2</mn><mi>w</mi></msup><mo>⋅</mo><msup><mn>2</mn><mrow><mi>Capacity.free</mi><mo>-</mo><mi>w</mi></mrow></msup></mrow><mo>=</mo><msup><mn>2</mn><mi>Capacity.free</mi></msup></mrow><mo>∨</mo><mrow><mi>Capacity.free</mi><mo>&lt;</mo><mi>w</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>w</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>127</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><msup><mn>2</mn><mi>w</mi></msup><mo>=</mo><mn>4294967296</mn></mrow><mo>=</mo><mrow><mi>w</mi><mo>=</mo><mi>bits</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><msup><mn>2</mn><mi>bits</mi></msup><mo>=</mo><mn>4294967296</mn></mrow></mrow><mo>∧</mo><mrow><msup><mn>2</mn><mi>Capacity.free</mi></msup><mo>=</mo><mrow><msup><mn>2</mn><mi>bits</mi></msup><mo>⋅</mo><msup><mn>2</mn><mrow><mi>Capacity.free</mi><mo>-</mo><mi>bits</mi></mrow></msup></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>Capacity.free</mi><mo>-</mo><mi>bits</mi></mrow><mo>=</mo><mn>90</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 128).all (fun w =&gt; 2 ^ w * 2 ^ (Capacity.free - w) == 2 ^ Capacity.free || Capacity.free &lt; w) ∧ (List.range 128).all (fun w =&gt; (2 ^ w == 4294967296) == (w == bits)) ∧ 2 ^ bits = 4294967296 ∧ 2 ^ Capacity.free = 2 ^ bits * 2 ^ (Capacity.free - bits) ∧ Capacity.free - bits = 90</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall w \in \{0,\dots,127\},\; 2^{w} \cdot 2^{\mathrm{Capacity.free} - w} = 2^{\mathrm{Capacity.free}} \lor \mathrm{Capacity.free} &lt; w \land \forall w \in \{0,\dots,127\},\; 2^{w} = 4294967296 = w = \mathrm{bits} \land 2^{\mathrm{bits}} = 4294967296 \land 2^{\mathrm{Capacity.free}} = 2^{\mathrm{bits}} \cdot 2^{\mathrm{Capacity.free} - \mathrm{bits}} \land \mathrm{Capacity.free} - \mathrm{bits} = 90</code></pre></details>
</div>
<p class="thm-remark">── 5 · THE CAPACITY LAW IS ONE LAW AT TWO WIDTHS ───────────────────────────────────────────────────────── qpu reports amplitudes = 2^bits = 2^32. src/iso/22739-ledger/capacity.lean decides capacity = 2^free = 2^122. Neither number is the other; the LAW is identical — a space is two to the width that addresses it — and it is decided here at both widths at once, with the ratio between them stated so the gap is a quantity rather than an impression.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 259 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-the_constants_that_do_not_meet">
<p class="thm-label"><strong>Theorem 914</strong> (<code>the_constants_that_do_not_meet</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_the_constants_that_do_not_meet.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>v</mi><mo>⋅</mo><mi>hexbit</mi></mrow><mo>=</mo><mi>Capacity.container</mi></mrow><mo>=</mo><mrow><mi>v</mi><mo>=</mo><mrow><mn>4</mn><mo>⋅</mo><mi>vertices</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>39</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>n</mi><mo>=</mo><mi>Capacity.reserved</mi></mrow><mo>=</mo><mrow><mi>n</mi><mo>=</mo><mn>6</mn></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mi>bits</mi><mo>≠</mo><mi>Capacity.container</mi></mrow></mrow><mo>∧</mo><mrow><mi>faces</mi><mo>≠</mo><mn>16</mn></mrow></mrow><mo>∧</mo><mrow><mi>vertices</mi><mo>≠</mo><mi>Capacity.reserved</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>Capacity.container</mi><mo>-</mo><mi>bits</mi></mrow><mo>=</mo><mn>96</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 24).all (fun v =&gt; (v * hexbit == Capacity.container) == (v == 4 * vertices)) ∧ (List.range 40).all (fun n =&gt; (n == Capacity.reserved) == (n == 6)) ∧ bits ≠ Capacity.container ∧ faces ≠ 16 ∧ vertices ≠ Capacity.reserved ∧ Capacity.container - bits = 96</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall v \in \{0,\dots,23\},\; v \cdot \mathrm{hexbit} = \mathrm{Capacity.container} = v = 4 \cdot \mathrm{vertices} \land \forall n \in \{0,\dots,39\},\; n = \mathrm{Capacity.reserved} = n = 6 \land \mathrm{bits} \neq \mathrm{Capacity.container} \land \mathrm{faces} \neq 16 \land \mathrm{vertices} \neq \mathrm{Capacity.reserved} \land \mathrm{Capacity.container} - \mathrm{bits} = 96</code></pre></details>
</div>
<p class="thm-remark">── 6 · THE SEPARATIONS, WHICH ARE WHAT KEEP THIS FROM BEING A COINCIDENCE COLLECTOR ────────────────────── A file that only records agreements will find agreements everywhere: there are not many small integers and two systems built on powers of two will collide constantly. So the near misses are decided too. qpu's 32 is NOT this deposit's container, its 14 is NOT the uuid's sixteen bytes, and its 8 vertices are NOT the six reserved bits. If any of these ever coincided, the agreements above would stop meaning anything.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 68 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-seven_appears_twice_for_unrelated_reasons">
<p class="thm-label"><strong>Theorem 915</strong> (<code>seven_appears_twice_for_unrelated_reasons</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_seven_appears_twice_for_unrelated_reasons.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>2</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>91</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mn>91</mn><mo>mod</mo><mi>d</mi></mrow><mo>=</mo><mn>0</mn></mrow><mo>=</mo><mrow><mrow><mrow><mi>d</mi><mo>=</mo><mn>7</mn></mrow><mo>∨</mo><mrow><mi>d</mi><mo>=</mo><mn>13</mn></mrow></mrow><mo>∨</mo><mrow><mi>d</mi><mo>=</mo><mn>91</mn></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mn>91</mn><mo>=</mo><mrow><mn>7</mn><mo>⋅</mo><mn>13</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mi>rays</mi><mo>=</mo><mn>7</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mn>91</mn><mo>mod</mo><mi>rays</mi></mrow><mo>=</mo><mn>0</mn></mrow></mrow><mo>∧</mo><mrow><mn>91</mn><mo>≠</mo><mi>faces</mi></mrow></mrow><mo>∧</mo><mrow><mn>91</mn><mo>≠</mo><mi>bits</mi></mrow></mrow><mo>∧</mo><mrow><mn>13</mn><mo>≠</mo><mi>rays</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range' 2 90).all (fun d =&gt; (91 % d == 0) == (d == 7 || d == 13 || d == 91)) ∧ 91 = 7 * 13 ∧ rays = 7 ∧ 91 % rays = 0 ∧ 91 ≠ faces ∧ 91 ≠ bits ∧ 13 ≠ rays</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall d \in \{2,\dots,91\},\; 91 \bmod d = 0 = d = 7 \lor d = 13 \lor d = 91 \land 91 = 7 \cdot 13 \land \mathrm{rays} = 7 \land 91 \bmod \mathrm{rays} = 0 \land 91 \neq \mathrm{faces} \land 91 \neq \mathrm{bits} \land 13 \neq \mathrm{rays}</code></pre></details>
</div>
<p class="thm-remark">── 7 · AND ONE AGREEMENT THAT IS A COINCIDENCE, NAMED SO IT IS NOT MISTAKEN FOR A FINDING ──────────────── qpu factors 91 = 7 * 13 in its Shor run, and 7 is also its rays and this deposit's N. THERE IS NO CONNECTION. 91 was chosen as a small semiprime to demonstrate period-finding; 7 is the ray count because a vortex trace reads seven dimensions. The integer is shared and the reason is not, which is the difference between a cross formula and a coincidence — and the only way to keep that difference is to write the coincidences down beside the identities instead of quietly keeping the flattering half.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 96 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-both_sides_grow_by_doubling">
<p class="thm-label"><strong>Theorem 916</strong> (<code>both_sides_grow_by_doubling</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_both_sides_grow_by_doubling.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>1</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>20</mn><mo>}</mo></mrow><mo>,</mo><mrow><msup><mn>2</mn><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msup><mo>=</mo><mrow><msup><mn>2</mn><mi>n</mi></msup><mo>+</mo><msup><mn>2</mn><mi>n</mi></msup></mrow></mrow></mrow><mo>∧</mo><mrow><mn>240518168576</mn><mo>=</mo><mrow><mn>120259084288</mn><mo>+</mo><mn>120259084288</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mn>240518168576</mn><mo>=</mo><mrow><mn>2</mn><mo>⋅</mo><mn>120259084288</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mi>vertices</mi><mo>=</mo><msup><mi>levels</mi><mi>qubits</mi></msup></mrow></mrow><mo>∧</mo><mrow><mrow><mi>vertices</mi><mo>+</mo><mi>vertices</mi></mrow><mo>=</mo><msup><mn>2</mn><mrow><mi>qubits</mi><mo>+</mo><mn>1</mn></mrow></msup></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range' 1 20).all (fun n =&gt; 2 ^ (n + 1) == 2 ^ n + 2 ^ n) ∧ 240518168576 = 120259084288 + 120259084288 ∧ 240518168576 = 2 * 120259084288 ∧ vertices = levels ^ qubits ∧ vertices + vertices = 2 ^ (qubits + 1)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{1,\dots,20\},\; 2^{n + 1} = 2^{n} + 2^{n} \land 240518168576 = 120259084288 + 120259084288 \land 240518168576 = 2 \cdot 120259084288 \land \mathrm{vertices} = \mathrm{levels}^{\mathrm{qubits}} \land \mathrm{vertices} + \mathrm{vertices} = 2^{\mathrm{qubits} + 1}</code></pre></details>
</div>
<p class="thm-remark">── 8 · DOUBLING IS THE ONE LAW BOTH SIDES RUN ON ───────────────────────────────────────────────────────── qpu's `next` is fused + fused — it grows by doubling, and says so. This deposit's ledger is held at a multiple of eight and its coil vocabulary decides 2^n across ten subjects. Decided here as the shared law rather than as a resemblance: doubling is exact, it is its own inverse under halving, and both sides use the same one.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 24 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-the_served_constants_are_the_ones_the_definitions_derive">
<p class="thm-label"><strong>Theorem 917</strong> (<code>the_served_constants_are_the_ones_the_definitions_derive</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_the_served_constants_are_the_ones_the_definitions_derive.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mi>clayCoins</mi><mo>=</mo><mi>coins</mi></mrow><mo>∧</mo><mrow><mi>clayRays</mi><mo>=</mo><mi>rays</mi></mrow></mrow><mo>∧</mo><mrow><mi>clayFaces</mi><mo>=</mo><mi>faces</mi></mrow></mrow><mo>∧</mo><mrow><mi>clayVertices</mi><mo>=</mo><mi>vertices</mi></mrow></mrow><mo>∧</mo><mrow><mi>clayHexbit</mi><mo>=</mo><mi>hexbit</mi></mrow></mrow><mo>∧</mo><mrow><mi>clayBits</mi><mo>=</mo><mi>bits</mi></mrow></mrow><mo>∧</mo><mrow><mi>clayN</mi><mo>=</mo><mi>qubits</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayCoins = coins ∧ clayRays = rays ∧ clayFaces = faces ∧ clayVertices = vertices ∧ clayHexbit = hexbit ∧ clayBits = bits ∧ clayN = qubits</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayCoins} = \mathrm{coins} \land \mathrm{clayRays} = \mathrm{rays} \land \mathrm{clayFaces} = \mathrm{faces} \land \mathrm{clayVertices} = \mathrm{vertices} \land \mathrm{clayHexbit} = \mathrm{hexbit} \land \mathrm{clayBits} = \mathrm{bits} \land \mathrm{clayN} = \mathrm{qubits}</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 7 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relation_32_bits_from_two_definitions">
<p class="thm-label"><strong>Theorem 918</strong> (<code>register_relation_32_bits_from_two_definitions</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relation_32_bits_from_two_definitions.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mi>clayBits</mi><mo>=</mo><mrow><mi>clayChimera</mi><mo>(</mo><mi>clayCoins</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mi>clayBits</mi><mo>=</mo><mrow><mi>clayQaoaZz</mi><mo>(</mo><mi>clayVertices</mi><mo>,</mo><mi>clayHexbit</mi><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayBits = clayChimera clayCoins ∧ clayBits = clayQaoaZz clayVertices clayHexbit</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayBits} = \mathrm{clayChimera}\mathopen{}\left(\mathrm{clayCoins}\right) \land \mathrm{clayBits} = \mathrm{clayQaoaZz}\mathopen{}\left(\mathrm{clayVertices},\,\mathrm{clayHexbit}\right)</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relation_14_faces_is_the_coil_and_the_qaoa_parameters_of_the_rays">
<p class="thm-label"><strong>Theorem 919</strong> (<code>register_relation_14_faces_is_the_coil_and_the_qaoa_parameters_of_the_rays</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relation_14_faces_is_the_coil_and_the_qaoa_parameters_of_the_rays.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mi>clayFaces</mi><mo>=</mo><mi>clayCoil</mi></mrow><mo>∧</mo><mrow><mi>clayFaces</mi><mo>=</mo><mrow><mi>clayQaoaParams</mi><mo>(</mo><mi>clayRays</mi><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayFaces = clayCoil ∧ clayFaces = clayQaoaParams clayRays</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayFaces} = \mathrm{clayCoil} \land \mathrm{clayFaces} = \mathrm{clayQaoaParams}\mathopen{}\left(\mathrm{clayRays}\right)</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relation_128_the_mint_of_the_rays">
<p class="thm-label"><strong>Theorem 920</strong> (<code>register_relation_128_the_mint_of_the_rays</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relation_128_the_mint_of_the_rays.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>clayMint</mi><mo>(</mo><mi>clayRays</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayChimera</mi><mo>(</mo><mi>clayHexbit</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mrow><mi>clayMint</mi><mo>(</mo><mi>clayRays</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayIsingFusion</mi><mo>(</mo><mi>clayVertices</mi><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayMint clayRays = clayChimera clayHexbit ∧ clayMint clayRays = clayIsingFusion clayVertices</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayMint}\mathopen{}\left(\mathrm{clayRays}\right) = \mathrm{clayChimera}\mathopen{}\left(\mathrm{clayHexbit}\right) \land \mathrm{clayMint}\mathopen{}\left(\mathrm{clayRays}\right) = \mathrm{clayIsingFusion}\mathopen{}\left(\mathrm{clayVertices}\right)</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relation_28_the_plane_is_a_binomial_two_ways">
<p class="thm-label"><strong>Theorem 921</strong> (<code>register_relation_28_the_plane_is_a_binomial_two_ways</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relation_28_the_plane_is_a_binomial_two_ways.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mi>clayPlane</mi><mo>=</mo><mrow><mi>clayChoose</mi><mo>(</mo><mi>clayVertices</mi><mo>,</mo><mi>clayCoins</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mrow><mi>clayChoose</mi><mo>(</mo><mi>clayVertices</mi><mo>,</mo><mi>clayHexbit</mi><mo>)</mo></mrow><mo>≠</mo><mi>clayPlane</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayPlane = clayChoose clayVertices clayCoins ∧ clayChoose clayVertices clayHexbit ≠ clayPlane</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayPlane} = \mathrm{clayChoose}\mathopen{}\left(\mathrm{clayVertices},\,\mathrm{clayCoins}\right) \land \mathrm{clayChoose}\mathopen{}\left(\mathrm{clayVertices},\,\mathrm{clayHexbit}\right) \neq \mathrm{clayPlane}</code></pre></details>
</div>
<p class="thm-remark">with its inverse: the binomial that reaches the plane is C(vertices, coins), and C(vertices, hexbit) does not</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relation_256_the_mint_of_the_vertices">
<p class="thm-label"><strong>Theorem 922</strong> (<code>register_relation_256_the_mint_of_the_vertices</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relation_256_the_mint_of_the_vertices.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>clayMint</mi><mo>(</mo><mi>clayVertices</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayGroverSize</mi><mo>(</mo><mi>clayHexbit</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mrow><mi>clayMint</mi><mo>(</mo><mi>clayVertices</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayQaoaZz</mi><mo>(</mo><mi>clayVertices</mi><mo>,</mo><mi>clayBits</mi><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayMint clayVertices = clayGroverSize clayHexbit ∧ clayMint clayVertices = clayQaoaZz clayVertices clayBits</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayMint}\mathopen{}\left(\mathrm{clayVertices}\right) = \mathrm{clayGroverSize}\mathopen{}\left(\mathrm{clayHexbit}\right) \land \mathrm{clayMint}\mathopen{}\left(\mathrm{clayVertices}\right) = \mathrm{clayQaoaZz}\mathopen{}\left(\mathrm{clayVertices},\,\mathrm{clayBits}\right)</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relations_16_and_10_meet_at_the_hexbit">
<p class="thm-label"><strong>Theorem 923</strong> (<code>register_relations_16_and_10_meet_at_the_hexbit</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relations_16_and_10_meet_at_the_hexbit.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mi>clayMint</mi><mo>(</mo><mi>clayHexbit</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayPowMod</mi><mo>(</mo><mi>clayCoins</mi><mo>,</mo><mi>clayRays</mi><mo>,</mo><mi>clayPlane</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mrow><mi>clayMint</mi><mo>(</mo><mi>clayHexbit</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayPowMod</mi><mo>(</mo><mi>clayCoins</mi><mo>,</mo><mi>clayHexbit</mi><mo>,</mo><mi>clayBits</mi><mo>)</mo></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>clayTriangular</mi><mo>(</mo><mi>clayHexbit</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayQftGates</mi><mo>(</mo><mi>clayHexbit</mi><mo>)</mo></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>clayTriangular</mi><mo>(</mo><mi>clayBits</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>clayQftGates</mi><mo>(</mo><mi>clayBits</mi><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayMint clayHexbit = clayPowMod clayCoins clayRays clayPlane ∧ clayMint clayHexbit = clayPowMod clayCoins clayHexbit clayBits ∧ clayTriangular clayHexbit = clayQftGates clayHexbit ∧ clayTriangular clayBits = clayQftGates clayBits</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayMint}\mathopen{}\left(\mathrm{clayHexbit}\right) = \mathrm{clayPowMod}\mathopen{}\left(\mathrm{clayCoins},\,\mathrm{clayRays},\,\mathrm{clayPlane}\right) \land \mathrm{clayMint}\mathopen{}\left(\mathrm{clayHexbit}\right) = \mathrm{clayPowMod}\mathopen{}\left(\mathrm{clayCoins},\,\mathrm{clayHexbit},\,\mathrm{clayBits}\right) \land \mathrm{clayTriangular}\mathopen{}\left(\mathrm{clayHexbit}\right) = \mathrm{clayQftGates}\mathopen{}\left(\mathrm{clayHexbit}\right) \land \mathrm{clayTriangular}\mathopen{}\left(\mathrm{clayBits}\right) = \mathrm{clayQftGates}\mathopen{}\left(\mathrm{clayBits}\right)</code></pre></details>
</div>
<p class="thm-remark">two laws meet at the hexbit: its mint by two modular powers (relation_16), and the triangular number of the hexbit equal to the QFT gate count at the hexbit (relation_10) — and at the bits as well</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-register_relation_4294967296_the_amplitudes">
<p class="thm-label"><strong>Theorem 924</strong> (<code>register_relation_4294967296_the_amplitudes</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_register_relation_4294967296_the_amplitudes.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mi>clayAmplitudes</mi><mo>=</mo><mrow><mi>clayMint</mi><mo>(</mo><mi>clayBits</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mi>clayAmplitudes</mi><mo>=</mo><mrow><mi>clayQftStates</mi><mo>(</mo><mi>clayBits</mi><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>clayAmplitudes = clayMint clayBits ∧ clayAmplitudes = clayQftStates clayBits</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{clayAmplitudes} = \mathrm{clayMint}\mathopen{}\left(\mathrm{clayBits}\right) \land \mathrm{clayAmplitudes} = \mathrm{clayQftStates}\mathopen{}\left(\mathrm{clayBits}\right)</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_states_every_ray_reads_back_what_it_wrote">
<p class="thm-label"><strong>Theorem 925</strong> (<code>fourteen_states_every_ray_reads_back_what_it_wrote</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_states_every_ray_reads_back_what_it_wrote.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>i</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>6</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>511</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>rayRoundTrip</mi><mo>(</mo><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>=</mo><mi>n</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 7).all (fun i =&gt; (List.range 512).all (fun n =&gt; rayRoundTrip (i + 1) n == n))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall i \in \{0,\dots,6\},\; \forall n \in \{0,\dots,511\},\; \mathrm{rayRoundTrip}\mathopen{}\left(i + 1,\,n\right) = n</code></pre></details>
</div>
<p class="thm-remark">every radix 2^k, k = 1..7, is a reflection: write then read is the identity on the grid n &lt; 512</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 3,584 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_states_the_mirror_coin_is_an_involution">
<p class="thm-label"><strong>Theorem 926</strong> (<code>fourteen_states_the_mirror_coin_is_an_involution</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_states_the_mirror_coin_is_an_involution.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>999</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>=</mo><mn>0</mn></mrow><mo>∨</mo><mrow><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mi>n</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 1000).all (fun n =&gt; mirrorNat 4 n == 0 || mirrorNat 4 (mirrorNat 4 n) == n)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,999\},\; \mathrm{mirrorNat}\mathopen{}\left(4,\,n\right) = 0 \lor \mathrm{mirrorNat}\mathopen{}\left(4,\,\mathrm{mirrorNat}\mathopen{}\left(4,\,n\right)\right) = n</code></pre></details>
</div>
<p class="thm-remark">the mirror coin is an involution wherever it is defined, on the grid of three-digit numbers with no zero digit</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 1,000 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_states_are_the_served_faces">
<p class="thm-label"><strong>Theorem 927</strong> (<code>fourteen_states_are_the_served_faces</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_states_are_the_served_faces.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>coins</mi><mo>⋅</mo><mrow><mo>|</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>6</mn><mo>}</mo></mrow><mo>|</mo></mrow></mrow><mo>=</mo><mi>faces</mi></mrow><mo>∧</mo><mrow><mi>faces</mi><mo>=</mo><mn>14</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>coins * (List.range 7).length = faces ∧ faces = 14</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{coins} \cdot \left|\{0,\dots,6\}\right| = \mathrm{faces} \land \mathrm{faces} = 14</code></pre></details>
</div>
<p class="thm-remark">the register: the states counted by the TypeScript witness are exactly faces, and faces is coins × rays at the served values only (the pinned relation above) — so the witness has fourteen states by qpu's own arithmetic</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 8 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-radix_one_is_refuted_as_a_ray">
<p class="thm-label"><strong>Theorem 928</strong> (<code>radix_one_is_refuted_as_a_ray</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_radix_one_is_refuted_as_a_ray.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>¬</mo><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>511</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>rayRoundTrip</mi><mo>(</mo><mn>0</mn><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>=</mo><mi>n</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>¬ (List.range 512).all (fun n =&gt; rayRoundTrip 0 n == n)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\lnot \forall n \in \{0,\dots,511\},\; \mathrm{rayRoundTrip}\mathopen{}\left(0,\,n\right) = n</code></pre></details>
</div>
<p class="thm-remark">control: radix 2^0 is not a binary variant — a single digit cannot carry 2, so the round trip is not the identity</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 512 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_states_a_ray_has_as_many_digits_as_bits_in_whole_rays">
<p class="thm-label"><strong>Theorem 929</strong> (<code>fourteen_states_a_ray_has_as_many_digits_as_bits_in_whole_rays</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_states_a_ray_has_as_many_digits_as_bits_in_whole_rays.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>i</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>6</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>m</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>510</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mo>|</mo><mrow><mi>digitsIn</mi><mo>(</mo><msup><mn>2</mn><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow></msup><mo>,</mo><mrow><mi>m</mi><mo>+</mo><mn>2</mn></mrow><mo>,</mo><mrow><mi>m</mi><mo>+</mo><mn>1</mn></mrow><mo>)</mo></mrow><mo>|</mo></mrow><mo>=</mo><mfrac><mrow><mrow><mi>bitLen</mi><mo>(</mo><mrow><mi>m</mi><mo>+</mo><mn>2</mn></mrow><mo>,</mo><mrow><mi>m</mi><mo>+</mo><mn>1</mn></mrow><mo>)</mo></mrow><mo>+</mo><mi>i</mi></mrow><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow></mfrac></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 7).all (fun i =&gt; (List.range 511).all (fun m =&gt; (digitsIn (2 ^ (i + 1)) (m + 2) (m + 1)).length == (bitLen (m + 2) (m + 1) + i) / (i + 1)))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall i \in \{0,\dots,6\},\; \forall m \in \{0,\dots,510\},\; \left|\mathrm{digitsIn}\mathopen{}\left(2^{i + 1},\,m + 2,\,m + 1\right)\right| = \frac{\mathrm{bitLen}\mathopen{}\left(m + 2,\,m + 1\right) + i}{i + 1}</code></pre></details>
</div>
<p class="thm-remark">a ray's digit count is the bit length rounded up to whole rays: radix 2^k carries k bits a digit</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 3,577 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_states_the_mirror_coin_keeps_the_digit_count">
<p class="thm-label"><strong>Theorem 930</strong> (<code>fourteen_states_the_mirror_coin_keeps_the_digit_count</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_states_the_mirror_coin_keeps_the_digit_count.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>999</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>=</mo><mn>0</mn></mrow><mo>∨</mo><mrow><mrow><mo>|</mo><mrow><mi>digitsIn</mi><mo>(</mo><mn>10</mn><mo>,</mo><mn>4</mn><mo>,</mo><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>|</mo></mrow><mo>=</mo><mrow><mo>|</mo><mrow><mi>digitsIn</mi><mo>(</mo><mn>10</mn><mo>,</mo><mn>4</mn><mo>,</mo><mi>n</mi><mo>)</mo></mrow><mo>|</mo></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 1000).all (fun n =&gt; mirrorNat 4 n == 0 || (digitsIn 10 4 (mirrorNat 4 n)).length == (digitsIn 10 4 n).length)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,999\},\; \mathrm{mirrorNat}\mathopen{}\left(4,\,n\right) = 0 \lor \left|\mathrm{digitsIn}\mathopen{}\left(10,\,4,\,\mathrm{mirrorNat}\mathopen{}\left(4,\,n\right)\right)\right| = \left|\mathrm{digitsIn}\mathopen{}\left(10,\,4,\,n\right)\right|</code></pre></details>
</div>
<p class="thm-remark">the mirror coin keeps the digit count wherever it is defined: a reflection changes digits, not their number</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 1,000 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-fourteen_states_the_factor_product_survives_every_ray">
<p class="thm-label"><strong>Theorem 931</strong> (<code>fourteen_states_the_factor_product_survives_every_ray</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_fourteen_states_the_factor_product_survives_every_ray.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>i</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>6</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>p</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>q</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>rayRoundTrip</mi><mo>(</mo><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow><mo>,</mo><mi>p</mi><mo>)</mo></mrow><mo>⋅</mo><mrow><mi>rayRoundTrip</mi><mo>(</mo><mrow><mi>i</mi><mo>+</mo><mn>1</mn></mrow><mo>,</mo><mi>q</mi><mo>)</mo></mrow></mrow><mo>=</mo><mrow><mi>p</mi><mo>⋅</mo><mi>q</mi></mrow></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 7).all (fun i =&gt; (List.range 24).all (fun p =&gt; (List.range 24).all (fun q =&gt; rayRoundTrip (i + 1) p * rayRoundTrip (i + 1) q == p * q)))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall i \in \{0,\dots,6\},\; \forall p \in \{0,\dots,23\},\; \forall q \in \{0,\dots,23\},\; \mathrm{rayRoundTrip}\mathopen{}\left(i + 1,\,p\right) \cdot \mathrm{rayRoundTrip}\mathopen{}\left(i + 1,\,q\right) = p \cdot q</code></pre></details>
</div>
<p class="thm-remark">the factorisation survives every ray: factors written in radix 2^k and read back multiply to the product</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4,032 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qpu-the_mirror_coin_does_not_distribute_over_a_product">
<p class="thm-label"><strong>Theorem 932</strong> (<code>the_mirror_coin_does_not_distribute_over_a_product</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qpu_the_mirror_coin_does_not_distribute_over_a_product.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>¬</mo><mrow><mo>∀</mo><mi>p</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>q</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>23</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mrow><mi>p</mi><mo>⋅</mo><mi>q</mi></mrow><mo>)</mo></mrow><mo>=</mo><mn>0</mn></mrow><mo>∨</mo><mrow><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mrow><mi>p</mi><mo>⋅</mo><mi>q</mi></mrow><mo>)</mo></mrow><mo>=</mo><mrow><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mi>p</mi><mo>)</mo></mrow><mo>⋅</mo><mrow><mi>mirrorNat</mi><mo>(</mo><mn>4</mn><mo>,</mo><mi>q</mi><mo>)</mo></mrow></mrow></mrow></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>¬ (List.range 24).all (fun p =&gt; (List.range 24).all (fun q =&gt; mirrorNat 4 (p * q) == 0 || mirrorNat 4 (p * q) == mirrorNat 4 p * mirrorNat 4 q))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\lnot \forall p \in \{0,\dots,23\},\; \forall q \in \{0,\dots,23\},\; \mathrm{mirrorNat}\mathopen{}\left(4,\,p \cdot q\right) = 0 \lor \mathrm{mirrorNat}\mathopen{}\left(4,\,p \cdot q\right) = \mathrm{mirrorNat}\mathopen{}\left(4,\,p\right) \cdot \mathrm{mirrorNat}\mathopen{}\left(4,\,q\right)</code></pre></details>
</div>
<p class="thm-remark">control: the mirror coin is a reflection of the digits, not a homomorphism — it does not distribute over a product (3 · 5 = 15 mirrors to 95, while 7 · 5 = 35), so the witness factors the mirror coin on its own, never by mirroring factors</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 576 cases. <span class="qed">□</span></p>

</div>
