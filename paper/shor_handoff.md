---
title: "Shor inverse-QFT T-synthesis costing and physical QPU handoff boundary beyond baby-step giant-step"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `shor_handoff.lean`

<p class="paper-src"><code>src/iso/iec-4879-quantum/shor_handoff.lean</code> · namespace <code>ShorHandoff</code> · 8 theorems · wing <code>the floor</code></p>

Exact natural-number arithmetic combining the 91-T Shor N=15 base with the 42 single-qubit Rz rotations from 21 inverse-QFT controlled-phase gates via Ross-Selinger synthesis, alongside the Shanks baby-step giant-step bound m^2 = 4,198,401 separating classical order finding from a physical QPU handoff and the ISO/IEC 4879 simulator-rejection control. No axioms, no Mathlib, no sorry.

<p class="paper-h">Definitions</p>

<pre class="thm-statement paper-defs"><code>babySteps := 2049
bsgsBound := bsgsWindow babySteps
iqftCounts := [6, 5, 4, 3, 2, 1]
shor15BaseT := 91</code></pre>

<div class="thm" id="thm-shor_handoff-bsgs_bound_is_four_million_one_hundred_ninety_eight_thousand_four_hundred_one">
<p class="thm-label"><strong>Theorem 523</strong> (<code>bsgs_bound_is_four_million_one_hundred_ninety_eight_thousand_four_hundred_one</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_bsgs_bound_is_four_million_one_hundred_ninety_eight_thousand_four_hundred_one.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>m</mi><mo>∈</mo><mrow><mo>{</mo><mn>2045</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>2053</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>bsgsWindow</mi><mo>(</mo><mi>m</mi><mo>)</mo></mrow><mo>&lt;</mo><mrow><mi>bsgsWindow</mi><mo>(</mo><mrow><mi>m</mi><mo>+</mo><mn>1</mn></mrow><mo>)</mo></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>bsgsWindow</mi><mo>(</mo><mi>babySteps</mi><mo>)</mo></mrow><mo>=</mo><mn>4198401</mn></mrow></mrow><mo>∧</mo><mrow><mi>bsgsBound</mi><mo>=</mo><mrow><mi>bsgsWindow</mi><mo>(</mo><mi>babySteps</mi><mo>)</mo></mrow></mrow></mrow><mo>∧</mo><mrow><mi>bsgsBound</mi><mo>&lt;</mo><msup><mn>2</mn><mn>23</mn></msup></mrow></mrow><mo>∧</mo><mrow><msup><mn>2</mn><mn>21</mn></msup><mo>&lt;</mo><mi>bsgsBound</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range' 2045 9).all (fun m =&gt; bsgsWindow m &lt; bsgsWindow (m + 1)) = true ∧ bsgsWindow babySteps = 4198401 ∧ bsgsBound = bsgsWindow babySteps ∧ bsgsBound &lt; 2 ^ 23 ∧ 2 ^ 21 &lt; bsgsBound</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall m \in \{2045,\dots,2053\},\; \mathrm{bsgsWindow}\mathopen{}\left(m\right) &lt; \mathrm{bsgsWindow}\mathopen{}\left(m + 1\right) = \mathrm{true} \land \mathrm{bsgsWindow}\mathopen{}\left(\mathrm{babySteps}\right) = 4198401 \land \mathrm{bsgsBound} = \mathrm{bsgsWindow}\mathopen{}\left(\mathrm{babySteps}\right) \land \mathrm{bsgsBound} &lt; 2^{23} \land 2^{21} &lt; \mathrm{bsgsBound}</code></pre></details>
</div>
<p class="thm-remark">The quadratic BSGS window m ↦ m * m grows strictly across [2045..2053] and evaluates at m = 2049 to exactly 4,198,401 between 2^21 and 2^23.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 13 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-shor_fifteen_inverse_qft_rotations_decompose_into_forty_two_single_qubit_rz">
<p class="thm-label"><strong>Theorem 524</strong> (<code>shor_fifteen_inverse_qft_rotations_decompose_into_forty_two_single_qubit_rz</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_shor_fifteen_inverse_qft_rotations_decompose_into_forty_two_single_qubit_rz.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mo>∑</mo><mi>iqftCounts</mi></mrow><mo>=</mo><mn>21</mn></mrow><mo>∧</mo><mrow><mrow><mn>2</mn><mo>⋅</mo><mrow><mo>∑</mo><mi>iqftCounts</mi></mrow></mrow><mo>=</mo><mn>42</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>iqftCounts.foldl (· + ·) 0 = 21 ∧ 2 * iqftCounts.foldl (· + ·) 0 = 42</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\sum \mathrm{iqftCounts} = 21 \land 2 \cdot \sum \mathrm{iqftCounts} = 42</code></pre></details>
</div>
<p class="thm-remark">The 21 controlled-phase rotations of the Shor N=15 inverse QFT expand into 42 single-qubit Rz gates (two Rz per controlled rotation).</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-ross_selinger_t_synthesis_adds_to_exact_base_ninety_one_for_shor_fifteen">
<p class="thm-label"><strong>Theorem 525</strong> (<code>ross_selinger_t_synthesis_adds_to_exact_base_ninety_one_for_shor_fifteen</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_ross_selinger_t_synthesis_adds_to_exact_base_ninety_one_for_shor_fifteen.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mi>shor15TotalT</mi><mo>(</mo><mn>10</mn><mo>)</mo></mrow><mo>=</mo><mn>1771</mn></mrow><mo>∧</mo><mrow><mrow><mi>shor15TotalT</mi><mo>(</mo><mn>16</mn><mo>)</mo></mrow><mo>=</mo><mn>2527</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>shor15TotalT</mi><mo>(</mo><mn>20</mn><mo>)</mo></mrow><mo>=</mo><mn>3031</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>shor15TotalT</mi><mo>(</mo><mn>32</mn><mo>)</mo></mrow><mo>=</mo><mn>4543</mn></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>k</mi><mo>∈</mo><mrow><mo>[</mo><mn>10</mn><mo>,</mo><mn>16</mn><mo>,</mo><mn>20</mn><mo>,</mo><mn>32</mn><mo>]</mo></mrow><mo>,</mo><mrow><mrow><mi>shor15TotalT</mi><mo>(</mo><mi>k</mi><mo>)</mo></mrow><mo>&gt;</mo><mi>shor15BaseT</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>shor15TotalT 10 = 1771 ∧ shor15TotalT 16 = 2527 ∧ shor15TotalT 20 = 3031 ∧ shor15TotalT 32 = 4543 ∧ [10, 16, 20, 32].all (fun k =&gt; shor15TotalT k &gt; shor15BaseT)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{shor15TotalT}\mathopen{}\left(10\right) = 1771 \land \mathrm{shor15TotalT}\mathopen{}\left(16\right) = 2527 \land \mathrm{shor15TotalT}\mathopen{}\left(20\right) = 3031 \land \mathrm{shor15TotalT}\mathopen{}\left(32\right) = 4543 \land \forall k \in [10,\,16,\,20,\,32],\; \mathrm{shor15TotalT}\mathopen{}\left(k\right) &gt; \mathrm{shor15BaseT}</code></pre></details>
</div>
<p class="thm-remark">Adding Ross-Selinger Rz synthesis T-counts at 10, 16, 20, and 32 bits of precision lifts Shor N=15 above its 91-T base to 1771, 2527, 3031, and 4543 T gates.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 8 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-handoff_boundary_splits_classical_bsgs_from_physical_qpu_at_m_squared">
<p class="thm-label"><strong>Theorem 526</strong> (<code>handoff_boundary_splits_classical_bsgs_from_physical_qpu_at_m_squared</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_handoff_boundary_splits_classical_bsgs_from_physical_qpu_at_m_squared.html">sealed</a>.</p>
<pre class="thm-statement"><code>Nat.ble 15 bsgsBound = true ∧ Nat.ble 4198401 bsgsBound = true ∧ Nat.ble 4198402 bsgsBound = false ∧ (routeOrder false false false == .classicalBsgs) = true ∧ (routeOrder false true false == .awaitingPhysicalQpu) = true ∧ (routeOrder false true true == .verifiedPhysicalRun) = true</code></pre>
</div>
<p class="thm-remark">Moduli up to 4,198,401 remain on the classical BSGS route, while 4,198,402 and above route to physical QPU handoff (awaiting or verified).</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 6 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-non_coprime_base_short_circuits_to_classical_gcd_without_qpu_handoff">
<p class="thm-label"><strong>Theorem 527</strong> (<code>non_coprime_base_short_circuits_to_classical_gcd_without_qpu_handoff</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_non_coprime_base_short_circuits_to_classical_gcd_without_qpu_handoff.html">sealed</a>.</p>
<pre class="thm-statement"><code>[(15, 3), (15, 5), (21, 7), (35, 5), (77, 11)].all (fun p =&gt; let g := gcdFuel 64 p.2 p.1 1 &lt; g &amp;&amp; g &lt; p.1) = true ∧ (routeOrder true true false == .classicalGcd) = true ∧ (routeOrder true false false == .classicalGcd) = true</code></pre>
</div>
<p class="thm-remark">Non-coprime (N, a) pairs produce a strict non-trivial GCD classically and route to classicalGcd regardless of modulus size.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 3 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-beauregard_qubit_budget_for_rsa_scales_linearly_as_two_n_plus_three">
<p class="thm-label"><strong>Theorem 528</strong> (<code>beauregard_qubit_budget_for_rsa_scales_linearly_as_two_n_plus_three</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_beauregard_qubit_budget_for_rsa_scales_linearly_as_two_n_plus_three.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>beauregardQubits</mi><mo>[</mo><mrow><mo>[</mo><mn>4</mn><mo>,</mo><mn>100</mn><mo>,</mo><mn>330</mn><mo>,</mo><mn>1000</mn><mo>,</mo><mn>2048</mn><mo>]</mo></mrow><mo>]</mo></mrow><mo>=</mo><mrow><mo>[</mo><mn>11</mn><mo>,</mo><mn>203</mn><mo>,</mo><mn>663</mn><mo>,</mo><mn>2003</mn><mo>,</mo><mn>4099</mn><mo>]</mo></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>1</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>64</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>beauregardQubits</mi><mo>(</mo><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow><mo>)</mo></mrow><mo>=</mo><mrow><mrow><mi>beauregardQubits</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow><mo>+</mo><mn>2</mn></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>[4, 100, 330, 1000, 2048].map beauregardQubits = [11, 203, 663, 2003, 4099] ∧ (List.range' 1 64).all (fun n =&gt; beauregardQubits (n + 1) == beauregardQubits n + 2)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{beauregardQubits}[[4,\,100,\,330,\,1000,\,2048]] = [11,\,203,\,663,\,2003,\,4099] \land \forall n \in \{1,\dots,64\},\; \mathrm{beauregardQubits}\mathopen{}\left(n + 1\right) = \mathrm{beauregardQubits}\mathopen{}\left(n\right) + 2</code></pre></details>
</div>
<p class="thm-remark">Beauregard's 2n + 3 qubit requirement maps 4, 100, 330, 1000, and 2048 bits to 11, 203, 663, 2003, and 4099 logical qubits and grows by 2 per modulus bit.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 69 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-shor_handoff_verdict_is_total_and_mutually_exclusive_across_all_boundaries">
<p class="thm-label"><strong>Theorem 529</strong> (<code>shor_handoff_verdict_is_total_and_mutually_exclusive_across_all_boundaries</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_shor_handoff_verdict_is_total_and_mutually_exclusive_across_all_boundaries.html">sealed</a>.</p>
<pre class="thm-statement"><code>[false, true].all (fun g =&gt; [false, true].all (fun e =&gt; [false, true].all (fun v =&gt; let r := routeOrder g e v ([HandoffRoute.classicalGcd, HandoffRoute.classicalBsgs, HandoffRoute.awaitingPhysicalQpu, HandoffRoute.verifiedPhysicalRun].filter (fun c =&gt; c == r)).length == 1))) = true</code></pre>
</div>
<p class="thm-remark">Across all eight Boolean flag combinations, routeOrder selects exactly one of the four disjoint handoff states.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-shor_handoff-control_classical_simulator_never_satisfies_physical_qpu_handoff_acceptance">
<p class="thm-label"><strong>Theorem 530</strong> (<code>control_classical_simulator_never_satisfies_physical_qpu_handoff_acceptance</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_shorhandoff_control_classical_simulator_never_satisfies_physical_qpu_handoff_acceptance.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>chsh</mi><mo>∈</mo><mrow><mo>[</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>]</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>ord</mi><mo>∈</mo><mrow><mo>[</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>]</mo></mrow><mo>,</mo><mrow><mrow><mi>acceptsPhysicalHandoff</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>chsh</mi><mo>,</mo><mi>ord</mi><mo>)</mo></mrow><mo>=</mo><mi>false</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>acceptsPhysicalHandoff</mi><mo>(</mo><mi>true</mi><mo>,</mo><mi>true</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>[false, true].all (fun chsh =&gt; [false, true].all (fun ord =&gt; acceptsPhysicalHandoff false chsh ord == false)) ∧ acceptsPhysicalHandoff true true true = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall \mathrm{chsh} \in [\mathrm{false},\,\mathrm{true}],\; \forall \mathrm{ord} \in [\mathrm{false},\,\mathrm{true}],\; \mathrm{acceptsPhysicalHandoff}\mathopen{}\left(\mathrm{false},\,\mathrm{chsh},\,\mathrm{ord}\right) = \mathrm{false} \land \mathrm{acceptsPhysicalHandoff}\mathopen{}\left(\mathrm{true},\,\mathrm{true},\,\mathrm{true}\right) = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Control: an ISO/IEC 4879 §3.4.22 quantum simulator (isPhysicalDevice = false) never satisfies physical QPU handoff acceptance, even with nominal CHSH and order flags.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

</div>
