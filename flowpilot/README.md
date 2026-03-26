# FlowPilot

**AI Operations Teammate for Autonomous Workflow Execution**

FlowPilot is an orchestrator-led, multi-agent workflow system that takes a single natural-language business instruction, decomposes it into ordered executable steps, and autonomously executes the full pipeline — with intelligent retry, fallback recovery, and escalation built in.

---

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                  FlowPilot Orchestrator Agent             │
│     (Plans → Executes → Validates → Recovers → Reports)  │
└──────────────┬───────────────────────────────┬────────────┘
               │                               │
   ┌───────────▼──────────┐        ┌───────────▼──────────┐
   │  Data Retrieval Agent │        │  Transformation Agent │
   │     (data_fetcher)    │───────▶│  (data_transformer)   │
   └───────────────────────┘        └───────────┬──────────┘
                                                │
                              ┌─────────────────┼────────────────┐
                              │                 │                │
                   ┌──────────▼──────┐ ┌────────▼───────┐ ┌─────▼──────────┐
                   │ Visualization   │ │  Report Agent  │ │ Communication  │
                   │    Agent        │ │ (report_       │ │    Agent       │
                   │ (chart_         │ │  composer)     │ │ (email_        │
                   │  generator)     │ │                │ │  dispatcher)   │
                   └─────────────────┘ └────────────────┘ └────────────────┘
```

### Agent Roster

| Agent | Tool | Responsibility |
|---|---|---|
| **FlowPilot Orchestrator** | *(core loop)* | Coordinates all agents, manages retries, fallbacks, and escalation |
| Data Retrieval Agent | `data_fetcher` | Fetches raw datasets from specified sources |
| Transformation Agent | `data_transformer` | Cleans, validates, and aggregates raw data |
| Visualization Agent | `chart_generator` | Generates charts and visual assets |
| Report Agent | `report_composer` | Composes executive business reports |
| Communication Agent | `email_dispatcher` | Dispatches reports to recipients |

---

## Key Features

### 1. Adaptive Decomposition
The orchestrator decomposes natural-language instructions into only the steps that are needed. If the user doesn't request a chart, the Visualization Agent is not invoked.

### 2. Intelligent Failure Recovery
- **Retry with strategy modification**: On failure, the agent changes parameters (e.g., switching chart type to `simplified_bar`), not just blind retries.
- **Semantic fallback**: When chart generation fails repeatedly, the orchestrator pivots to a text-only report and continues the workflow.
- **Escalation with guidance**: When email dispatch fails validation, the system saves a draft, halts the pipeline, and provides a specific recommended human action.

### 3. Full Audit Trail
Every execution step includes:
- Agent name and tool identifier
- ISO-8601 UTC timestamp
- Recovery action taken (if any)
- Error details (if any)
- Clean args (internal simulation flags scrubbed)

### 4. Enterprise Metrics
Each workflow response includes:
- `confidence_score` (reduces on retries/fallbacks)
- `risk_level` (low → moderate → high)
- `escalation_reason` and `recommended_human_action`

---

## Demo Scenarios

| Scenario | Instruction | Expected Status | What It Demonstrates |
|---|---|---|---|
| **Happy Path** | *Fetch sales data, summarize by region, generate a chart, and email the report* | `success` | Clean 5-agent pipeline, 100% confidence |
| **Recovery Fallback** | *...generate a chart with failure simulation...* | `completed_with_recovery` | Retry → modified strategy → fallback to text-only report |
| **Escalation** | *...email the report to invalid email* | `escalated` | Draft saved, human action recommended, pipeline halted |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI, Pydantic, Anthropic SDK (Claude) |
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion |
| Agent Framework | Custom orchestrator loop with tool registry pattern |

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

### Docker (Recommended)

```bash
cd flowpilot
docker compose up --build -d
```

Access the UI at [http://localhost:3000](http://localhost:3000).

---

### Local Native
### Backend

```bash
cd flowpilot/backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Set Anthropic API key for real LLM planning
export ANTHROPIC_API_KEY=sk-ant-...

# Start the API server
uvicorn main:app --port 8000 --reload
```

> **Note**: Without an Anthropic API key, the system uses a semantic mock router that produces identical demo behavior.

### Frontend

```bash
cd flowpilot/frontend

# Install dependencies
npm install

# Build and start
npm run build
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Reference

### `POST /analyze`

**Request:**
```json
{
  "instruction": "Fetch last week's sales data, summarize by region, generate a chart, and email the report to the sales team."
}
```

**Response:**
```json
{
  "workflow_name": "dynamic_business_pipeline",
  "orchestrator": "FlowPilot Orchestrator Agent",
  "planned_steps": [
    {
      "tool_name": "data_fetcher",
      "agent_name": "Data Retrieval Agent",
      "purpose": "Retrieve the requested dataset",
      "expected_output": "Raw tabular sales records keyed by region and date",
      "args": { "source": "primary_db" }
    }
  ],
  "execution_log": [
    {
      "step_num": 1,
      "tool_name": "data_fetcher",
      "agent_name": "Data Retrieval Agent",
      "status": "success",
      "timestamp": "2026-03-26T07:31:46Z",
      "recovery_action": null,
      "retries": 0,
      "args": { "source": "primary_db" }
    }
  ],
  "final_status": "success",
  "metrics": {
    "confidence_score": 1.0,
    "risk_level": "low",
    "human_action_needed": false
  },
  "final_output": {
    "report_summary": "SALES REPORT (WITH CHART)..."
  }
}
```

---

## Project Structure

```
flowpilot/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── schemas.py            # Pydantic models, AGENT_MAP, scrub_args()
│   ├── orchestrator.py       # Core agent loop with retry/fallback/escalation
│   ├── llm.py                # Planner (Claude + mock router), validator
│   ├── prompts.py            # System prompts for planning and validation
│   ├── tools.py              # Tool implementations (5 agents)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx      # Dashboard UI with demo scenarios
│   │   │   ├── layout.tsx    # Root layout
│   │   │   └── api/          # AI summarize endpoint
│   │   └── components/
│   │       └── WorkflowUI.tsx # Mission Control panel
│   └── package.json
└── README.md
```

---

## Evaluation Criteria Alignment

| Criterion | How FlowPilot Addresses It |
|---|---|
| **Decomposition quality** | Each step has `purpose` + `expected_output`; plan is instruction-adaptive |
| **Tool adherence** | Strict `AVAILABLE_TOOLS` registry; per-tool required-field validation |
| **Failure handling** | Modified strategy on retry (not blind); semantic fallback; `recovery_action` logged |
| **Escalation appropriateness** | Specific `escalation_reason` + `recommended_human_action` |
| **Execution log quality** | ISO timestamps, agent names, scrubbed args, error details per entry |
| **End-to-end completion** | 3 scenarios all resolve: `success`, `completed_with_recovery`, `escalated` |

---

## License

Built for the Nasiko Shipathon 2 Hackathon.
