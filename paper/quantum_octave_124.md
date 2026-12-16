---
title: "The 124-qubit Mermin sum — the UUID minus one hex digit — as eight UUID particles"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `quantum_octave_124.lean`

<p class="paper-src"><code>src/iso/iec-4879-quantum/quantum_octave_124.lean</code> · namespace <code>QuantumOctave124</code> · 8 theorems · wing <code>the machine</code></p>

WHY EIGHT PARTICLES (124 QUBITS). On the UUID's 124 payload bits (128 minus its 4-bit version nibble), particle b holds
the Pauli-string weights k with ⌊k/16⌋ = b (particle 7 covers 112..124). Each theorem verifies real GHZ expectations Re(iᵏ)
and evaluates its partial sum of the 124-qubit Mermin polynomial for recombination in quantum_uuid_cluster.lean.

<div class="thm" id="thm-quantum_octave_124-particle_zero_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1402</strong> (<code>particle_zero_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_zero_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>0</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>0</mn><mo>)</mo></mrow><mo>=</mo><mn>2207731770981467816</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 0 = true ∧ particleSum 0 = 2207731770981467816</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(0\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(0\right) = 2207731770981467816</code></pre></details>
</div>
<p class="thm-remark">Particle 0 of the 124-qubit Mermin sum (weights 0..15): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_one_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1403</strong> (<code>particle_one_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_one_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>1</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>1</mn><mo>)</mo></mrow><mo>=</mo><mn>115248474140745261396647375336</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 1 = true ∧ particleSum 1 = 115248474140745261396647375336</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(1\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(1\right) = 115248474140745261396647375336</code></pre></details>
</div>
<p class="thm-remark">Particle 1 of the 124-qubit Mermin sum (weights 16..31): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_two_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1404</strong> (<code>particle_two_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_two_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>2</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>2</mn><mo>)</mo></mrow><mo>=</mo><mn>70087461568327544489265647434286536</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 2 = true ∧ particleSum 2 = 70087461568327544489265647434286536</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(2\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(2\right) = 70087461568327544489265647434286536</code></pre></details>
</div>
<p class="thm-remark">Particle 2 of the 124-qubit Mermin sum (weights 32..47): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_three_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1405</strong> (<code>particle_three_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_three_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>3</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>3</mn><mo>)</mo></mrow><mo>=</mo><mn>12084539867274399785808019555594845576</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 3 = true ∧ particleSum 3 = 12084539867274399785808019555594845576</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(3\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(3\right) = 12084539867274399785808019555594845576</code></pre></details>
</div>
<p class="thm-remark">Particle 3 of the 124-qubit Mermin sum (weights 48..63): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_four_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1406</strong> (<code>particle_four_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_four_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>4</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>4</mn><mo>)</mo></mrow><mo>=</mo><mn>9091273897550055524364275883821099256</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 4 = true ∧ particleSum 4 = 9091273897550055524364275883821099256</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(4\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(4\right) = 9091273897550055524364275883821099256</code></pre></details>
</div>
<p class="thm-remark">Particle 4 of the 124-qubit Mermin sum (weights 64..79): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_five_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1407</strong> (<code>particle_five_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_five_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>5</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>5</mn><mo>)</mo></mrow><mo>=</mo><mn>21746580107261245372128218160439736</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 5 = true ∧ particleSum 5 = 21746580107261245372128218160439736</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(5\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(5\right) = 21746580107261245372128218160439736</code></pre></details>
</div>
<p class="thm-remark">Particle 5 of the 124-qubit Mermin sum (weights 80..95): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_six_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1408</strong> (<code>particle_six_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_six_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>6</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>6</mn><mo>)</mo></mrow><mo>=</mo><mn>10810135723442052600830956696</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 6 = true ∧ particleSum 6 = 10810135723442052600830956696</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(6\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(6\right) = 10810135723442052600830956696</code></pre></details>
</div>
<p class="thm-remark">Particle 6 of the 124-qubit Mermin sum (weights 96..111): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-quantum_octave_124-particle_seven_of_the_124_qubit_sum">
<p class="thm-label"><strong>Theorem 1409</strong> (<code>particle_seven_of_the_124_qubit_sum</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_quantumoctave124_particle_seven_of_the_124_qubit_sum.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>particleReal</mi><mo>(</mo><mn>7</mn><mo>)</mo></mrow><mo>=</mo><mi>true</mi></mrow><mo>∧</mo><mrow><mrow><mi>particleSum</mi><mo>(</mo><mn>7</mn><mo>)</mo></mrow><mo>=</mo><mn>32177891015042264</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>particleReal 7 = true ∧ particleSum 7 = 32177891015042264</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{particleReal}\mathopen{}\left(7\right) = \mathrm{true} \land \mathrm{particleSum}\mathopen{}\left(7\right) = 32177891015042264</code></pre></details>
</div>
<p class="thm-remark">Particle 7 of the 124-qubit Mermin sum (weights 112..124): real expectations and partial weighted sum.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

</div>
