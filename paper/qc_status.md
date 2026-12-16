---
title: "The quantum-computer status as universal logic — incomplete, refuted, and complete over arbitrary gap lists"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `qc_status.lean`

<p class="paper-src"><code>src/iso/iec-4879-quantum/qc_status.lean</code> · namespace <code>QcStatus</code> · 12 theorems · wing <code>the machine</code></p>

This file seals the LOGIC of the three-valued status (`refuted`, `incomplete`, `complete`) and the
partition of any gap list `gs : List (Bool × Bool)` into software/proof criteria (`!isWorld`) and
world criteria (`isWorld`).

No hardcoded gap tables or constant-Boolean theorems live here: whether specific software or world
criteria are open is read dynamically from the live ledger and live measurements by the callers, while
the kernel proves the universal laws that hold for every gap list `gs` and every status input.

<div class="thm" id="thm-qc_status-the_status_function_covers_its_three_cases">
<p class="thm-label"><strong>Theorem 1342</strong> (<code>the_status_function_covers_its_three_cases</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_the_status_function_covers_its_three_cases.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>false</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.incomplete</mi></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.complete</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>true</mi><mo>,</mo><mi>false</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.refuted</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>true</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.refuted</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>statusOf false false = Status.incomplete ∧ statusOf false true = Status.complete ∧ statusOf true false = Status.refuted ∧ statusOf true true = Status.refuted</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{false}\right) = \mathrm{Status.incomplete} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{true}\right) = \mathrm{Status.complete} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{true},\,\mathrm{false}\right) = \mathrm{Status.refuted} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{true},\,\mathrm{true}\right) = \mathrm{Status.refuted}</code></pre></details>
</div>
<p class="thm-remark">statusOf maps (disproven, done) across its three output variants: incomplete, complete, and refuted.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-the_three_states_are_distinct">
<p class="thm-label"><strong>Theorem 1343</strong> (<code>the_three_states_are_distinct</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_the_three_states_are_distinct.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>Status.refuted</mi><mo>≠</mo><mi>Status.incomplete</mi></mrow><mo>∧</mo><mrow><mi>Status.incomplete</mi><mo>≠</mo><mi>Status.complete</mi></mrow></mrow><mo>∧</mo><mrow><mi>Status.refuted</mi><mo>≠</mo><mi>Status.complete</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>Status.refuted ≠ Status.incomplete ∧ Status.incomplete ≠ Status.complete ∧ Status.refuted ≠ Status.complete</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{Status.refuted} \neq \mathrm{Status.incomplete} \land \mathrm{Status.incomplete} \neq \mathrm{Status.complete} \land \mathrm{Status.refuted} \neq \mathrm{Status.complete}</code></pre></details>
</div>
<p class="thm-remark">Pairwise distinctness of refuted, incomplete, and complete.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 3 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-the_boolean_collapses_refuted_and_incomplete">
<p class="thm-label"><strong>Theorem 1344</strong> (<code>the_boolean_collapses_refuted_and_incomplete</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_the_boolean_collapses_refuted_and_incomplete.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mi>toBool</mi><mo>(</mo><mi>Status.refuted</mi><mo>)</mo></mrow><mo>=</mo><mi>false</mi></mrow><mo>∧</mo><mrow><mrow><mi>toBool</mi><mo>(</mo><mi>Status.incomplete</mi><mo>)</mo></mrow><mo>=</mo><mi>false</mi></mrow></mrow><mo>∧</mo><mrow><mi>Status.refuted</mi><mo>≠</mo><mi>Status.incomplete</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>toBool Status.refuted = false ∧ toBool Status.incomplete = false ∧ Status.refuted ≠ Status.incomplete</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{toBool}\mathopen{}\left(\mathrm{Status.refuted}\right) = \mathrm{false} \land \mathrm{toBool}\mathopen{}\left(\mathrm{Status.incomplete}\right) = \mathrm{false} \land \mathrm{Status.refuted} \neq \mathrm{Status.incomplete}</code></pre></details>
</div>
<p class="thm-remark">toBool maps both refuted and incomplete to false despite their distinctness.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 3 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-only_complete_reads_true">
<p class="thm-label"><strong>Theorem 1345</strong> (<code>only_complete_reads_true</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_only_complete_reads_true.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mi>toBool</mi><mo>(</mo><mi>Status.complete</mi><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>toBool</mi><mo>(</mo><mi>Status.incomplete</mi><mo>)</mo></mrow><mo>=</mo><mi>false</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>toBool</mi><mo>(</mo><mi>Status.refuted</mi><mo>)</mo></mrow><mo>=</mo><mi>false</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>toBool Status.complete = true ∧ toBool Status.incomplete = false ∧ toBool Status.refuted = false</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{toBool}\mathopen{}\left(\mathrm{Status.complete}\right) = \mathrm{true} \land \mathrm{toBool}\mathopen{}\left(\mathrm{Status.incomplete}\right) = \mathrm{false} \land \mathrm{toBool}\mathopen{}\left(\mathrm{Status.refuted}\right) = \mathrm{false}</code></pre></details>
</div>
<p class="thm-remark">toBool returns true only on Status.complete and false on the other two variants.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 3 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-the_verdict_has_four_cases">
<p class="thm-label"><strong>Theorem 1346</strong> (<code>the_verdict_has_four_cases</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_the_verdict_has_four_cases.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.complete</mi></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>false</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.incomplete</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>true</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.refuted</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>true</mi><mo>,</mo><mi>false</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.refuted</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>statusOf false true = Status.complete ∧ statusOf false false = Status.incomplete ∧ statusOf true true = Status.refuted ∧ statusOf true false = Status.refuted</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{true}\right) = \mathrm{Status.complete} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{false}\right) = \mathrm{Status.incomplete} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{true},\,\mathrm{true}\right) = \mathrm{Status.refuted} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{true},\,\mathrm{false}\right) = \mathrm{Status.refuted}</code></pre></details>
</div>
<p class="thm-remark">Exhaustive four-case table of statusOf over (disproven, done) booleans.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-complete_needs_all_evidence_present">
<p class="thm-label"><strong>Theorem 1347</strong> (<code>complete_needs_all_evidence_present</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_complete_needs_all_evidence_present.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.complete</mi></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>false</mi><mo>)</mo></mrow><mo>≠</mo><mi>Status.complete</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>statusOf false true = Status.complete ∧ statusOf false false ≠ Status.complete</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{true}\right) = \mathrm{Status.complete} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{false}\right) \neq \mathrm{Status.complete}</code></pre></details>
</div>
<p class="thm-remark">complete requires done = true alongside disproven = false.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-incomplete_needs_some_evidence_absent">
<p class="thm-label"><strong>Theorem 1348</strong> (<code>incomplete_needs_some_evidence_absent</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_incomplete_needs_some_evidence_absent.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>false</mi><mo>)</mo></mrow><mo>=</mo><mi>Status.incomplete</mi></mrow><mo>∧</mo><mrow><mrow><mi>statusOf</mi><mo>(</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>)</mo></mrow><mo>≠</mo><mi>Status.incomplete</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>statusOf false false = Status.incomplete ∧ statusOf false true ≠ Status.incomplete</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{false}\right) = \mathrm{Status.incomplete} \land \mathrm{statusOf}\mathopen{}\left(\mathrm{false},\,\mathrm{true}\right) \neq \mathrm{Status.incomplete}</code></pre></details>
</div>
<p class="thm-remark">incomplete arises when disproven = false and done = false.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-all_closed_iff_software_and_world_closed">
<p class="thm-label"><strong>Theorem 1349</strong> (<code>all_closed_iff_software_and_world_closed</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_all_closed_iff_software_and_world_closed.html">sealed</a>.</p>
<pre class="thm-statement"><code>∀ (gs : List (Bool × Bool)), allClosed gs = (softwareClosed gs &amp;&amp; worldClosed gs)</code></pre>
</div>
<p class="thm-remark">── 3 · UNIVERSAL LAWS OVER ARBITRARY GAP LISTS AND STATUS INPUTS ──────────────────────────────────────── Every criterion list `gs` satisfies `allClosed gs = (softwareClosed gs &amp;&amp; worldClosed gs)`: closing all software criteria leaves `allClosed gs` equal to `worldClosed gs`, and any open world or software criterion forces `allClosed gs = false`.</p>
<p class="thm-proof"><em>Proof.</em> <code>by
  intro</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-open_world_gap_keeps_all_closed_false">
<p class="thm-label"><strong>Theorem 1350</strong> (<code>open_world_gap_keeps_all_closed_false</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_open_world_gap_keeps_all_closed_false.html">sealed</a>.</p>
<pre class="thm-statement"><code>∀ (gs : List (Bool × Bool)), worldClosed gs = false → allClosed gs = false</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by
  intro</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-open_software_gap_keeps_all_closed_false">
<p class="thm-label"><strong>Theorem 1351</strong> (<code>open_software_gap_keeps_all_closed_false</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_open_software_gap_keeps_all_closed_false.html">sealed</a>.</p>
<pre class="thm-statement"><code>∀ (gs : List (Bool × Bool)), softwareClosed gs = false → allClosed gs = false</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by
  intro</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-complete_iff_not_disproven_and_done">
<p class="thm-label"><strong>Theorem 1352</strong> (<code>complete_iff_not_disproven_and_done</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_complete_iff_not_disproven_and_done.html">sealed</a>.</p>
<pre class="thm-statement"><code>∀ (disproven done : Bool), statusOf disproven done = Status.complete ↔ disproven = false ∧ done = true</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by
  intro</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-qc_status-toBool_true_iff_complete">
<p class="thm-label"><strong>Theorem 1353</strong> (<code>toBool_true_iff_complete</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_qcstatus_toBool_true_iff_complete.html">sealed</a>.</p>
<pre class="thm-statement"><code>∀ (s : Status), toBool s = true ↔ s = Status.complete</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by
  intro</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

</div>
