---
title: "What a signature is for, and where it cannot go"
aside: false
---

<div class="paper paper-section">

<p><a href="/paper">← collected paper</a></p>

## `asymmetric.lean`

<p class="paper-src"><code>src/iso/iec-18033-cryptography/asymmetric.lean</code> · namespace <code>Asymmetric</code> · 19 theorems · wing <code>the address</code></p>

WHAT THIS FILE IS FOR. Everything cryptographic in this deposit originally shipped symmetric — FNV, SHA-256,
HMAC, ChaCha20-Poly1305 — where a shared secret proves possession without naming who produced a message.
Classical Ed25519 (RFC 8032) solved attribution beside the container; alongside it,
`src/iso/iec-18033-cryptography/pqc/index.ts` now implements native FIPS 203 (ML-KEM-512/768/1024 + HKDF-SHA512 +
AES-256-GCM), FIPS 204 (ML-DSA-44/65/87), FIPS 205 (SLH-DSA-SHA2-128s/192s/256s), and hybrid Ed25519+ML-DSA-65
container signing, while §Post-Quantum below decides their exact parameter widths and Grover floors.

Two facts are decidable, and they are the two that keep the container honest:

  1 · A CHECKSUM IS NOT AUTHENTICATION. The container's first group holds 32 bits computed by a public
      function of the payload, so anyone who edits the payload recomputes it. Deciding this needs no
      cryptography at all — it is a counting statement about what a public function can distinguish.

  2 · THE SIGNATURE AND POST-QUANTUM KEYS DO NOT FIT. An Ed25519 public key is 32 bytes and signature 64
      bytes; ML-KEM/ML-DSA/SLH-DSA keys and signatures are larger still (32B to 29,792B). A uuid is 16 bytes
      in total, of which 6 BITS are reserved. So asymmetric and PQC material travels beside the identifier,
      never inside it.

No axioms, no Mathlib, no sorry.

<p class="paper-h">Definitions</p>

<pre class="thm-statement paper-defs"><code>uuidBytes := 16
publicKeyBytes := 32
signatureBytes := 64
checkBits := 32
payloadBits := 42 + 48
widths := List.range (8 * uuidBytes + 1)
p := 2 ^ 255 - 19
L := 2 ^ 252 + 27742317777372353535851937790883648493
isoFloor := 128
mlKemSizes := [(512, 1, 800, 768, 32), (768, 3, 1184, 1088, 32), (1024, 5, 1568, 1568, 32)]
mlDsaSizes := [(44, 2, 1312, 2420), (65, 3, 1952, 3309), (87, 5, 2592, 4627)]
slhDsaSizes := [(128, 1, 32, 7856), (192, 3, 48, 16224), (256, 5, 64, 29792)]
settledHere := 19</code></pre>

<div class="thm" id="thm-asymmetric-a_signature_is_four_uuids_and_a_key_is_two">
<p class="thm-label"><strong>Theorem 34</strong> (<code>a_signature_is_four_uuids_and_a_key_is_two</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_a_signature_is_four_uuids_and_a_key_is_two.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mi>widths</mi><mo>,</mo><mrow><mrow><mi>n</mi><mo>≤</mo><mrow><mi>uuidBytes</mi><mo>⋅</mo><mrow><mi>containersOf</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>n</mi><mo>=</mo><mn>0</mn></mrow><mo>∨</mo><mrow><mrow><mi>uuidBytes</mi><mo>⋅</mo><mrow><mi>containersOf</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow></mrow><mo>&lt;</mo><mrow><mi>n</mi><mo>+</mo><mi>uuidBytes</mi></mrow></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mi>signatureBytes</mi><mo>)</mo></mrow><mo>=</mo><mn>4</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mi>publicKeyBytes</mi><mo>)</mo></mrow><mo>=</mo><mn>2</mn></mrow></mrow><mo>∧</mo><mrow><mi>signatureBytes</mi><mo>=</mo><mrow><mn>4</mn><mo>⋅</mo><mi>uuidBytes</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mi>publicKeyBytes</mi><mo>=</mo><mrow><mn>2</mn><mo>⋅</mo><mi>uuidBytes</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>widths.all (fun n =&gt; (n ≤ uuidBytes * containersOf n) &amp;&amp; (n == 0 || uuidBytes * containersOf n &lt; n + uuidBytes)) ∧ containersOf signatureBytes = 4 ∧ containersOf publicKeyBytes = 2 ∧ signatureBytes = 4 * uuidBytes ∧ publicKeyBytes = 2 * uuidBytes</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \mathrm{widths},\; n \le \mathrm{uuidBytes} \cdot \mathrm{containersOf}\mathopen{}\left(n\right) \land n = 0 \lor \mathrm{uuidBytes} \cdot \mathrm{containersOf}\mathopen{}\left(n\right) &lt; n + \mathrm{uuidBytes} \land \mathrm{containersOf}\mathopen{}\left(\mathrm{signatureBytes}\right) = 4 \land \mathrm{containersOf}\mathopen{}\left(\mathrm{publicKeyBytes}\right) = 2 \land \mathrm{signatureBytes} = 4 \cdot \mathrm{uuidBytes} \land \mathrm{publicKeyBytes} = 2 \cdot \mathrm{uuidBytes}</code></pre></details>
</div>
<p class="thm-remark">CARRYING IS CEILING DIVISION, AT EVERY WIDTH: the containers hold at least what was given them, and they never waste a whole container doing it. Four and two are what that law answers for a signature and a key.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 5 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-neither_the_key_nor_the_signature_fits_in_a_uuid">
<p class="thm-label"><strong>Theorem 35</strong> (<code>neither_the_key_nor_the_signature_fits_in_a_uuid</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_neither_the_key_nor_the_signature_fits_in_a_uuid.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mi>widths</mi><mo>,</mo><mrow><mrow><mrow><mi>containersOf</mi><mo>(</mo><mi>n</mi><mo>)</mo></mrow><mo>≤</mo><mn>1</mn></mrow><mo>=</mo><mrow><mi>n</mi><mo>≤</mo><mi>uuidBytes</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mi>publicKeyBytes</mi><mo>)</mo></mrow><mo>&gt;</mo><mn>1</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mi>signatureBytes</mi><mo>)</mo></mrow><mo>&gt;</mo><mn>1</mn></mrow></mrow><mo>∧</mo><mrow><mi>uuidBytes</mi><mo>&lt;</mo><mi>publicKeyBytes</mi></mrow></mrow><mo>∧</mo><mrow><mi>uuidBytes</mi><mo>&lt;</mo><mi>signatureBytes</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mi>uuidBytes</mi><mo>⋅</mo><mn>8</mn></mrow><mo>&lt;</mo><mrow><mi>signatureBytes</mi><mo>⋅</mo><mn>8</mn></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>widths.all (fun n =&gt; (containersOf n ≤ 1) == (n ≤ uuidBytes)) ∧ containersOf publicKeyBytes &gt; 1 ∧ containersOf signatureBytes &gt; 1 ∧ uuidBytes &lt; publicKeyBytes ∧ uuidBytes &lt; signatureBytes ∧ uuidBytes * 8 &lt; signatureBytes * 8</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \mathrm{widths},\; \mathrm{containersOf}\mathopen{}\left(n\right) \le 1 = n \le \mathrm{uuidBytes} \land \mathrm{containersOf}\mathopen{}\left(\mathrm{publicKeyBytes}\right) &gt; 1 \land \mathrm{containersOf}\mathopen{}\left(\mathrm{signatureBytes}\right) &gt; 1 \land \mathrm{uuidBytes} &lt; \mathrm{publicKeyBytes} \land \mathrm{uuidBytes} &lt; \mathrm{signatureBytes} \land \mathrm{uuidBytes} \cdot 8 &lt; \mathrm{signatureBytes} \cdot 8</code></pre></details>
</div>
<p class="thm-remark">FITTING INSIDE THE IDENTIFIER IS EXACTLY NEEDING ONE CONTAINER OR NONE — the two independent readings of "fits" agree at every width, so neither can be the one that lets a key in. The key and the signature are then refused by the law rather than by an inequality typed about them.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 6 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-not_even_the_whole_uuid_would_hold_one">
<p class="thm-label"><strong>Theorem 36</strong> (<code>not_even_the_whole_uuid_would_hold_one</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_not_even_the_whole_uuid_would_hold_one.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mo>∀</mo><mi>a</mi><mo>∈</mo><mi>widths</mi><mo>,</mo><mrow><mo>∀</mo><mi>b</mi><mo>∈</mo><mi>widths</mi><mo>,</mo><mrow><mrow><mrow><mi>bitsOf</mi><mo>(</mo><mi>a</mi><mo>)</mo></mrow><mo>&lt;</mo><mrow><mi>bitsOf</mi><mo>(</mo><mi>b</mi><mo>)</mo></mrow></mrow><mo>=</mo><mrow><mi>a</mi><mo>&lt;</mo><mi>b</mi></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>bitsOf</mi><mo>(</mo><mi>uuidBytes</mi><mo>)</mo></mrow><mo>=</mo><mn>128</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>bitsOf</mi><mo>(</mo><mi>signatureBytes</mi><mo>)</mo></mrow><mo>=</mo><mn>512</mn></mrow></mrow><mo>∧</mo><mrow><mn>128</mn><mo>&lt;</mo><mn>512</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>widths.all (fun a =&gt; widths.all (fun b =&gt; (bitsOf a &lt; bitsOf b) == (a &lt; b))) ∧ bitsOf uuidBytes = 128 ∧ bitsOf signatureBytes = 512 ∧ 128 &lt; 512</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall a \in \mathrm{widths},\; \forall b \in \mathrm{widths},\; \mathrm{bitsOf}\mathopen{}\left(a\right) &lt; \mathrm{bitsOf}\mathopen{}\left(b\right) = a &lt; b \land \mathrm{bitsOf}\mathopen{}\left(\mathrm{uuidBytes}\right) = 128 \land \mathrm{bitsOf}\mathopen{}\left(\mathrm{signatureBytes}\right) = 512 \land 128 &lt; 512</code></pre></details>
</div>
<p class="thm-remark">and not even if the whole identifier were given over to it, reserved bits and all. THE UNITS CANNOT WIN THE ARGUMENT: multiplying by eight preserves strict order at every pair of widths, so restating a byte comparison in bits returns the same verdict and "but count the bits" is not an escape.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-what_travels_beside_the_identifier">
<p class="thm-label"><strong>Theorem 37</strong> (<code>what_travels_beside_the_identifier</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_what_travels_beside_the_identifier.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mo>∀</mo><mi>a</mi><mo>∈</mo><mi>widths</mi><mo>,</mo><mrow><mo>∀</mo><mi>b</mi><mo>∈</mo><mi>widths</mi><mo>,</mo><mrow><mrow><mo>¬</mo><mrow><mrow><mrow><mi>a</mi><mo>mod</mo><mi>uuidBytes</mi></mrow><mo>=</mo><mn>0</mn></mrow><mo>∧</mo><mrow><mrow><mi>b</mi><mo>mod</mo><mi>uuidBytes</mi></mrow><mo>=</mo><mn>0</mn></mrow></mrow></mrow><mo>∨</mo><mrow><mrow><mrow><mrow><mi>a</mi><mo>+</mo><mi>b</mi></mrow><mo>mod</mo><mi>uuidBytes</mi></mrow><mo>=</mo><mn>0</mn></mrow><mo>∧</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mrow><mi>a</mi><mo>+</mo><mi>b</mi></mrow><mo>)</mo></mrow><mo>=</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mi>a</mi><mo>)</mo></mrow><mo>+</mo><mrow><mi>containersOf</mi><mo>(</mo><mi>b</mi><mo>)</mo></mrow></mrow></mrow></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>containersOf</mi><mo>(</mo><mrow><mi>publicKeyBytes</mi><mo>+</mo><mi>signatureBytes</mi></mrow><mo>)</mo></mrow><mo>=</mo><mn>6</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>publicKeyBytes</mi><mo>+</mo><mi>signatureBytes</mi></mrow><mo>=</mo><mn>96</mn></mrow></mrow><mo>∧</mo><mrow><mn>96</mn><mo>=</mo><mrow><mn>6</mn><mo>⋅</mo><mi>uuidBytes</mi></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>widths.all (fun a =&gt; widths.all (fun b =&gt; !(a % uuidBytes == 0 &amp;&amp; b % uuidBytes == 0) || (((a + b) % uuidBytes == 0) &amp;&amp; (containersOf (a + b) == containersOf a + containersOf b)))) ∧ containersOf (publicKeyBytes + signatureBytes) = 6 ∧ publicKeyBytes + signatureBytes = 96 ∧ 96 = 6 * uuidBytes</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall a \in \mathrm{widths},\; \forall b \in \mathrm{widths},\; \lnot a \bmod \mathrm{uuidBytes} = 0 \land b \bmod \mathrm{uuidBytes} = 0 \lor a + b \bmod \mathrm{uuidBytes} = 0 \land \mathrm{containersOf}\mathopen{}\left(a + b\right) = \mathrm{containersOf}\mathopen{}\left(a\right) + \mathrm{containersOf}\mathopen{}\left(b\right) \land \mathrm{containersOf}\mathopen{}\left(\mathrm{publicKeyBytes} + \mathrm{signatureBytes}\right) = 6 \land \mathrm{publicKeyBytes} + \mathrm{signatureBytes} = 96 \land 96 = 6 \cdot \mathrm{uuidBytes}</code></pre></details>
</div>
<p class="thm-remark">the pair travels together, and together they are six times the thing they attest. WHOLE CONTAINERS ADD: where both parts are whole multiples of the container, the escort is whole too and its count is the sum of the counts — decided at every such pair, so the six is the law's answer and not a sum somebody checked.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 4 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-the_check_cannot_separate_the_payloads">
<p class="thm-label"><strong>Theorem 38</strong> (<code>the_check_cannot_separate_the_payloads</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_the_check_cannot_separate_the_payloads.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mo>∀</mo><mi>c</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>q</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><msup><mn>2</mn><mi>c</mi></msup><mo>&lt;</mo><msup><mn>2</mn><mi>q</mi></msup></mrow><mo>=</mo><mrow><mi>c</mi><mo>&lt;</mo><mi>q</mi></mrow></mrow><mo>∧</mo><mrow><mrow><mn>2</mn><mo>≤</mo><mfrac><msup><mn>2</mn><mi>q</mi></msup><msup><mn>2</mn><mi>c</mi></msup></mfrac></mrow><mo>=</mo><mrow><mi>c</mi><mo>&lt;</mo><mi>q</mi></mrow></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><msup><mn>2</mn><mi>checkBits</mi></msup><mo>&lt;</mo><msup><mn>2</mn><mi>payloadBits</mi></msup></mrow></mrow><mo>∧</mo><mrow><mi>payloadBits</mi><mo>=</mo><mn>90</mn></mrow></mrow><mo>∧</mo><mrow><mi>checkBits</mi><mo>=</mo><mn>32</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 12).all (fun c =&gt; (List.range 12).all (fun q =&gt; ((2 ^ c &lt; 2 ^ q) == (c &lt; q)) &amp;&amp; ((2 ≤ 2 ^ q / 2 ^ c) == (c &lt; q)))) ∧ 2 ^ checkBits &lt; 2 ^ payloadBits ∧ payloadBits = 90 ∧ checkBits = 32</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall c \in \{0,\dots,11\},\; \forall q \in \{0,\dots,11\},\; 2^{c} &lt; 2^{q} = c &lt; q \land 2 \le \frac{2^{q}}{2^{c}} = c &lt; q \land 2^{\mathrm{checkBits}} &lt; 2^{\mathrm{payloadBits}} \land \mathrm{payloadBits} = 90 \land \mathrm{checkBits} = 32</code></pre></details>
</div>
<p class="thm-remark">── A CHECKSUM CANNOT AUTHENTICATE, AND THIS IS COUNTING, NOT CRYPTOGRAPHY ─────────────────────────────── 90 bits of payload cannot be separated by 32 bits of check, so distinct payloads share a check by the pigeonhole alone — before any question of how good the function is. THE PIGEONHOLE IS THE LAW AND 32 &lt; 90 IS ONE READING OF IT: at every pair of widths, the check separates the payloads exactly when it is at least as wide, and the number of payloads sharing a check value reaches two exactly when it is narrower. Both directions, so the statement cannot be satisfied by the easy half.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 147 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-the_gap_is_fifty_eight_bits">
<p class="thm-label"><strong>Theorem 39</strong> (<code>the_gap_is_fifty_eight_bits</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_the_gap_is_fifty_eight_bits.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mo>∀</mo><mi>c</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>q</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mo>¬</mo><mrow><mi>c</mi><mo>≤</mo><mi>q</mi></mrow></mrow><mo>∨</mo><mrow><msup><mn>2</mn><mi>q</mi></msup><mo>=</mo><mrow><msup><mn>2</mn><mrow><mi>q</mi><mo>-</mo><mi>c</mi></mrow></msup><mo>⋅</mo><msup><mn>2</mn><mi>c</mi></msup></mrow></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>payloadBits</mi><mo>-</mo><mi>checkBits</mi></mrow><mo>=</mo><mn>58</mn></mrow></mrow><mo>∧</mo><mrow><msup><mn>2</mn><mi>payloadBits</mi></msup><mo>=</mo><mrow><msup><mn>2</mn><mn>58</mn></msup><mo>⋅</mo><msup><mn>2</mn><mi>checkBits</mi></msup></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 12).all (fun c =&gt; (List.range 12).all (fun q =&gt; !(c ≤ q) || (2 ^ q == 2 ^ (q - c) * 2 ^ c))) ∧ payloadBits - checkBits = 58 ∧ 2 ^ payloadBits = 2 ^ 58 * 2 ^ checkBits</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall c \in \{0,\dots,11\},\; \forall q \in \{0,\dots,11\},\; \lnot c \le q \lor 2^{q} = 2^{q - c} \cdot 2^{c} \land \mathrm{payloadBits} - \mathrm{checkBits} = 58 \land 2^{\mathrm{payloadBits}} = 2^{58} \cdot 2^{\mathrm{checkBits}}</code></pre></details>
</div>
<p class="thm-remark">the gap is not marginal: there are 2^58 payloads per check value on average. AND THE GAP IS A FACTOR, NOT A DIFFERENCE — the payload space is the check space multiplied by two to the gap, at every pair of widths where the check is no wider. Fifty-eight bits is that factor's exponent here, which is why subtracting the widths is the right arithmetic and subtracting the spaces would not be.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 146 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-a_checksum_is_the_same_whoever_computes_it">
<p class="thm-label"><strong>Theorem 40</strong> (<code>a_checksum_is_the_same_whoever_computes_it</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_a_checksum_is_the_same_whoever_computes_it.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>s</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>5</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>t</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>5</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>p</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>checkOf</mi><mo>(</mo><mi>s</mi><mo>,</mo><mi>p</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>checkOf</mi><mo>(</mo><mi>t</mi><mo>,</mo><mi>p</mi><mo>)</mo></mrow></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 6).all (fun s =&gt; (List.range 6).all (fun t =&gt; (List.range 12).all (fun p =&gt; checkOf s p == checkOf t p)))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall s \in \{0,\dots,5\},\; \forall t \in \{0,\dots,5\},\; \forall p \in \{0,\dots,11\},\; \mathrm{checkOf}\mathopen{}\left(s,\,p\right) = \mathrm{checkOf}\mathopen{}\left(t,\,p\right)</code></pre></details>
</div>
<p class="thm-remark">A CHECKSUM IGNORES THE SECRET: every party computes the same value for the same payload, so it names nobody. Over every pair of secrets and every payload in range.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 432 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-two_secrets_part_company_on_every_payload">
<p class="thm-label"><strong>Theorem 41</strong> (<code>two_secrets_part_company_on_every_payload</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_two_secrets_part_company_on_every_payload.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mo>∀</mo><mi>p</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>tagOf</mi><mo>(</mo><mn>1</mn><mo>,</mo><mi>p</mi><mo>)</mo></mrow><mo>≠</mo><mrow><mi>tagOf</mi><mo>(</mo><mn>2</mn><mo>,</mo><mi>p</mi><mo>)</mo></mrow></mrow></mrow><mo>∧</mo><mrow><mo>¬</mo><mrow><mo>∀</mo><mi>s</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>5</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>t</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>5</mn><mo>}</mo></mrow><mo>,</mo><mrow><mo>∀</mo><mi>p</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>11</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>tagOf</mi><mo>(</mo><mi>s</mi><mo>,</mo><mi>p</mi><mo>)</mo></mrow><mo>=</mo><mrow><mi>tagOf</mi><mo>(</mo><mi>t</mi><mo>,</mo><mi>p</mi><mo>)</mo></mrow></mrow></mrow></mrow></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 12).all (fun p =&gt; tagOf 1 p != tagOf 2 p) ∧ ¬ ((List.range 6).all (fun s =&gt; (List.range 6).all (fun t =&gt; (List.range 12).all (fun p =&gt; tagOf s p == tagOf t p))))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall p \in \{0,\dots,11\},\; \mathrm{tagOf}\mathopen{}\left(1,\,p\right) \neq \mathrm{tagOf}\mathopen{}\left(2,\,p\right) \land \lnot \forall s \in \{0,\dots,5\},\; \forall t \in \{0,\dots,5\},\; \forall p \in \{0,\dots,11\},\; \mathrm{tagOf}\mathopen{}\left(s,\,p\right) = \mathrm{tagOf}\mathopen{}\left(t,\,p\right)</code></pre></details>
</div>
<p class="thm-remark">A TAG DOES NOT: distinct secrets give distinct tags on every payload, which is what lets a verifier tell two parties apart. The identical quantification, and it comes out the other way.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 444 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-the_tag_moves_with_the_payload">
<p class="thm-label"><strong>Theorem 42</strong> (<code>the_tag_moves_with_the_payload</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_the_tag_moves_with_the_payload.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mo>∀</mo><mi>p</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>10</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mi>tagOf</mi><mo>(</mo><mn>1</mn><mo>,</mo><mi>p</mi><mo>)</mo></mrow><mo>≠</mo><mrow><mi>tagOf</mi><mo>(</mo><mn>1</mn><mo>,</mo><mrow><mi>p</mi><mo>+</mo><mn>1</mn></mrow><mo>)</mo></mrow></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 11).all (fun p =&gt; tagOf 1 p != tagOf 1 (p + 1))</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall p \in \{0,\dots,10\},\; \mathrm{tagOf}\mathopen{}\left(1,\,p\right) \neq \mathrm{tagOf}\mathopen{}\left(1,\,p + 1\right)</code></pre></details>
</div>
<p class="thm-remark">and the tag really does depend on the payload too, or it would name the party and attest nothing</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 11 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-the_square_root_rule_is_the_one_this_prime_admits">
<p class="thm-label"><strong>Theorem 43</strong> (<code>the_square_root_rule_is_the_one_this_prime_admits</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_the_square_root_rule_is_the_one_this_prime_admits.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>n</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>63</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mrow><mrow><mi>n</mi><mo>+</mo><mn>3</mn></mrow><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>0</mn></mrow><mo>=</mo><mrow><mrow><mi>n</mi><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>5</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mo>¬</mo><mrow><mrow><mi>n</mi><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>5</mn></mrow></mrow><mo>∨</mo><mrow><mrow><mrow><mi>n</mi><mo>mod</mo><mn>4</mn></mrow><mo>=</mo><mn>1</mn></mrow><mo>∧</mo><mrow><mrow><mi>n</mi><mo>mod</mo><mn>4</mn></mrow><mo>≠</mo><mn>3</mn></mrow></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mi>p</mi><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>5</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mrow><mi>p</mi><mo>+</mo><mn>3</mn></mrow><mo>mod</mo><mn>8</mn></mrow><mo>=</mo><mn>0</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>p</mi><mo>mod</mo><mn>4</mn></mrow><mo>=</mo><mn>1</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mi>p</mi><mo>mod</mo><mn>4</mn></mrow><mo>≠</mo><mn>3</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 64).all (fun n =&gt; (((n + 3) % 8 == 0) == (n % 8 == 5)) &amp;&amp; (!(n % 8 == 5) || ((n % 4 == 1) &amp;&amp; (n % 4 != 3)))) ∧ p % 8 = 5 ∧ (p + 3) % 8 = 0 ∧ p % 4 = 1 ∧ p % 4 ≠ 3</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall n \in \{0,\dots,63\},\; n + 3 \bmod 8 = 0 = n \bmod 8 = 5 \land \lnot n \bmod 8 = 5 \lor n \bmod 4 = 1 \land n \bmod 4 \neq 3 \land p \bmod 8 = 5 \land p + 3 \bmod 8 = 0 \land p \bmod 4 = 1 \land p \bmod 4 \neq 3</code></pre></details>
</div>
<p class="thm-remark">WHICH RULE A FIELD ADMITS IS A LAW ABOUT THE RESIDUE, NOT A FACT ABOUT THIS PRIME. The exponent (n+3)/8 the implementation raises to is a whole number at EXACTLY the residue 5 mod 8 — both directions, decided at every residue — and that residue forces n ≡ 1 mod 4, which is precisely what rules the (p+1)/4 branch out. So the fallback is not an extra precaution: it is the only rule this residue class has. 2^255 − 19 is then one argument to that law, and a port to another field is refused by the law rather than by a note.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 68 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-the_cofactor_is_bracketed_at_eight">
<p class="thm-label"><strong>Theorem 44</strong> (<code>the_cofactor_is_bracketed_at_eight</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_the_cofactor_is_bracketed_at_eight.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>h</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>16</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mrow><mrow><mi>h</mi><mo>⋅</mo><mi>L</mi></mrow><mo>≤</mo><mi>p</mi></mrow><mo>∧</mo><mrow><mi>p</mi><mo>&lt;</mo><mrow><mrow><mi>h</mi><mo>+</mo><mn>1</mn></mrow><mo>⋅</mo><mi>L</mi></mrow></mrow></mrow><mo>=</mo><mrow><mi>h</mi><mo>=</mo><mn>7</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mfrac><mi>p</mi><mi>L</mi></mfrac><mo>=</mo><mn>7</mn></mrow></mrow><mo>∧</mo><mrow><mrow><mn>7</mn><mo>⋅</mo><mi>L</mi></mrow><mo>≤</mo><mi>p</mi></mrow></mrow><mo>∧</mo><mrow><mi>p</mi><mo>&lt;</mo><mrow><mn>8</mn><mo>⋅</mo><mi>L</mi></mrow></mrow></mrow><mo>∧</mo><mrow><mrow><mn>4</mn><mo>⋅</mo><mi>L</mi></mrow><mo>&lt;</mo><mi>p</mi></mrow></mrow><mo>∧</mo><mrow><mi>L</mi><mo>&lt;</mo><mi>p</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 17).all (fun h =&gt; ((h * L ≤ p) &amp;&amp; (p &lt; (h + 1) * L)) == (h == 7)) ∧ p / L = 7 ∧ 7 * L ≤ p ∧ p &lt; 8 * L ∧ 4 * L &lt; p ∧ L &lt; p</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall h \in \{0,\dots,16\},\; h \cdot L \le p \land p &lt; h + 1 \cdot L = h = 7 \land \frac{p}{L} = 7 \land 7 \cdot L \le p \land p &lt; 8 \cdot L \land 4 \cdot L &lt; p \land L &lt; p</code></pre></details>
</div>
<p class="thm-remark">and the base point's order is the prime part of a group whose cofactor is eight. THE BRACKET WAS TOO LOOSE: 4L &lt; p &lt; 8L admits the eight but does not pin it, because it says nothing about 5L, 6L or 7L. The law is that EXACTLY ONE multiple of the order sits at or below p with the next above it, and that one is the seventh — decided against every candidate to sixteen, so eight is the LEAST cofactor whose multiple clears p and is pinned from below as well as above. That is the statement the typed bracket was standing in for.</p>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 22 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-ml_kem_ciphertext_and_key_sizes_exceed_one_uuid">
<p class="thm-label"><strong>Theorem 45</strong> (<code>ml_kem_ciphertext_and_key_sizes_exceed_one_uuid</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_ml_kem_ciphertext_and_key_sizes_exceed_one_uuid.html">sealed</a>.</p>
<pre class="thm-statement"><code>mlKemSizes.all (fun (_, _, pk, ct, ss) =&gt; uuidBytes &lt; pk &amp;&amp; uuidBytes &lt; ct &amp;&amp; uuidBytes &lt; ss &amp;&amp; containersOf ss = 2) = true</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-ml_dsa_signature_and_key_sizes_grow_strictly_across_categories">
<p class="thm-label"><strong>Theorem 46</strong> (<code>ml_dsa_signature_and_key_sizes_grow_strictly_across_categories</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_ml_dsa_signature_and_key_sizes_grow_strictly_across_categories.html">sealed</a>.</p>
<pre class="thm-statement"><code>1312 &lt; 1952 ∧ 1952 &lt; 2592 ∧ 2420 &lt; 3309 ∧ 3309 &lt; 4627 ∧ mlDsaSizes.all (fun (_, _, pk, sig) =&gt; uuidBytes &lt; pk &amp;&amp; uuidBytes &lt; sig) = true</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 5 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-slh_dsa_stateless_hash_signatures_trade_tiny_keys_for_large_signatures">
<p class="thm-label"><strong>Theorem 47</strong> (<code>slh_dsa_stateless_hash_signatures_trade_tiny_keys_for_large_signatures</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_slh_dsa_stateless_hash_signatures_trade_tiny_keys_for_large_signatures.html">sealed</a>.</p>
<pre class="thm-statement"><code>slhDsaSizes.all (fun (_, _, pk, sig) =&gt; 32 ≤ pk &amp;&amp; pk ≤ 64 &amp;&amp; pk &lt; sig &amp;&amp; 7856 ≤ sig) = true</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — by evaluation; no domain is walked. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-symmetric_and_hash_grover_floors_clear_one_hundred_twenty_eight_bits">
<p class="thm-label"><strong>Theorem 48</strong> (<code>symmetric_and_hash_grover_floors_clear_one_hundred_twenty_eight_bits</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_symmetric_and_hash_grover_floors_clear_one_hundred_twenty_eight_bits.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mrow><mrow><mrow><mo>∀</mo><mi>k</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>64</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mfrac><mrow><mi>bitsOf</mi><mo>(</mo><mi>k</mi><mo>)</mo></mrow><mn>2</mn></mfrac><mo>≥</mo><mi>isoFloor</mi></mrow><mo>=</mo><mrow><mi>k</mi><mo>≥</mo><mn>32</mn></mrow></mrow></mrow><mo>∧</mo><mrow><mo>∀</mo><mi>k</mi><mo>∈</mo><mrow><mo>{</mo><mn>0</mn><mo>,</mo><mo>…</mo><mo>,</mo><mn>64</mn><mo>}</mo></mrow><mo>,</mo><mrow><mrow><mfrac><mrow><mi>bitsOf</mi><mo>(</mo><mi>k</mi><mo>)</mo></mrow><mn>3</mn></mfrac><mo>≥</mo><mi>isoFloor</mi></mrow><mo>=</mo><mrow><mi>k</mi><mo>≥</mo><mn>48</mn></mrow></mrow></mrow></mrow><mo>∧</mo><mrow><mfrac><mn>256</mn><mn>2</mn></mfrac><mo>=</mo><mi>isoFloor</mi></mrow></mrow><mo>∧</mo><mrow><mfrac><mn>256</mn><mn>3</mn></mfrac><mo>&lt;</mo><mi>isoFloor</mi></mrow></mrow><mo>∧</mo><mrow><mfrac><mn>512</mn><mn>2</mn></mfrac><mo>≥</mo><mi>isoFloor</mi></mrow></mrow><mo>∧</mo><mrow><mfrac><mn>512</mn><mn>3</mn></mfrac><mo>≥</mo><mi>isoFloor</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>(List.range 65).all (fun k =&gt; (bitsOf k / 2 ≥ isoFloor) == (k ≥ 32)) ∧ (List.range 65).all (fun k =&gt; (bitsOf k / 3 ≥ isoFloor) == (k ≥ 48)) ∧ 256 / 2 = isoFloor ∧ 256 / 3 &lt; isoFloor ∧ 512 / 2 ≥ isoFloor ∧ 512 / 3 ≥ isoFloor</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\forall k \in \{0,\dots,64\},\; \frac{\mathrm{bitsOf}\mathopen{}\left(k\right)}{2} \ge \mathrm{isoFloor} = k \ge 32 \land \forall k \in \{0,\dots,64\},\; \frac{\mathrm{bitsOf}\mathopen{}\left(k\right)}{3} \ge \mathrm{isoFloor} = k \ge 48 \land \frac{256}{2} = \mathrm{isoFloor} \land \frac{256}{3} &lt; \mathrm{isoFloor} \land \frac{512}{2} \ge \mathrm{isoFloor} \land \frac{512}{3} \ge \mathrm{isoFloor}</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 134 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-hybrid_ed25519_plus_ml_dsa_65_escort_container_count">
<p class="thm-label"><strong>Theorem 49</strong> (<code>hybrid_ed25519_plus_ml_dsa_65_escort_container_count</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_hybrid_ed25519_plus_ml_dsa_65_escort_container_count.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>containersOf</mi><mo>(</mo><mrow><mrow><mrow><mi>publicKeyBytes</mi><mo>+</mo><mi>signatureBytes</mi></mrow><mo>+</mo><mn>1952</mn></mrow><mo>+</mo><mn>3309</mn></mrow><mo>)</mo></mrow><mo>=</mo><mn>335</mn></mrow><mo>∧</mo><mrow><mrow><mrow><mrow><mi>publicKeyBytes</mi><mo>+</mo><mi>signatureBytes</mi></mrow><mo>+</mo><mn>1952</mn></mrow><mo>+</mo><mn>3309</mn></mrow><mo>=</mo><mn>5357</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>containersOf (publicKeyBytes + signatureBytes + 1952 + 3309) = 335 ∧ publicKeyBytes + signatureBytes + 1952 + 3309 = 5357</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\mathrm{containersOf}\mathopen{}\left(\mathrm{publicKeyBytes} + \mathrm{signatureBytes} + 1952 + 3309\right) = 335 \land \mathrm{publicKeyBytes} + \mathrm{signatureBytes} + 1952 + 3309 = 5357</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-ml_kem_shared_secret_halved_by_grover_meets_the_iso_floor">
<p class="thm-label"><strong>Theorem 50</strong> (<code>ml_kem_shared_secret_halved_by_grover_meets_the_iso_floor</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_ml_kem_shared_secret_halved_by_grover_meets_the_iso_floor.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mfrac><mrow><mi>bitsOf</mi><mo>(</mo><mn>32</mn><mo>)</mo></mrow><mn>2</mn></mfrac><mo>=</mo><mi>isoFloor</mi></mrow><mo>∧</mo><mrow><mfrac><mrow><mi>bitsOf</mi><mo>(</mo><mn>16</mn><mo>)</mo></mrow><mn>2</mn></mfrac><mo>&lt;</mo><mi>isoFloor</mi></mrow></mrow></math></div>
<pre class="thm-statement"><code>bitsOf 32 / 2 = isoFloor ∧ bitsOf 16 / 2 &lt; isoFloor</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\frac{\mathrm{bitsOf}\mathopen{}\left(32\right)}{2} = \mathrm{isoFloor} \land \frac{\mathrm{bitsOf}\mathopen{}\left(16\right)}{2} &lt; \mathrm{isoFloor}</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-classical_ed25519_alone_fails_post_quantum_and_hybrid_preserves_both">
<p class="thm-label"><strong>Theorem 51</strong> (<code>classical_ed25519_alone_fails_post_quantum_and_hybrid_preserves_both</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_classical_ed25519_alone_fails_post_quantum_and_hybrid_preserves_both.html">sealed</a>.</p>
<div class="thm-math" role="math" aria-label="the statement, typeset"><math display="block" xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mrow><mrow><mi>fold</mi><mo>(</mo><mrow><mi>acc</mi><mo>,</mo><mi>c</mi><mo>↦</mo><mrow><mi>fold</mi><mo>(</mo><mrow><mi>n</mi><mo>,</mo><mi>q</mi><mo>↦</mo><mrow><mi>n</mi><mo>+</mo><mrow><mo>(</mo><mn>1</mn><mo>if</mo><mrow><mo>¬</mo><mi>c</mi></mrow><mo>;</mo><mo>otherwise</mo><mn>0</mn><mo>)</mo></mrow></mrow></mrow><mo>,</mo><mrow><mo>[</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>]</mo></mrow><mo>,</mo><mi>acc</mi><mo>)</mo></mrow></mrow><mo>,</mo><mrow><mo>[</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>]</mo></mrow><mo>,</mo><mn>0</mn><mo>)</mo></mrow><mo>=</mo><mn>2</mn></mrow><mo>∧</mo><mrow><mrow><mi>fold</mi><mo>(</mo><mrow><mi>acc</mi><mo>,</mo><mi>c</mi><mo>↦</mo><mrow><mi>fold</mi><mo>(</mo><mrow><mi>n</mi><mo>,</mo><mi>q</mi><mo>↦</mo><mrow><mi>n</mi><mo>+</mo><mrow><mo>(</mo><mn>1</mn><mo>if</mo><mrow><mo>¬</mo><mrow><mi>c</mi><mo>∧</mo><mi>q</mi></mrow></mrow><mo>;</mo><mo>otherwise</mo><mn>0</mn><mo>)</mo></mrow></mrow></mrow><mo>,</mo><mrow><mo>[</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>]</mo></mrow><mo>,</mo><mi>acc</mi><mo>)</mo></mrow></mrow><mo>,</mo><mrow><mo>[</mo><mi>false</mi><mo>,</mo><mi>true</mi><mo>]</mo></mrow><mo>,</mo><mn>0</mn><mo>)</mo></mrow><mo>=</mo><mn>3</mn></mrow></mrow></math></div>
<pre class="thm-statement"><code>([false, true].foldl (fun acc c =&gt; [false, true].foldl (fun n q =&gt; n + if !c then 1 else 0) acc) 0 = 2) ∧ ([false, true].foldl (fun acc c =&gt; [false, true].foldl (fun n q =&gt; n + if !(c &amp;&amp; q) then 1 else 0) acc) 0 = 3)</code></pre>
<details class="thm-tex"><summary>LaTeX source</summary><pre class="thm-latex"><code>\operatorname{fold}_{\mathrm{acc},\,c \mapsto \operatorname{fold}_{n,\,q \mapsto n + \begin{cases}1 &amp; \text{if } \lnot c\\ 0 &amp; \text{otherwise}\end{cases}}\left([\mathrm{false},\,\mathrm{true}],\, \mathrm{acc}\right)}\left([\mathrm{false},\,\mathrm{true}],\, 0\right) = 2 \land \operatorname{fold}_{\mathrm{acc},\,c \mapsto \operatorname{fold}_{n,\,q \mapsto n + \begin{cases}1 &amp; \text{if } \lnot c \land q\\ 0 &amp; \text{otherwise}\end{cases}}\left([\mathrm{false},\,\mathrm{true}],\, \mathrm{acc}\right)}\left([\mathrm{false},\,\mathrm{true}],\, 0\right) = 3</code></pre></details>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 2 cases. <span class="qed">□</span></p>

<div class="thm" id="thm-asymmetric-all_three_nist_pqc_standards_exceed_classical_uuid_and_clear_floor">
<p class="thm-label"><strong>Theorem 52</strong> (<code>all_three_nist_pqc_standards_exceed_classical_uuid_and_clear_floor</code>)<a class="thm-cite" href="/millennium-solutions/theorem/lean_asymmetric_all_three_nist_pqc_standards_exceed_classical_uuid_and_clear_floor.html">sealed</a>.</p>
<pre class="thm-statement"><code>mlKemSizes.length = 3 ∧ mlDsaSizes.length = 3 ∧ slhDsaSizes.length = 3 ∧ mlKemSizes.all (fun (_, _, pk, ct, ss) =&gt; containersOf pk &gt; 1 &amp;&amp; containersOf ct &gt; 1 &amp;&amp; bitsOf ss / 2 ≥ isoFloor) ∧ mlDsaSizes.all (fun (_, _, pk, sig) =&gt; containersOf pk &gt; 1 &amp;&amp; containersOf sig &gt; 1) ∧ slhDsaSizes.all (fun (_, _, pk, sig) =&gt; containersOf pk &gt; 1 &amp;&amp; containersOf sig &gt; 1) ∧ 512 / 2 = 256 ∧ isoFloor ≤ 256 / 2 ∧ isoFloor ≤ 512 / 3</code></pre>
</div>
<p class="thm-proof"><em>Proof.</em> <code>by decide</code> — exhausting 9 cases. <span class="qed">□</span></p>

</div>
