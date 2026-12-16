---
title: "Oriented unitary transitions — (referrer, U_t, next_superposition) determines direction and U_t† U_t = I recovers the referrer"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `transition.lean`

<p class="paper-src"><code>src/iso/iec-4879-quantum/transition.lean</code> · namespace <code>Transition</code> · 8 theorems · wing <code>the floor</code></p>

Exact ℤ[ω] (ω = e^{iπ/4}) single-qubit state transitions and (ℤ/9)× unit steps, decided over finite domains without axioms, Mathlib, or sorry: each next superposition comes from its referrer under U_t, determines an antisymmetric direction vector (next − prev), and reverses back to the exact referrer under U_t†, while non-unitary projection P₀ collapses distinct referrers and fails recovery.

<p class="paper-h">Definitions</p>

<pre class="thm-statement paper-defs"><code>z0 := (0, 0, 0, 0)
z1 := (1, 0, 0, 0)
zi := (0, 0, 1, 0)
w1 := (0, 1, 0, 0)
I2 := (z1, z0, z0, z1)
X2 := (z0, z1, z1, z0)
Y2 := (z0, zneg zi, zi, z0)
Z2 := (z1, z0, z0, zneg z1)
S2 := (z1, z0, z0, zi)
T2 := (z1, z0, z0, w1)
H2 := (z1, z1, z1, zneg z1)
P0 := (z1, z0, z0, z0)
exactGates := [I2, X2, Y2, Z2, S2, T2]
allUnitaries := [I2, X2, Y2, Z2, S2, T2, H2]
chainGates := [I2, X2, Z2, S2, T2]
ket0 := (z1, z0)
ket1 := (z0, z1)
ketPlus := (z1, z1)
ketMinus := (z1, zneg z1)
probeStates := [ket0, ket1, ketPlus, ketMinus]
z9Units := [1, 2, 4, 8, 7, 5]</code></pre>

<div class="thm" id="thm-transition-unitary_adjoint_recovers_referrer_for_paulis_s_and_t">
<p class="thm-label"><strong>Theorem 591</strong> (<code>unitary_adjoint_recovers_referrer_for_paulis_s_and_t</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_unitary_adjoint_recovers_referrer_for_paulis_s_and_t.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>g</mi><mo>∈</mo><mi>exactGates</mi><mo>,</mo><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mi>probeStates</mi><mo>,</mo><mrow><mrow><mi>apply2</mi><mo>(</mo><mrow><mi>adj2</mi><mo>(</mo><mi>g</mi><mo>)</mo></mrow><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mi>g</mi><mo>,</mo><mi>v</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mi>v</mi></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>exactGates.all (fun g =&gt; probeStates.all (fun v =&gt; apply2 (adj2 g) (apply2 g v) == v)) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall g \in \mathrm{exactGates},\; \forall v \in \mathrm{probeStates},\; \mathrm{apply2}\mathopen{}\left(\mathrm{adj2}\mathopen{}\left(g\right),\,\mathrm{apply2}\mathopen{}\left(g,\,v\right)\right) = v = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Applying the adjoint of any exact gate in {I, X, Y, Z, S, T} to the next superposition recovers the referrer across all 24 pairs.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-hadamard_adjoint_recovers_referrer_up_to_norm_scale">
<p class="thm-label"><strong>Theorem 592</strong> (<code>hadamard_adjoint_recovers_referrer_up_to_norm_scale</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_hadamard_adjoint_recovers_referrer_up_to_norm_scale.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mi>probeStates</mi><mo>,</mo><mrow><mrow><mi>apply2</mi><mo>(</mo><mrow><mi>adj2</mi><mo>(</mo><mi>H2</mi><mo>)</mo></mrow><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mi>H2</mi><mo>,</mo><mi>v</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mrow><mi>scaleVec</mi><mo>(</mo><mrow><mo>(</mo><mn>2</mn><mo>,</mo><mn>0</mn><mo>,</mo><mn>0</mn><mo>,</mo><mn>0</mn><mo>)</mo></mrow><mo>,</mo><mi>v</mi><mo>)</mo></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>probeStates.all (fun v =&gt; apply2 (adj2 H2) (apply2 H2 v) == scaleVec (2, 0, 0, 0) v) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall v \in \mathrm{probeStates},\; \mathrm{apply2}\mathopen{}\left(\mathrm{adj2}\mathopen{}\left(\mathrm{H2}\right),\,\mathrm{apply2}\mathopen{}\left(\mathrm{H2},\,v\right)\right) = \mathrm{scaleVec}\mathopen{}\left(\left(2,\,0,\,0,\,0\right),\,v\right) = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Applying H† after unnormalized H scales every referrer state by 2, preserving the referrer ray across all 4 states.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-next_superposition_chains_deterministically_from_referrer">
<p class="thm-label"><strong>Theorem 593</strong> (<code>next_superposition_chains_deterministically_from_referrer</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_next_superposition_chains_deterministically_from_referrer.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>g1</mi><mo>∈</mo><mi>chainGates</mi><mo>,</mo><mrow><mo>∀</mo><mi>g2</mi><mo>∈</mo><mi>chainGates</mi><mo>,</mo><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mi>probeStates</mi><mo>,</mo><mrow><mrow><mi>apply2</mi><mo>(</mo><mi>g2</mi><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mi>g1</mi><mo>,</mo><mi>v</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mrow><mi>apply2</mi><mo>(</mo><mrow><mi>mul2</mi><mo>(</mo><mi>g2</mi><mo>,</mo><mi>g1</mi><mo>)</mo></mrow><mo>,</mo><mi>v</mi><mo>)</mo></mrow></mrow></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>chainGates.all (fun g1 =&gt; chainGates.all (fun g2 =&gt; probeStates.all (fun v =&gt; apply2 g2 (apply2 g1 v) == apply2 (mul2 g2 g1) v))) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall \mathrm{g1} \in \mathrm{chainGates},\; \forall \mathrm{g2} \in \mathrm{chainGates},\; \forall v \in \mathrm{probeStates},\; \mathrm{apply2}\mathopen{}\left(\mathrm{g2},\,\mathrm{apply2}\mathopen{}\left(\mathrm{g1},\,v\right)\right) = \mathrm{apply2}\mathopen{}\left(\mathrm{mul2}\mathopen{}\left(\mathrm{g2},\,\mathrm{g1}\right),\,v\right) = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Chaining two unitaries (g1 then g2) on a referrer equals applying their matrix product (g2 * g1) across all 100 combinations.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-reversing_a_two_step_chain_walks_back_in_reverse_order">
<p class="thm-label"><strong>Theorem 594</strong> (<code>reversing_a_two_step_chain_walks_back_in_reverse_order</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_reversing_a_two_step_chain_walks_back_in_reverse_order.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>g1</mi><mo>∈</mo><mi>chainGates</mi><mo>,</mo><mrow><mo>∀</mo><mi>g2</mi><mo>∈</mo><mi>chainGates</mi><mo>,</mo><mrow><mo>∀</mo><mi>v</mi><mo>∈</mo><mi>probeStates</mi><mo>,</mo><mrow><mrow><mi>apply2</mi><mo>(</mo><mrow><mi>adj2</mi><mo>(</mo><mi>g1</mi><mo>)</mo></mrow><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mrow><mi>adj2</mi><mo>(</mo><mi>g2</mi><mo>)</mo></mrow><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mi>g2</mi><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mi>g1</mi><mo>,</mo><mi>v</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mi>v</mi></mrow></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>chainGates.all (fun g1 =&gt; chainGates.all (fun g2 =&gt; probeStates.all (fun v =&gt; apply2 (adj2 g1) (apply2 (adj2 g2) (apply2 g2 (apply2 g1 v))) == v))) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall \mathrm{g1} \in \mathrm{chainGates},\; \forall \mathrm{g2} \in \mathrm{chainGates},\; \forall v \in \mathrm{probeStates},\; \mathrm{apply2}\mathopen{}\left(\mathrm{adj2}\mathopen{}\left(\mathrm{g1}\right),\,\mathrm{apply2}\mathopen{}\left(\mathrm{adj2}\mathopen{}\left(\mathrm{g2}\right),\,\mathrm{apply2}\mathopen{}\left(\mathrm{g2},\,\mathrm{apply2}\mathopen{}\left(\mathrm{g1},\,v\right)\right)\right)\right) = v = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Reversing a two-step transition (g1 then g2) walks back via adj2 g1 after adj2 g2 to recover the original referrer state.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-distinct_referrers_yield_distinct_next_superpositions">
<p class="thm-label"><strong>Theorem 595</strong> (<code>distinct_referrers_yield_distinct_next_superpositions</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_distinct_referrers_yield_distinct_next_superpositions.html">sealed</a>.</p>
<pre class="thm-statement"><code>allUnitaries.all (fun g =&gt; (List.range 4).all (fun i =&gt; (List.range 4).all (fun j =&gt; let vi := probeStates.getD i ket0 let vj := probeStates.getD j ket0 (apply2 g vi == apply2 g vj) == (i == j)))) = true</code></pre>
</div>
<p class="thm-remark">Every single-qubit gate in {I, X, Y, Z, S, T, H} is injective on distinct referrer vectors in [ket0, ket1, ketPlus, ketMinus].</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 16 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-oriented_direction_is_antisymmetric_between_forward_and_reverse">
<p class="thm-label"><strong>Theorem 596</strong> (<code>oriented_direction_is_antisymmetric_between_forward_and_reverse</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_oriented_direction_is_antisymmetric_between_forward_and_reverse.html">sealed</a>.</p>
<pre class="thm-statement"><code>exactGates.all (fun g =&gt; probeStates.all (fun v =&gt; let n := apply2 g v let fwd := direction v n let rev := direction n v rev == (zneg fwd.1, zneg fwd.2) &amp;&amp; zadd fwd.1 rev.1 == z0 &amp;&amp; zadd fwd.2 rev.2 == z0)) = true</code></pre>
</div>
<p class="thm-remark">The difference vector from referrer v to next superposition n is the exact negation of the reverse direction vector from n to v.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-doubling_chain_on_z9_units_comes_from_next_and_goes_to_next">
<p class="thm-label"><strong>Theorem 597</strong> (<code>doubling_chain_on_z9_units_comes_from_next_and_goes_to_next</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_doubling_chain_on_z9_units_comes_from_next_and_goes_to_next.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>u</mi><mo>∈</mo><mi>z9Units</mi><mo>,</mo><mrow><mrow><mrow><mrow><mrow><mi>prevStep</mi><mo>(</mo><mrow><mi>nextStep</mi><mo>(</mo><mi>u</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mi>u</mi></mrow><mo>∧</mo><mrow><mrow><mi>nextStep</mi><mo>(</mo><mrow><mi>prevStep</mi><mo>(</mo><mi>u</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mi>u</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>nextStep</mi><mo>(</mo><mi>u</mi><mo>)</mo></mrow><mo>∈</mo><mi>z9Units</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>prevStep</mi><mo>(</mo><mi>u</mi><mo>)</mo></mrow><mo>∈</mo><mi>z9Units</mi></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>z9Units.all (fun u =&gt; prevStep (nextStep u) == u &amp;&amp; nextStep (prevStep u) == u &amp;&amp; z9Units.contains (nextStep u) &amp;&amp; z9Units.contains (prevStep u)) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall u \in \mathrm{z9Units},\; \mathrm{prevStep}\mathopen{}\left(\mathrm{nextStep}\mathopen{}\left(u\right)\right) = u \land \mathrm{nextStep}\mathopen{}\left(\mathrm{prevStep}\mathopen{}\left(u\right)\right) = u \land \mathrm{nextStep}\mathopen{}\left(u\right) \in \mathrm{z9Units} \land \mathrm{prevStep}\mathopen{}\left(u\right) \in \mathrm{z9Units} = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">On the 6 units of ℤ/9, doubling (2u mod 9) and multiplying by 5 (5u mod 9) are mutual inverses forming a closed bidirectional chain.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-transition-control_projection_destroys_reversibility_and_referrer">
<p class="thm-label"><strong>Theorem 598</strong> (<code>control_projection_destroys_reversibility_and_referrer</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_transition_control_projection_destroys_reversibility_and_referrer.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mi>apply2</mi><mo>(</mo><mi>P0</mi><mo>,</mo><mi>ket0</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>apply2</mi><mo>(</mo><mi>P0</mi><mo>,</mo><mi>ketPlus</mi><mo>)</mo></mrow></mrow><mo>∧</mo><mrow><mrow><mi>apply2</mi><mo>(</mo><mrow><mi>adj2</mi><mo>(</mo><mi>P0</mi><mo>)</mo></mrow><mo>,</mo><mrow><mi>apply2</mi><mo>(</mo><mi>P0</mi><mo>,</mo><mi>ket1</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>≠</mo><mi>ket1</mi></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>(apply2 P0 ket0 == apply2 P0 ketPlus &amp;&amp; apply2 (adj2 P0) (apply2 P0 ket1) != ket1) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{apply2}\mathopen{}\left(\mathrm{P0},\,\mathrm{ket0}\right) = \mathrm{apply2}\mathopen{}\left(\mathrm{P0},\,\mathrm{ketPlus}\right) \land \mathrm{apply2}\mathopen{}\left(\mathrm{adj2}\mathopen{}\left(\mathrm{P0}\right),\,\mathrm{apply2}\mathopen{}\left(\mathrm{P0},\,\mathrm{ket1}\right)\right) \neq \mathrm{ket1} = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Control: non-unitary projection P0 collides distinct referrers (ket0 and ketPlus) and fails adjoint recovery on ket1.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

</div>
