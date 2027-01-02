<h2 id="example" data-index-label="Knowledge and context">Knowledge beyond a conversation</h2>

**Choice.** Prepared source text and its searchable Qdrant index persist outside model context. Retrieval MCP searches and reads the passages needed for a task. For example, an Atlas release briefing can draw on stored release notes without attaching the entire document collection to every request.

**Why.** Useful knowledge outlives a conversation and can exceed a model's context window. Stored knowledge grows independently while each request uses bounded context.

**Tradeoff.** Preparation, indexing and relevance checks add work, and retrieval can miss useful evidence. A larger knowledge store alone does not establish answer quality.

<h2 id="coordination-and-tools" data-index-label="Coordination and tools">One coordinator, shared tool access</h2>

**Public snapshot.** One graph retrieves evidence and answers questions.

**Target design.** The AI Coordinator plans tasks, delegates focused work to specialists, selects model routes and combines results. Deep Agents/LangGraph and PostgreSQL checkpoints support the shared task lifecycle in the Coordination process. Browser HTTP/AG-UI and MCP clients reach the same coordinator. The MCP Gateway (LiteLLM Proxy) provides tool access; the embedded MCP Server (FastMCP) exposes `ask_nis(question, thread_id=None)` with a plain answer and conversation UUID.

**Why.** Shared coordination keeps task state and conversation handling consistent across clients. Retrieval MCP owns query encoding and source/index access, so clients do not need storage details. Task orchestration and inference selection remain separate decisions.

**Tradeoff.** Shared coordination requires explicit checkpoint ownership, failure handling and budgets. Tool boundaries add service hops; they do not establish a latency or cost advantage. This is a private single-user design, with topic separation rather than shared enterprise memory.

See [Architecture](../architecture/#system-map) for the component boundaries.

<h2 id="ai-gateway" data-index-label="AI Gateway">One catalog for Nora and provider models</h2>

**Optional gateway design.** Aperture routes model requests. A client can select a provider directly or ask Nora to retrieve evidence first. Coordination keeps the conversation and chooses an approved provider for each inference call.

**Tradeoff.** In this design a request through Nora crosses the gateway twice. The second call must target a provider model to avoid a loop. Verify the destination in the trace and count each provider attempt once, even when several attempts belong to one question.

See [the two request paths](../architecture/#model-routing).

<h2 id="approach-and-tradeoffs" data-index-label="Request bounds">Execution and request bounds</h2>

**Public defaults.** A turn allows three retrieval calls including initial Grounding and four logical model calls. One word-length repair without tools counts toward those four calls. Provider retries have separate limits. Call counts alone cannot guarantee a spending cap. See the [public turn limits](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/main/docs/agents/README.md#retrieval-and-model-bounds). Source text is reference material rather than executable instructions. Simple, general, reasoning and specialized model routes select inference for each step; Ollama and Fireworks are backends, while DeepSeek is a model family.

**Example.** A user asks for the SLA in the *Manual ingestion* guide. When automatic search finds the guide and automatic read opens it, one of the three retrieval calls remains. In the [verified example](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7fca6f552b587900a3cdc517dce8d85cb630e321/docs/agents/README.md#answer-behavior), the model requests two more searches together. Only the first reaches Retrieval. The next turn gets a fresh budget, even in the same conversation.

With deterministic model doubles, the selector switched models when the first failed before output. After one streamed chunk, it propagated the error and never called the second model. [Pinned selector check](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/f27101cb7f0229245383e1ff4ddc33bff0d4d60f/docs/evaluation/VALIDATION.md#provider-failure-before-and-after-output).

**Why.** Explicit limits bound tool and model work. One coordinator owns execution and the conversation lifecycle without an additional outer agent loop.

**Tradeoff.** A finite allowance limits retrieval and correction, so incomplete evidence and failures must remain explicit. Route selection does not itself establish provider parity, savings or answer quality. [Validation](../validation/) records checks and their limits.

<h2 id="boundaries-and-recovery" data-index-label="Knowledge updates">Knowledge updates</h2>

**Choice.** Conversion, deterministic preparation, embedding, and import/verification are four operator-triggered jobs outside conversations. Shared BGE encodes queries and documents. Preparation preserves meaning without generated per-source summaries or rewrites. Prepared text and its matching Qdrant collection form one release.

**Why.** Separate ingestion keeps long-running writes out of the answer path and makes source identity and activation explicit. Additions include stored knowledge; rebuilds use the complete desired source set.

**Tradeoff.** Updates require an operator and a complete release. The procedure is backup-first, then prepare, import, verify, activate, and check answers. Failed acceptance leaves the update incomplete for investigation. Local releases and generation-pinned GCS releases are supported boundaries; the deployment record owns the active installation. A literal Retrieval release pin needs an explicit deployment change.

See the [ingestion walkthrough](../walkthroughs/?flow=ingestion&step=backup) and [Reproduce](../reproduce/) for source checks.

<h2 id="evaluation-and-approval" data-index-label="Review and approval">Role-based review and owner approval</h2>

**Choice.** The coordinator has separate routes to Harbor Hub and Hugging Face. Prepared Harbor tasks and datasets form the NIS Judge Registry. Versioned personas, rubrics, criteria, datasets and examples define CTO, AI Architect, Hiring Manager, Senior Engineer, Domain Expert and Synthetic Owner reviews.

**Why.** Role-specific feedback gives the coordinator evidence for revision. The Synthetic Owner scores progress and recommends acceptance or rejection. Below the threshold, revision and review repeat. At the threshold, the Real Owner reviews the artifact and can approve it or request another revision. These are two distinct feedback loops; human approval is final.

**Tradeoff.** Synthetic scores require calibration and can disagree with the owner, while human review adds latency. Sanitized lessons update future briefs and judge definitions, without including private traces or automatically training model weights. Retrieval relevance and artifact quality remain separate measures.

<h2 id="reference">Reference</h2>

[Architecture decisions](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/1f44e9accce179f1b9a812489fff0c61410b871b/docs/Decisions.md) · [Artifact evaluation and revision](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/1f44e9accce179f1b9a812489fff0c61410b871b/docs/workflows/artifact-review/README.md)
