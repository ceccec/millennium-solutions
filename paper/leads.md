---
title: "The open leads, named"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `leads.lean`

<p class="paper-src"><code>src/iso/9001-governance/leads.lean</code> · namespace <code>Leads</code> · 6 theorems · wing <code>the floor</code></p>

Each open lead is named here as the `leads` MCP tool reports it on the date below. Nothing in this file removes,
purges, or replaces an item: it only names them. An item is closed by the work its lead asks for, and this file
is then updated to say so. The report truncates some lists; the names below are the ones it prints in full.

<p class="paper-h">Definitions</p>

<pre class="thm-statement paper-defs"><code>span15 := (List.range 4).map (fun k =&gt; (2 ^ k) % 15)</code></pre>

<div class="thm" id="thm-leads-push_gate_allows_iff_closable_is_zero_independent_of_depositor">
<p class="thm-label"><strong>Theorem 391</strong> (<code>push_gate_allows_iff_closable_is_zero_independent_of_depositor</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_leads_push_gate_allows_iff_closable_is_zero_independent_of_depositor.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>c</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>15</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>15</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>pushAllowed</mi><mo>(</mo><mi>c</mi><mo>,</mo><mi>d</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>c</mi><mo>=</mo><mn>0</mn></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 16).all (fun c =&gt; (List.range 16).all (fun d =&gt; pushAllowed c d == (c == 0)))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall c \in \{0,\dots,15\},\; \forall d \in \{0,\dots,15\},\; \mathrm{pushAllowed}\mathopen{}\left(c,\,d\right) = c = 0</code></pre></details>
</div>
<p class="thm-remark">The push gate allows a push if and only if closable lead count is zero, across c, d ∈ 0..15.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 256 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-leads-push_gate_refuses_every_positive_closable_count">
<p class="thm-label"><strong>Theorem 392</strong> (<code>push_gate_refuses_every_positive_closable_count</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_leads_push_gate_refuses_every_positive_closable_count.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>c</mi><mo>∈</mo><mrow><mo>{</mo><mn>1</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>32</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>15</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>pushAllowed</mi><mo>(</mo><mi>c</mi><mo>,</mo><mi>d</mi><mo>)</mo></mrow><mo>=</mo><mi>false</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range' 1 32).all (fun c =&gt; (List.range 16).all (fun d =&gt; pushAllowed c d == false))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall c \in \{1,\dots,32\},\; \forall d \in \{0,\dots,15\},\; \mathrm{pushAllowed}\mathopen{}\left(c,\,d\right) = \mathrm{false}</code></pre></details>
</div>
<p class="thm-remark">Any positive closable lead count c ∈ 1..32 causes the push gate to return false.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 512 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-leads-adding_octave_gap_lands_on_an_exact_multiple_of_eight">
<p class="thm-label"><strong>Theorem 393</strong> (<code>adding_octave_gap_lands_on_an_exact_multiple_of_eight</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_leads_adding_octave_gap_lands_on_an_exact_multiple_of_eight.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>63</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mrow><mi>n</mi><mo>+</mo><mrow><mi>octaveGap</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow></mrow><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>0</mn></mrow><mo>∧</mo><mrow><mrow><mi>octaveGap</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow><mo>&lt;</mo><mn>8</mn></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 64).all (fun n =&gt; (n + octaveGap n) % 8 == 0 &amp;&amp; octaveGap n &lt; 8)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,63\},\; n + \mathrm{octaveGap}\mathopen{}\left(n\right) \bmod 8 = 0 \land \mathrm{octaveGap}\mathopen{}\left(n\right) &lt; 8</code></pre></details>
</div>
<p class="thm-remark">Adding octaveGap n &lt; 8 rounds any natural n &lt; 64 onto a multiple of 8.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 64 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-leads-octave_gap_is_zero_iff_already_an_exact_octave">
<p class="thm-label"><strong>Theorem 394</strong> (<code>octave_gap_is_zero_iff_already_an_exact_octave</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_leads_octave_gap_is_zero_iff_already_an_exact_octave.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>63</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>octaveGap</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow><mo>=</mo><mn>0</mn></mrow><mo>=</mo><mrow><mrow><mi>n</mi><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>0</mn></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 64).all (fun n =&gt; (octaveGap n == 0) == (n % 8 == 0))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,63\},\; \mathrm{octaveGap}\mathopen{}\left(n\right) = 0 = n \bmod 8 = 0</code></pre></details>
</div>
<p class="thm-remark">octaveGap n is zero across n &lt; 64 if and only if 8 divides n.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 64 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-leads-lead_partition_conserves_total_and_bounds_each_part">
<p class="thm-label"><strong>Theorem 395</strong> (<code>lead_partition_conserves_total_and_bounds_each_part</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_leads_lead_partition_conserves_total_and_bounds_each_part.html">sealed</a>.</p>
<pre class="thm-statement"><code>(List.range 8).all (fun c =&gt; (List.range 8).all (fun d =&gt; (List.range 8).all (fun u =&gt; let t := totalLeads c d u c ≤ t &amp;&amp; d ≤ t &amp;&amp; u ≤ t &amp;&amp; t - c - d == u)))</code></pre>
</div>
<p class="thm-remark">Total lead count is the disjoint sum closable + depositor + unbuilt on 0..7.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 512 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-leads-mod_fifteen_bridges_two_times_seven_and_eight_times_two_across_its_units">
<p class="thm-label"><strong>Theorem 396</strong> (<code>mod_fifteen_bridges_two_times_seven_and_eight_times_two_across_its_units</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_leads_mod_fifteen_bridges_two_times_seven_and_eight_times_two_across_its_units.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mrow><mn>2</mn><mo>⋅</mo><mn>7</mn></mrow><mo>=</mo><mn>14</mn></mrow><mo>∧</mo><mrow><mn>15</mn><mo>=</mo><mrow><mrow><mn>2</mn><mo>⋅</mo><mn>7</mn></mrow><mo>+</mo><mn>1</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mn>8</mn><mo>⋅</mo><mn>2</mn></mrow><mo>=</mo><mn>16</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mn>15</mn><mo>+</mo><mn>1</mn></mrow><mo>=</mo><mrow><mn>8</mn><mo>⋅</mo><mn>2</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mrow><mn>2</mn><mo>⋅</mo><mn>7</mn></mrow><mo>+</mo><mrow><mn>8</mn><mo>⋅</mo><mn>2</mn></mrow></mrow><mo>=</mo><mrow><mn>2</mn><mo>⋅</mo><mn>15</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mo>|</mo><mrow><mo>{</mo><mi>x</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>14</mn><mo>}</mo></mrow><mo>∣</mo><mi>isUnit15</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>}</mo></mrow><mo>|</mo></mrow><mo>=</mo><mn>8</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mo>|</mo><mrow><mo>{</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>14</mn><mo>}</mo></mrow><mo>∣</mo><mrow><mo>¬</mo><mrow><mi>isUnit15</mi><mo>(</mo><mi>d</mi><mo>)</mo></mrow></mrow><mo>}</mo></mrow><mo>|</mo></mrow><mo>=</mo><mn>7</mn></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>14</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>refl15</mi><mo>(</mo><mrow><mi>refl15</mi><mo>(</mo><mi>d</mi><mo>)</mo></mrow><mo>)</mo></mrow><mo>=</mo><mi>d</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>14</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mi>d</mi><mo>∈</mo><mi>span15</mi></mrow><mo>∨</mo><mrow><mi>d</mi><mo>∈</mo><mrow><mi>refl15</mi><mo>[</mo><mi>span15</mi><mo>]</mo></mrow></mrow></mrow><mo>=</mo><mrow><mi>isUnit15</mi><mo>(</mo><mi>d</mi><mo>)</mo></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>14</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>¬</mo><mrow><mrow><mi>d</mi><mo>∈</mo><mi>span15</mi></mrow><mo>∧</mo><mrow><mi>d</mi><mo>∈</mo><mrow><mi>refl15</mi><mo>[</mo><mi>span15</mi><mo>]</mo></mrow></mrow></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>y</mi><mo>∈</mo><mrow><mo>{</mo><mrow><mrow><mn>7</mn><mo>⋅</mo><mi>x</mi></mrow><mo>mod</mo><mn>15</mn></mrow><mo>∣</mo><mi>x</mi><mo>∈</mo><mi>span15</mi><mo>}</mo></mrow><mo>,</mo><mrow><mi>y</mi><mo>∈</mo><mrow><mi>refl15</mi><mo>[</mo><mi>span15</mi><mo>]</mo></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>2 * 7 = 14 ∧ 15 = 2 * 7 + 1 ∧ 8 * 2 = 16 ∧ 15 + 1 = 8 * 2 ∧ 2 * 7 + 8 * 2 = 2 * 15 ∧ ((List.range 15).filter isUnit15).length = 8 ∧ ((List.range 15).filter (fun d =&gt; !isUnit15 d)).length = 7 ∧ (List.range 15).all (fun d =&gt; refl15 (refl15 d) == d) ∧ (List.range 15).all (fun d =&gt; (span15.contains d || (span15.map refl15).contains d) == isUnit15 d) ∧ (List.range 15).all (fun d =&gt; !(span15.contains d &amp;&amp; (span15.map refl15).contains d)) ∧ (span15.map (fun x =&gt; (7 * x) % 15)).all (fun y =&gt; (span15.map refl15).contains y)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>2 \cdot 7 = 14 \land 15 = 2 \cdot 7 + 1 \land 8 \cdot 2 = 16 \land 15 + 1 = 8 \cdot 2 \land 2 \cdot 7 + 8 \cdot 2 = 2 \cdot 15 \land \left|\{\, x \in \{0,\dots,14\} \mid \mathrm{isUnit15}\mathopen{}\left(x\right) \,\}\right| = 8 \land \left|\{\, d \in \{0,\dots,14\} \mid \lnot \mathrm{isUnit15}\mathopen{}\left(d\right) \,\}\right| = 7 \land \forall d \in \{0,\dots,14\},\; \mathrm{refl15}\mathopen{}\left(\mathrm{refl15}\mathopen{}\left(d\right)\right) = d \land \forall d \in \{0,\dots,14\},\; d \in \mathrm{span15} \lor d \in \mathrm{refl15}[\mathrm{span15}] = \mathrm{isUnit15}\mathopen{}\left(d\right) \land \forall d \in \{0,\dots,14\},\; \lnot d \in \mathrm{span15} \land d \in \mathrm{refl15}[\mathrm{span15}] \land \forall y \in \{\, 7 \cdot x \bmod 15 \mid x \in \mathrm{span15} \,\},\; y \in \mathrm{refl15}[\mathrm{span15}]</code></pre></details>
</div>
<p class="thm-remark">Modulo 15, the 8 units split evenly between the doubling span {1,2,4,8} and its reflection {14,13,11,7}, leaving 7 non-units.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 81 cases. <span class="qed">□</span></p>

</div>
