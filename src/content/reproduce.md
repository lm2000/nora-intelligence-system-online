<h2 id="choose-a-check" data-index-label="Choose a check">Choose a check</h2>

| What do you want to verify? | Public checkout | What to look for |
| --- | --- | --- |
| [How did the Atlas briefing change?](#atlas-replay) | `1f44e9a` | The revised briefing includes the rollback rehearsal and delivery still requires owner review. |
| [Does retrieval find the expected document?](#retrieval-smoke) | `7ea9e49` | Each of the three labeled questions returns its expected document at rank 1. |
| [Do the source checks pass?](#approach-and-tradeoffs) | `7ea9e49` | `make validate` exits successfully. |
| [Can the browser restore a conversation after reload?](#browser-acceptance) | `d5106e6` | The prior reply reappears under the same conversation ID. |

All four routes passed from separate fresh checkouts on December 1, 2026. [Recorded results and environment](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/ad11ec43e8d9d6f7d750d6c7114b6738f718c772/docs/evaluation/VALIDATION.md#four-standalone-reproduce-routes).

<h2 id="atlas-replay" data-index-label="Atlas replay">Run the Atlas review replay</h2>

Replay two saved reviews of a fictional Atlas briefing and see how an accepted finding carries into the next version. Use Python 3.12 with pip and Git. The example uses bundled fixtures and makes zero model calls.

In the first saved review, the reviewer flags a missing prerequisite: the draft mentions the payment-service load test and omits the rollback rehearsal. The example author supplied both drafts. The CLI records the accepted finding and the second draft from `packet-v2.json`. That draft reads:

> Atlas release requires a passing payment-service load test and a completed rollback rehearsal.

The second review finds both prerequisites in the briefing. The owner still decides whether to deliver that briefing.

Clone the public harness repository and check out the pinned commit. Run these commands from the directory where you want the checkout:

```bash
git clone https://github.com/lm2000/nora-ai-knowledge-agent-harness-public.git
cd nora-ai-knowledge-agent-harness-public
git checkout 1f44e9accce179f1b9a812489fff0c61410b871b
```

From the pinned checkout, install the base package in a virtual environment and run the replay with a new output directory:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -c requirements.lock -e .
nora review-example --output .private/atlas-review-cycle
```

The command reports `synthetic_cycle_complete` and writes `summary.json` in the output directory. Expect `atlas-v1` → `atlas-v2`, zero model calls, and a delivery decision of `requires_owner_review`. Choose a fresh output directory for each replay.

Read the revised briefing in `.private/atlas-review-cycle/revision/artifact.json` (the `text` field).

<h2 id="example" data-index-label="Setup">Prerequisites</h2>

Use Python 3.12, Node.js 22.22 or newer, pnpm 12.8.1, Git and Make. Development validation needs no inference credential or private corpus.

<h2 id="approach-and-tradeoffs" data-index-label="Commands">Run the source checks</h2>

Start in a fresh shell in the directory where you want the checkout. Install Git, Python 3.12 with pip, Make, Node.js 22.22 or newer and pnpm 12.8.1.

```bash
git clone https://github.com/lm2000/nora-ai-knowledge-agent-harness-public.git nora-source-checks
cd nora-source-checks
git checkout 7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -c requirements.lock -e '.[server,gcs,dev]'
pnpm --dir ui install --frozen-lockfile
make validate
```

<h2 id="boundaries-and-recovery" data-index-label="Expected result">Expected results and limits</h2>

`make validate` runs Python tests, lint and formatting, UI tests, TypeScript, the production UI build, shell syntax, documentation links, diagram inventory and the source-release check. The expected result is completion without errors. [Validation](../validation/#local-source-checks) records the observed suite counts and qualifications.

<h3 id="retrieval-smoke">Run the retrieval smoke test</h3>

Start in a fresh shell with Git, Python 3.12 and pip. If you just completed the source checks, keep that checkout and environment and begin at the pip install command.

```bash
git clone https://github.com/lm2000/nora-ai-knowledge-agent-harness-public.git nora-retrieval-check
cd nora-retrieval-check
git checkout 7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -c requirements.lock -e '.[server,embeddings]'
nora cache-model
python scripts/synthetic_smoke.py --model-path .runtime/models/bge
```

The model directory must be new. Downloading the pinned public model requires internet access; the smoke test then uses the local cache. It checks three fictional documents through a temporary Qdrant index and loopback MCP server, cleans up temporary state, and does not call an answer model or start PostgreSQL or Docker.

In the [clean-checkout retrieval run](../validation/#clean-retrieval-smoke), the JSON reported `documents: 3`, `retrieval.count: 3` and `pass: true`. Each entry in `retrieval.queries` had `rank: 1`: the expected document came first for all three labeled questions. The test stops at retrieval and direct reads. Run `deactivate` when finished.

These checks do not deploy the application or establish representative answer quality. For application startup, optional conversion and browser acceptance, follow the [setup guide](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/setup/README.md).

<h2 id="browser-acceptance" data-index-label="Browser acceptance">Check conversation continuity in the browser</h2>

Start in a fresh shell with Git, Python 3.12 with pip, Node.js 22.22 or newer and pnpm 12.8.1. From the directory where you want the checkout, run:

```bash
git clone https://github.com/lm2000/nora-ai-knowledge-agent-harness-public.git nora-browser-check
cd nora-browser-check
git checkout d5106e62b7d97847e1a2296e1ea5f9b3c485e922
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -c requirements.lock -e '.[server,dev]' playwright==1.64.0
pnpm --dir ui install --frozen-lockfile
python -m playwright install chromium
python scripts/ui_acceptance.py
```

**Playwright Chromium.** The commands above install Chromium through Playwright. All ten checks passed on this path in the [four-route reproduction run](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/ad11ec43e8d9d6f7d750d6c7114b6738f718c772/docs/evaluation/VALIDATION.md#four-standalone-reproduce-routes).

**Installed Google Chrome.** To use Chrome instead, skip the Chromium download and export `NIS_BROWSER_EXECUTABLE` with the full path to the Chrome executable before running the acceptance script. All ten checks passed in the [separate Chrome run](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/dae206de9ca2681ad32fb3e4cd20858a5af34dfa/docs/evaluation/VALIDATION.md#clean-checkout-browser-acceptance).

For either path, expect `All UI acceptance checks passed` and ten passed checks in `.verification/ui-acceptance-*/ui-acceptance-result.json`. Reload restores the last reply and the same conversation ID. The check uses an in-memory backend and synthetic model and retrieval services.

<h2 id="reference">Reference</h2>

[Development setup](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/7ea9e4915f4e1ad446aeaf077ccbbbfc1aa2d053/docs/setup/README.md#install-for-development) · [Validation record](https://github.com/lm2000/nora-ai-knowledge-agent-harness-public/blob/f27101cb7f0229245383e1ff4ddc33bff0d4d60f/docs/evaluation/VALIDATION.md#validation-index)
