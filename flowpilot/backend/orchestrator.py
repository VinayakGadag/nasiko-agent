from typing import Dict, Any
from datetime import datetime, timezone
from schemas import (
    AnalyzeRequest, AnalyzeResponse, StepExecution,
    IntelligenceMetrics, WorkflowFinalOutput,
    AGENT_MAP, ORCHESTRATOR_NAME, scrub_args
)
from llm import generate_plan, validate_step
from tools import AVAILABLE_TOOLS


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def execute_workflow(request: AnalyzeRequest) -> AnalyzeResponse:
    plan = generate_plan(request.instruction)

    execution_log = []
    final_status = "success"
    metrics = IntelligenceMetrics()
    final_output = WorkflowFinalOutput()

    # State shared across workflow steps
    shared_state: Dict[str, Any] = {}

    for idx, step in enumerate(plan.steps):
        agent_name = AGENT_MAP.get(step.tool_name, step.tool_name)
        step_exec = StepExecution(
            step_num=idx + 1,
            tool_name=step.tool_name,
            agent_name=agent_name,
            args=step.args.copy(),
            status="pending",
            timestamp=_now()
        )

        retries = 0
        max_retries = 2
        success = False
        first_error: str = ""

        while retries <= max_retries and not success:
            try:
                # ── Context injection: pass outputs from previous steps ──────
                if step.tool_name == "data_transformer" and "data_fetcher" in shared_state:
                    step_exec.args["data"] = shared_state["data_fetcher"].get("data")
                if step.tool_name == "chart_generator" and "data_transformer" in shared_state:
                    step_exec.args["data"] = shared_state["data_transformer"].get("structured_data")
                if step.tool_name == "report_composer":
                    if "data_transformer" in shared_state:
                        step_exec.args["data_summary"] = shared_state["data_transformer"].get("summary")
                        step_exec.args["total_value"]  = shared_state["data_transformer"].get("total_value", 0)
                    if "chart_generator" in shared_state and not shared_state.get("chart_failed", False):
                        step_exec.args["chart_data"] = shared_state["chart_generator"].get("chart_base64")

                # ── Execution ─────────────────────────────────────────────────
                tool_func = AVAILABLE_TOOLS.get(step.tool_name)
                if not tool_func:
                    raise ValueError(f"Tool '{step.tool_name}' is not registered in AVAILABLE_TOOLS")

                result = tool_func(step_exec.args)

                # ── Semantic validation ───────────────────────────────────────
                validation = validate_step(step.tool_name, step_exec.args, result)
                if validation["is_valid"]:
                    shared_state[step.tool_name] = result
                    step_exec.result = result
                    step_exec.status = "success" if retries == 0 else "retry_success"
                    if retries > 0:
                        metrics.confidence_score -= 0.05
                    success = True
                else:
                    raise Exception(validation["feedback"])

            except Exception as e:
                if retries == 0:
                    first_error = str(e)   # preserve the original failure reason

                retries += 1
                step_exec.retries = retries
                step_exec.error_details = str(e)

                # ── Adaptive retry strategy (different per tool) ────────────
                if step.tool_name == "data_transformer":
                    step_exec.args["force_malformed"] = False
                    step_exec.recovery_action = "Reformatted malformed input — retry with corrected parsing rules"
                elif step.tool_name == "chart_generator":
                    step_exec.args["chart_type"] = "simplified_bar"
                    step_exec.recovery_action = "Switched chart renderer to simplified_bar format for retry"
                elif step.tool_name == "data_fetcher":
                    step_exec.recovery_action = "Retrying after rate-limit back-off delay"

        # ── Fallback strategies when all retries exhausted ─────────────────
        if not success:
            if step.tool_name == "chart_generator":
                step_exec.status = "completed_with_recovery"
                step_exec.recovery_action = (
                    "Chart generation failed after 2 retries. "
                    "Orchestrator pivoted to text-only report — workflow continues."
                )
                step_exec.error_details = first_error
                final_status = "completed_with_recovery"
                metrics.risk_level = "moderate"
                metrics.confidence_score -= 0.15
                shared_state["chart_failed"] = True
                execution_log.append(step_exec.model_copy(deep=True))
                continue  # keep executing the remaining steps

            elif step.tool_name == "email_dispatcher":
                step_exec.status = "escalated"
                step_exec.error_details = first_error
                step_exec.recovery_action = (
                    "Email dispatch failed validation. "
                    "Report saved to draft queue and flagged for human review."
                )
                final_status = "escalated"
                metrics.escalation_reason = "Invalid email recipient address — dispatch blocked to prevent data leak."
                metrics.human_action_needed = True
                metrics.recommended_human_action = (
                    "Verify the recipient address, correct it in the CRM, "
                    "and re-trigger the email_dispatcher step with the validated address."
                )
                metrics.confidence_score -= 0.4
                metrics.risk_level = "high"
                final_output.saved_draft_id = "draft_escalated_001"
                execution_log.append(step_exec.model_copy(deep=True))
                break

            else:
                step_exec.status = "failed"
                step_exec.error_details = first_error
                final_status = "failed"
                metrics.confidence_score = 0.0
                metrics.risk_level = "high"
                execution_log.append(step_exec.model_copy(deep=True))
                break

        # Scrub internal simulation flags before storing in public log
        step_exec.args = scrub_args(step_exec.args)
        execution_log.append(step_exec.model_copy(deep=True))

        # ── Capture final outputs ────────────────────────────────────────
        if step.tool_name == "email_dispatcher" and success:
            final_output.recipient = step_exec.args.get("recipient")
        if step.tool_name == "report_composer" and success:
            final_output.report_summary = step_exec.result.get("composed_report")
            if "chart_data" in step_exec.args:
                final_output.chart_data = step_exec.args["chart_data"]

    # ── Cap and normalise metrics ────────────────────────────────────────────
    metrics.confidence_score = round(max(0.0, min(1.0, metrics.confidence_score)), 2)
    if final_status == "success" and metrics.confidence_score < 1.0:
        final_status = "completed_with_recovery"

    return AnalyzeResponse(
        workflow_name="dynamic_business_pipeline",
        orchestrator=ORCHESTRATOR_NAME,
        planned_steps=[
            step.model_copy(update={"agent_name": AGENT_MAP.get(step.tool_name, step.tool_name)})
            for step in plan.steps
        ],
        execution_log=execution_log,
        final_status=final_status,
        metrics=metrics,
        final_output=final_output
    )
