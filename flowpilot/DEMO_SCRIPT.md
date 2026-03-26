# FlowPilot — Demo Presentation Script

**Duration**: ~3 minutes

---

## Opening (15 sec)

> "FlowPilot is an AI Operations Teammate that takes a single natural-language business instruction and autonomously executes a full multi-agent workflow — with intelligent retry, fallback recovery, and escalation."

---

## Scenario 1 — Happy Path (45 sec)

**Click**: "Happy Path" demo button

**Talk through while it runs:**
> "I've given a simple instruction: fetch sales data, summarize it, chart it, and email the report."
>
> "The orchestrator **decomposes** this into 5 agent steps — each one shows the purpose and the expected output. Notice this isn't a generic plan — these descriptions are specific to my instruction."
>
> "All 5 agents complete successfully — 100% confidence, low risk. The report includes the chart and the email was dispatched."

**Key points to highlight:**
- Agent Execution Plan with `expected_output` cards
- Timestamps on every telemetry entry
- Orchestration Metrics: SUCCESS, 100%, LOW

---

## Scenario 2 — Recovery Fallback (60 sec)

**Click**: "Recovery Fallback" demo button

**Talk through while it runs:**
> "Now I'm injecting a chart generation failure into the same workflow."
>
> "Watch the Visualization Agent — it fails, then **modifies its strategy** by switching to a simplified_bar renderer. After 3 retries, the orchestrator makes a decision: pivot to a text-only report and **continue the pipeline**."
>
> "Look at the recovery action: *'Chart generation failed after 2 retries. Orchestrator pivoted to text-only report.'* This isn't a blind retry — the agent diagnosed the problem and chose a fallback strategy."
>
> "Final status: COMPLETED WITH RECOVERY. Confidence dropped to 85%. Risk elevated to MODERATE. But the workflow completed — no human intervention needed."

**Key points to highlight:**
- `RECOVERED VIA FALLBACK` badge + `3 RETRIES` badge
- Green recovery action text with ⚡ icon
- Report output says `(TEXT ONLY FALLBACK)` — proving the fallback path worked
- Metrics show reduced confidence

---

## Scenario 3 — Escalation (60 sec)

**Click**: "Escalation Path" demo button

**Talk through while it runs:**
> "Here I've given the system an invalid email recipient — simulating a real-world validation failure."
>
> "The Communication Agent detects the invalid address and fails. But instead of just crashing, the orchestrator makes an intelligent decision: save the report as a draft and **escalate to a human**."
>
> "Look at the escalation metadata — it's not just 'failed'. It tells you:
> - **Why**: 'Invalid email recipient address — dispatch blocked to prevent data leak'
> - **What to do**: 'Verify the recipient in the CRM and re-trigger the dispatch step'
>
> This is the kind of escalation behavior that makes the system enterprise-ready."

**Key points to highlight:**
- `ESCALATED TO HUMAN` badge
- Escalation Reason + Recommended Human Action box
- `Human Review: Required`
- Risk Level: HIGH
- Draft saved (no data lost)

---

## Closing (15 sec)

> "FlowPilot demonstrates all six evaluation criteria: adaptive decomposition, strict tool adherence, intelligent failure handling, appropriate escalation, audit-quality execution logs, and end-to-end completion across three distinct scenarios."

---

## Judge Q&A Prep

| Expected Question | Answer |
|---|---|
| "How does the planner decide which steps to include?" | It parses the instruction — if you don't mention charts, the Visualization Agent is skipped entirely. The plan is instruction-adaptive, not fixed. |
| "Is the retry just repeating the same call?" | No. On each retry, the agent modifies its strategy — e.g., switching chart renderer type. It's not a blind retry loop. |
| "What happens to the report when the chart fails?" | The orchestrator tells the Report Agent to generate a text-only version. The report output explicitly says `(TEXT ONLY FALLBACK)`. |
| "Could this work with a real LLM?" | Yes. The system calls Claude for planning when an API key is set. The mock router is a deterministic fallback that produces identical demo behavior. |
| "How do you ensure tool adherence?" | Strict `AVAILABLE_TOOLS` registry. If the LLM names a tool not in the dict, it throws `ValueError`. Per-tool required-field validation also catches semantically invalid outputs. |
