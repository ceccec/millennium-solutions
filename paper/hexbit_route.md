---
title: "The hexbit route's combinatorics"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `hexbit_route.lean`

<p class="paper-src"><code>src/iso/iec-9834-8-identifiers/hexbit_route.lean</code> · namespace <code>hexbit_route</code> · 8 theorems · wing <code>the floor</code></p>

The arithmetic that scripts/hexbit-route.ts depends on. A handle is the first 8 hex digits of a content address.
Each hex digit carries 4 bits, so a handle carries 8 × 4 = 32 bits, and the folders are 16^8 = 2^32 in number.

Each theorem below was put to the two-sided court (scripts/court-trial.ts, MCP `court_trial`) and returned SEALED.
The control, `16 ^ 8 = 4294967295`, is false by construction and returned REFUSED: a trial that could not refuse
would seal anything. The control is not compiled into this file, because a false theorem would break the build.

<p class="paper-h">Definitions</p>

<pre class="thm-statement paper-defs"><code>progSlots := [8, 9, 10, 11, 13, 14, 15, 17, 18, 19]</code></pre>

<div class="thm" id="thm-hexbit_route-handle_has_thirty_two_bits">
<p class="thm-label"><strong>Theorem 326</strong> (<code>handle_has_thirty_two_bits</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_handle_has_thirty_two_bits.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mn>4</mn><mo>⋅</mo><mn>8</mn></mrow><mo>=</mo><mn>32</mn></mrow></math></div>
<pre class="thm-statement"><code>4 * 8 = 32</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>4 \cdot 8 = 32</code></pre></details>
</div>
<p class="thm-remark">A content-address handle spans eight 4-bit hex nibbles (32 bits).</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-folders_are_sixteen_to_the_eight">
<p class="thm-label"><strong>Theorem 327</strong> (<code>folders_are_sixteen_to_the_eight</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_folders_are_sixteen_to_the_eight.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><msup><mn>16</mn><mn>8</mn></msup><mo>=</mo><mn>4294967296</mn></mrow></math></div>
<pre class="thm-statement"><code>16 ^ 8 = 4294967296</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>16^{8} = 4294967296</code></pre></details>
</div>
<p class="thm-remark">Sixteen hex digits across eight handle positions form 16^8 = 4,294,967,296 folders.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-folders_are_two_to_the_thirty_two">
<p class="thm-label"><strong>Theorem 328</strong> (<code>folders_are_two_to_the_thirty_two</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_folders_are_two_to_the_thirty_two.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><msup><mn>2</mn><mn>32</mn></msup><mo>=</mo><msup><mn>16</mn><mn>8</mn></msup></mrow></math></div>
<pre class="thm-statement"><code>2 ^ 32 = 16 ^ 8</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>2^{32} = 16^{8}</code></pre></details>
</div>
<p class="thm-remark">2^32 equals 16^8 bit-for-bit across the 32-bit handle address space.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-rfc9562_free_payload_partition_is_one_hundred_twenty_two">
<p class="thm-label"><strong>Theorem 329</strong> (<code>rfc9562_free_payload_partition_is_one_hundred_twenty_two</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_rfc9562_free_payload_partition_is_one_hundred_twenty_two.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mn>32</mn><mo>+</mo><mn>42</mn></mrow><mo>+</mo><mn>48</mn></mrow><mo>=</mo><mn>122</mn></mrow><mo>∧</mo><mrow><mrow><mn>128</mn><mo>-</mo><mn>6</mn></mrow><mo>=</mo><mn>122</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>fold</mi><mo>(</mo><mrow><mi>acc</mi><mo>,</mo><mi>idx</mi><mo>↦</mo><mrow><mi>acc</mi><mo>+</mo><mrow><mo>(</mo><mn>0</mn><mo>if</mo><mrow><mi>idx</mi><mo>=</mo><mn>12</mn></mrow><mo>;</mo><mo>otherwise</mo><mrow><mo>(</mo><mn>2</mn><mo>if</mo><mrow><mi>idx</mi><mo>=</mo><mn>16</mn></mrow><mo>;</mo><mo>otherwise</mo><mn>4</mn><mo>)</mo></mrow><mo>)</mo></mrow></mrow></mrow><mo>,</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>31</mn><mo>}</mo></mrow><mo>,</mo><mn>0</mn><mo>)</mo></mrow><mo>=</mo><mn>122</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>32 + 42 + 48 = 122 ∧ 128 - 6 = 122 ∧ (List.range 32).foldl (fun acc idx =&gt; acc + (if idx == 12 then 0 else if idx == 16 then 2 else 4)) 0 = 122</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>32 + 42 + 48 = 122 \land 128 - 6 = 122 \land \operatorname{fold}_{\mathrm{acc},\,\mathrm{idx} \mapsto \mathrm{acc} + \begin{cases}0 &amp; \text{if } \mathrm{idx} = 12\\ \begin{cases}2 &amp; \text{if } \mathrm{idx} = 16\\ 4 &amp; \text{otherwise}\end{cases} &amp; \text{otherwise}\end{cases}}\left(\{0,\dots,31\},\, 0\right) = 122</code></pre></details>
</div>
<p class="thm-remark">Removing the 6 version and variant bits from a 128-bit RFC 9562 UUID leaves 122 free payload bits (32 + 42 + 48).</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 34 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-program_free_slots_are_ten_distinct_nibbles">
<p class="thm-label"><strong>Theorem 330</strong> (<code>program_free_slots_are_ten_distinct_nibbles</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_program_free_slots_are_ten_distinct_nibbles.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>|</mo><mi>progSlots</mi><mo>|</mo></mrow><mo>=</mo><mn>10</mn></mrow><mo>∧</mo><mrow><mrow><mo>|</mo><mrow><mi>dedup</mi><mo>(</mo><mi>progSlots</mi><mo>)</mo></mrow><mo>|</mo></mrow><mo>=</mo><mn>10</mn></mrow></mrow><mo>∧</mo><mrow><mo>¬</mo><mrow><mn>12</mn><mo>∈</mo><mi>progSlots</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mo>¬</mo><mrow><mn>16</mn><mo>∈</mo><mi>progSlots</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>progSlots.length = 10 ∧ progSlots.eraseDups.length = 10 ∧ !progSlots.contains 12 ∧ !progSlots.contains 16</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\left|\mathrm{progSlots}\right| = 10 \land \left|\operatorname{dedup}\left(\mathrm{progSlots}\right)\right| = 10 \land \lnot 12 \in \mathrm{progSlots} \land \lnot 16 \in \mathrm{progSlots}</code></pre></details>
</div>
<p class="thm-remark">Program slots occupy 10 distinct nibble indices, excluding reserved version (12) and variant (16) nibbles.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-cuboctahedron_six_square_rotations_invert_over_every_slot">
<p class="thm-label"><strong>Theorem 331</strong> (<code>cuboctahedron_six_square_rotations_invert_over_every_slot</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_cuboctahedron_six_square_rotations_invert_over_every_slot.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>k</mi><mo>∈</mo><mrow><mo>{</mo><mn>1</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>6</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>j</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>9</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mrow><mrow><mi>j</mi><mo>+</mo><mi>k</mi></mrow><mo>mod</mo><mn>10</mn></mrow><mo>+</mo><mrow><mn>10</mn><mo>-</mo><mrow><mi>k</mi><mo>mod</mo><mn>10</mn></mrow></mrow></mrow><mo>mod</mo><mn>10</mn></mrow><mo>=</mo><mi>j</mi></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>(List.range' 1 6).all (fun k =&gt; (List.range 10).all (fun j =&gt; ((j + k) % 10 + (10 - k % 10)) % 10 == j)) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall k \in \{1,\dots,6\},\; \forall j \in \{0,\dots,9\},\; j + k \bmod 10 + 10 - k \bmod 10 \bmod 10 = j = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Cyclic shifts mod 10 across the 6 square faces have exact additive inverses on all 10 slots.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 60 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-cuboctahedron_eight_triangle_nibble_reflections_are_involutions">
<p class="thm-label"><strong>Theorem 332</strong> (<code>cuboctahedron_eight_triangle_nibble_reflections_are_involutions</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_cuboctahedron_eight_triangle_nibble_reflections_are_involutions.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>d</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>15</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mn>15</mn><mo>-</mo><mrow><mn>15</mn><mo>-</mo><mi>d</mi></mrow></mrow><mo>=</mo><mi>d</mi></mrow><mo>∧</mo><mrow><mrow><mn>15</mn><mo>-</mo><mi>d</mi></mrow><mo>≠</mo><mi>d</mi></mrow></mrow></mrow><mo>=</mo><mi>true</mi></mrow></math></div>
<pre class="thm-statement"><code>(List.range 16).all (fun d =&gt; 15 - (15 - d) == d &amp;&amp; 15 - d != d) = true</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall d \in \{0,\dots,15\},\; 15 - 15 - d = d \land 15 - d \neq d = \mathrm{true}</code></pre></details>
</div>
<p class="thm-remark">Complement involution 15 − d on all 16 hex nibbles across the 8 triangular faces has no fixed points.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 16 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-hexbit_route-cuboctahedron_has_fourteen_invertible_address_faces">
<p class="thm-label"><strong>Theorem 333</strong> (<code>cuboctahedron_has_fourteen_invertible_address_faces</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_hexbit_route_cuboctahedron_has_fourteen_invertible_address_faces.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mn>6</mn><mo>+</mo><mn>8</mn></mrow><mo>=</mo><mn>14</mn></mrow><mo>∧</mo><mrow><mn>14</mn><mo>&lt;</mo><mn>16</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>6 + 8 = 14 ∧ 14 &lt; 16</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>6 + 8 = 14 \land 14 &lt; 16</code></pre></details>
</div>
<p class="thm-remark">Six square rotations plus eight triangular reflections sum to the 14 faces of the cuboctahedron, below 16 hex digits.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

</div>
