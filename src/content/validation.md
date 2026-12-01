<h2 id="validation-evidence" data-index-label="Evidence">Recorded validation evidence</h2>

The table keeps the environment, observed result, and qualification together.

<div class="validation-table-wrap" role="region" aria-labelledby="validation-evidence-caption" tabindex="0">
<table class="validation-table">
  <caption id="validation-evidence-caption">Recorded checks and their limits</caption>
  <thead>
    <tr>
      <th scope="col">Check</th>
      <th scope="col">Environment and scope</th>
      <th scope="col">Observed result</th>
      <th scope="col">Limits and source</th>
    </tr>
  </thead>
  <tbody>
    <tr id="local-source-checks">
      <th scope="row">Published source checks</th>
      <td><span class="evidence-label">Scope</span>The public snapshot checked locally and independently in GitHub Actions. Ingestion regression checks cover filename collisions, failed conversions, extraction completeness and the host tokenizer handoff.</td>
      <td><span class="evidence-label">Result</span>At <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/commit/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053"><code>7ea9e49</code></a>, 332 Python tests passed, 8 skipped, and 11 subtests passed. Five UI server-boundary tests, TypeScript, the production UI build, lint/format and shell checks passed. Documentation checks covered 53 documents, 572 links and 16 diagram pairs; the 203-file release check and Python package build also passed.</td>
      <td><span class="evidence-label">Limits and source</span>Three dependency deprecation warnings remain. The host ingestion check uses a tokenizer double, simulated HTTP embedding responses and an in-memory index. It does not establish live ingestion or answer quality. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/actions/runs/41003452322">Public snapshot CI results</a> · <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/evaluation/VALIDATION.md">Ingestion repair and source-tree evidence</a></td>
    </tr>
    <tr id="atlas-offline-replay">
      <th scope="row">Atlas offline replay</th>
      <td><span class="evidence-label">Scope</span>Clean checkout of public commit <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/commit/1f44e9accce179f1b9a812489fff0c61410b871b"><code>1f44e9a</code></a> in a fresh Python 3.12 environment.</td>
      <td><span class="evidence-label">Result</span>The reviewer flagged the missing rollback rehearsal (finding <code>F1</code>). The example author included it in the supplied <code>atlas-v2</code> draft. The replay completed with <code>requires_owner_review</code>.</td>
      <td><span class="evidence-label">Limits and source</span>Two saved reviews, zero model calls. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/c429da68fd9b36cb18ac69df0798db43eeaa592c/docs/evaluation/VALIDATION.md#atlas-offline-replay">Recorded replay result</a> · <a href="../reproduce/#atlas-replay">Run the replay</a>.</td>
    </tr>
    <tr id="browser-acceptance">
      <th scope="row">Browser conversation after reload</th>
      <td><span class="evidence-label">Scope</span>Clean public checkout <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/commit/d5106e62b7d97847e1a2296e1ea5f9b3c485e922"><code>d5106e6</code></a>, Chrome, synthetic model and retrieval, in-memory checkpoints.</td>
      <td><span class="evidence-label">Result</span>All 10 browser checks passed. Reload restored the cedar follow-up reply and the same conversation ID. A new maple chat received its own ID.</td>
      <td><span class="evidence-label">Limits and source</span>The backend stayed running during history restoration. The next row covers service restart and PostgreSQL. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/dae206de9ca2681ad32fb3e4cd20858a5af34dfa/docs/evaluation/VALIDATION.md#clean-checkout-browser-acceptance">Recorded browser result</a> · <a href="../reproduce/#browser-acceptance">Run the check</a>.</td>
    </tr>
    <tr id="isolated-container-checks">
      <th scope="row">Isolated container checks</th>
      <td><span class="evidence-label">Scope</span>Shared source in an isolated ARM Linux Compose project under Colima; synthetic fixtures; Python 3.12, Node.js 22.22, pinned PostgreSQL/Qdrant images, and Ollama Cloud <code>gpt-oss:20b</code>.</td>
      <td><span class="evidence-label">Result</span>Preparation, server import, and correct Atlas release answers passed. PostgreSQL and Coordination restart preserved existing message IDs; a custom-format dump restored the same four messages.</td>
      <td><span class="evidence-label">Limits and source</span>Checkpoint persistence does not establish clean-target restoration, crash behavior, or exactly-once effects. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/10bd370c711afabdfc7b23b516911c31ff58bcb4/evaluation/VALIDATION.md">Pinned validation source</a></td>
    </tr>
    <tr id="clean-retrieval-smoke">
      <th scope="row">Clean-checkout retrieval smoke test</th>
      <td><span class="evidence-label">Scope</span>Public commit <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/commit/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053"><code>7ea9e49</code></a>, pinned BGE, embedded Qdrant and loopback MCP.</td>
      <td><span class="evidence-label">Result</span>All three labeled questions returned the expected document first. Hit@1, Hit@5 and MRR@5 were 1.0. Direct reads passed.</td>
      <td><span class="evidence-label">Limits and source</span>Three fictional documents. No answer model ran. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/d5106e62b7d97847e1a2296e1ea5f9b3c485e922/docs/evaluation/VALIDATION.md#clean-checkout-retrieval-smoke-test">Recorded smoke result</a> · <a href="../reproduce/#retrieval-smoke">Run the retrieval check</a>.</td>
    </tr>
    <tr id="provider-failure">
      <th scope="row">Model selector after provider failure</th>
      <td><span class="evidence-label">Scope</span>Two deterministic model doubles at public commit <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/commit/d5106e62b7d97847e1a2296e1ea5f9b3c485e922"><code>d5106e6</code></a>.</td>
      <td><span class="evidence-label">Result</span>Both tests passed. Before output, the selector called each model once and returned the second model’s reply. After one streamed chunk, the caller received a <code>RuntimeError</code> and the second model received zero calls.</td>
      <td><span class="evidence-label">Limits and source</span>These tests exercise the application selector. Live provider availability and gateway retries are outside their scope. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/f27101cb7f0229245383e1ff4ddc33bff0d4d60f/docs/evaluation/VALIDATION.md#provider-failure-before-and-after-output">Recorded failure checks</a>.</td>
    </tr>
    <tr id="synthetic-retrieval-checks">
      <th scope="row">Contract and retrieval fixture checks</th>
      <td><span class="evidence-label">Scope</span>Python contract suite, deterministic model double, in-memory checkpointer, real MCP server, and a separate real-BGE smoke test over three fictional documents.</td>
      <td><span class="evidence-label">Result</span>Preparation, exclusions, hashes, GCS reads through a double, imports, Qdrant round trips, request accounting, routing failures, MCP boundaries, and invalid requests were covered. Hit@1, Hit@5, and MRR@5 were 1.0 for three labeled questions.</td>
      <td><span class="evidence-label">Limits and source</span>These checks use synthetic documents and model doubles; the metrics are not a production reliability score. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/10bd370c711afabdfc7b23b516911c31ff58bcb4/evaluation/VALIDATION.md">Pinned validation source</a></td>
    </tr>
    <tr id="bounded-real-model-follow-up">
      <th scope="row">Earlier bounded real-model follow-up</th>
      <td><span class="evidence-label">Scope</span>Isolated Ollama Cloud <code>gpt-oss:20b</code> check, followed by a private <code>glm-5.3-flash</code> route check.</td>
      <td><span class="evidence-label">Result</span>Two fresh preparation questions and one follow-up passed in isolation; two fresh gateway questions and one follow-up passed after the private correction deployment.</td>
      <td><span class="evidence-label">Limits and source</span>This bounded sample does not establish general reliability. Representative answer quality, correction behavior, other hosts, resource and failure limits, and additional client identities remain unverified by this sample. <a href="https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/setup/private-deployment/STATUS.md">Recorded deployment evidence</a> · <a href="#boundaries-and-recovery">Known limits</a>.</td>
    </tr>
  </tbody>
</table>
</div>

<h2 id="retrieval-scores" data-index-label="Retrieval scores">Why the retrieval scores differ</h2>

- **3/3 at rank 1.** In the public smoke test, each question retrieved its expected document first from three fictional documents.
- **5/6 in the top five.** In the historical 91-document development pilot, dense search plus BM25 found the expected document in the first five for five questions. Four ranked first.
- **1/6 in the top five.** A private live repeat used six questions originating in that pilot against the full corpus with a different retrieval implementation. One expected document appeared in the top five, at rank one. The expected IDs and relevance labels still need review on that corpus.

These fractions describe document ranking under different conditions. The [harness evaluation guide](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7fca6f552b587900a3cdc517dce8d85cb630e321/docs/evaluation/README.md#reading-the-retrieval-scores) links each figure to its run and identifies the comparison that held the corpus and labels fixed.

<h2 id="boundaries-and-recovery" data-index-label="Limits">Known limits and bounded follow-up</h2>

The source checks do not establish representative retrieval or answer quality, calibrated judge scores, live Harbor Hub or Hugging Face review, full clean-target recovery, or acceptance on other hosts. Enterprise shared memory, Kubernetes/SSO, commercial scale, and measured customer AI latency are outside this evidence. The earlier container and model checks retain their own narrower scope; consult the [deployment record](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/setup/private-deployment/STATUS.md) for recorded installation outcomes.

Earlier preparation-answer experiments exposed missing facts, failed repairs and HTTP 503 responses even when local fixture checks passed. The [historical investigation](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/evaluation/VALIDATION.md) retains those failures alongside later bounded checks; they do not estimate production accuracy.

The [successful GitHub Actions run](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/actions/runs/41003452322) checks public commit `7ea9e49`. Its 332-test count describes the public snapshot; the linked maintainer record separately reports 333 tests in the private source checkout. Neither result extends the runtime or answer-quality evidence above.

<h2 id="reference">Reference</h2>

[Source and container validation at 7ea9e49](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/evaluation/VALIDATION.md) · [Reproduce the source checks](../reproduce/)
