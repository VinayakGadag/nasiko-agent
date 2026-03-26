# FlowPilot: AI Operations Teammate for Adaptive Workflow Orchestration

**FlowPilot seamlessly converts natural language instructions into resilient, multi-step workflows.**

---

## The Problem: Why FlowPilot Matters

Traditional automations are brittle. They follow rigid paths and often fail completely upon encountering unexpected conditions, changing data structures, or minor API hiccups. When scripts break, human intervention is required to diagnose, repair, and restart the process from scratch.

**FlowPilot** solves this by introducing dynamic recovery, intelligent fallback mechanisms, and seamless human escalation. It doesn't just execute predefined steps; it orchestrates workflows with the adaptability of a human teammate.

---

## Core Features

- 🧠 **Natural Language Workflow Planning**: Define complex processes using plain English.
- 🔄 **Multi-Step Execution**: Orchestrates intricate sequences of operations autonomously.
- 🛠️ **Tool-Based Orchestration**: Interfaces securely with diverse APIs and external tools.
- 🛡️ **Intelligent Retry & Fallback**: Automatically detects failures and attempts alternative strategies before giving up.
- 🙋 **Human Escalation**: Knows when a problem requires human judgment and escalates gracefully without crashing.
- 📊 **Execution Observability Dashboard**: Provides real-time, transparent insights into the decision-making and execution state of the agent.

---

## Architecture Overview

FlowPilot is built on a modern, scalable, and containerized architecture:

- **Frontend**: Next.js & React (Building a responsive observability dashboard)
- **Backend**: FastAPI (High-performance Python API orchestration)
- **Reasoning Engine**: Claude (Handling complex decomposition and tool selection)
- **Explainability**: Gemini (Translating execution logs into human-readable insights)
- **Deployment**: Fully Dockerized for seamless setup and reliable execution environments

---

## Repository Structure

The complete project source code, including the backend, frontend, and deployment configurations, is located in the nested application directory.

* 👉 **Main Implementation**: [`/flowpilot`](./flowpilot/)

---

## Quick Start

Get FlowPilot running on your local machine in minutes using Docker Compose.

```bash
# 1. Navigate into the main application directory
cd flowpilot

# 2. Build the Docker images
docker compose build

# 3. Start the services in detached mode
docker compose up -d
```

Once running, access the services:
- **Frontend Dashboard**: [http://localhost:3000](http://localhost:3000)
- **Backend API & Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Demo Scenarios

FlowPilot is designed to handle the unpredictable. The platform includes several scenarios demonstrating its capabilities:

1. **Happy Path**: Successfully decomposing and executing a multi-step task without errors.
2. **Recovery Fallback**: Encountering an expected tool failure (e.g., temporary API outage) and successfully utilizing an alternative approach to complete the objective.
3. **Escalation Path**: Identifying a critical authorization failure or missing credential and pausing execution to notify the user for input, rather than continuously failing.

---

## Evaluation Alignment

FlowPilot aligns with rigorous evaluation criteria for autonomous agents:

- **Decomposition Quality**: Breaks ambiguous natural language into logically sequenced, actionable steps.
- **Tool Adherence**: Strictly follows defined tool schemas and constraints during execution.
- **Failure Handling**: Demonstrates resilience against simulated and real-world system errors.
- **Escalation Appropriateness**: Correctly identifies the boundary of its capabilities and defers to humans when necessary.
- **Execution Log Quality**: Provides dense, semantic logs translating machine actions into auditable records.
- **End-to-End Completion**: Successfully drives objectives from initial prompt to final state.

---

**FlowPilot: Your autonomous AI Operations Teammate—not just another automation script.**
