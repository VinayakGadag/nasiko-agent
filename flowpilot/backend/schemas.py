from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional, Literal
from datetime import datetime, timezone

# ─── A2A Agent Identity Map ───────────────────────────────────────────────────
AGENT_MAP: Dict[str, str] = {
    "data_fetcher":      "Data Retrieval Agent",
    "data_transformer":  "Transformation Agent",
    "chart_generator":   "Visualization Agent",
    "report_composer":   "Report Agent",
    "email_dispatcher":  "Communication Agent",
}

# Simulation/internal args that should NEVER appear in the public log
_INTERNAL_ARGS = {"force_format_error", "force_429", "force_malformed", "force_email_error"}

ORCHESTRATOR_NAME = "FlowPilot Orchestrator Agent"

def scrub_args(args: Dict[str, Any]) -> Dict[str, Any]:
    """Strip internal simulation flags so the audit log looks clean."""
    return {k: v for k, v in args.items() if k not in _INTERNAL_ARGS}


class StepInstruction(BaseModel):
    tool_name: str = Field(description="Name of the tool/agent to execute")
    agent_name: Optional[str] = Field(default=None, description="Human-readable agent identity")
    args: Dict[str, Any] = Field(description="Arguments for the tool")
    purpose: str = Field(description="Why this step is necessary")
    expected_output: Optional[str] = Field(default=None, description="What a successful execution should produce")

class WorkflowPlan(BaseModel):
    steps: List[StepInstruction]

class StepExecution(BaseModel):
    step_num: int
    tool_name: str
    agent_name: Optional[str] = None
    args: Dict[str, Any]
    status: Literal['pending', 'success', 'retry_success', 'completed_with_recovery', 'failed', 'escalated'] = 'pending'
    retries: int = 0
    recovery_action: Optional[str] = None   # What the agent did to recover
    result: Optional[Any] = None
    error_details: Optional[str] = None
    timestamp: Optional[str] = None         # ISO-8601 UTC timestamp

class IntelligenceMetrics(BaseModel):
    confidence_score: float = 1.0
    risk_level: Literal['low', 'moderate', 'high'] = 'low'
    escalation_reason: Optional[str] = None
    human_action_needed: bool = False
    recommended_human_action: Optional[str] = None  # Actionable human guidance on escalation

class AnalyzeRequest(BaseModel):
    instruction: str

class WorkflowFinalOutput(BaseModel):
    report_summary: Optional[str] = None
    chart_data: Optional[str] = None
    saved_draft_id: Optional[str] = None
    recipient: Optional[str] = None

class AnalyzeResponse(BaseModel):
    workflow_name: str
    orchestrator: str = ORCHESTRATOR_NAME
    planned_steps: List[StepInstruction]
    execution_log: List[StepExecution]
    final_status: str
    metrics: IntelligenceMetrics
    final_output: WorkflowFinalOutput
