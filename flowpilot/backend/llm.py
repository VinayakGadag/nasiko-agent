import os
import json
from schemas import WorkflowPlan, StepInstruction
from prompts import PLANNER_SYSTEM_PROMPT, VALIDATOR_SYSTEM_PROMPT
import anthropic

def apply_deterministic_triggers(instruction: str, plan: WorkflowPlan) -> WorkflowPlan:
    """Inject failure-simulation flags based on natural-language keywords in the instruction."""
    text = instruction.lower()

    force_chart_error = any(phrase in text for phrase in [
        "failure simulation", "simulate chart failure", "force chart failure", "test fallback"
    ])
    force_fetch_error = any(phrase in text for phrase in [
        "simulate data failure", "force fetch error"
    ])
    force_malformed = any(phrase in text for phrase in [
        "simulate malformed data", "force malformed transform"
    ])
    force_email_error = any(phrase in text for phrase in [
        "simulate email failure", "invalid email"
    ])

    for step in plan.steps:
        if step.tool_name == "chart_generator" and force_chart_error:
            step.args["force_format_error"] = True
        if step.tool_name == "data_fetcher" and force_fetch_error:
            step.args["force_429"] = True
        if step.tool_name == "data_transformer" and force_malformed:
            step.args["force_malformed"] = True
        if step.tool_name == "email_dispatcher" and force_email_error:
            step.args["recipient"] = "invalid@demo.com"

    return plan

def get_anthropic_client():
    api_key = os.getenv("ANTHROPIC_API_KEY", "sk-ant-dummy-key-for-local-dev")
    return anthropic.Anthropic(api_key=api_key)

def generate_plan(instruction: str) -> WorkflowPlan:
    """
    Generates a workflow plan using Claude, falling back to a deterministic
    demo router if the real API key isn't provided or fails.
    """
    client = get_anthropic_client()

    if client.api_key.startswith("sk-ant-dummy"):
        print("Using semantic mock router (No real Anthropic key).")
        return _mocked_generate_plan(instruction)

    try:
        response = client.messages.create(
            model="claude-3-5-sonnet-20241022",
            max_tokens=2048,
            system=PLANNER_SYSTEM_PROMPT,
            messages=[{"role": "user", "content": instruction}],
            tools=[
                {
                    "name": "generate_workflow_plan",
                    "description": "Output the sequence of steps to execute the workflow.",
                    "input_schema": WorkflowPlan.model_json_schema()
                }
            ],
            tool_choice={"type": "tool", "name": "generate_workflow_plan"}
        )

        for content in response.content:
            if content.type == "tool_use" and content.name == "generate_workflow_plan":
                plan = WorkflowPlan(**content.input)
                return apply_deterministic_triggers(instruction, plan)

    except Exception as e:
        print(f"LLM Planning failed: {e}, falling back to mock")

    return _mocked_generate_plan(instruction)

def validate_step(step_name: str, args: dict, result: dict) -> dict:
    """
    Validates the semantic success of a tool's output.
    Checks for error keys and required fields per tool.
    """
    if "error" in result:
        return {"is_valid": False, "feedback": result["error"]}

    # Per-tool required field checks
    required = {
        "data_fetcher":     ["data"],
        "data_transformer": ["structured_data", "summary"],
        "chart_generator":  ["chart_base64"],
        "report_composer":  ["composed_report"],
        "email_dispatcher": ["message_id", "status"],
    }
    for field in required.get(step_name, []):
        if field not in result:
            return {"is_valid": False, "feedback": f"Missing required field '{field}' in {step_name} output"}

    return {"is_valid": True, "feedback": "Valid"}


def _mocked_generate_plan(instruction: str) -> WorkflowPlan:
    """
    Instruction-sensitive mock planner that produces only the steps the
    instruction actually asks for, with rich expected_output metadata.
    """
    text = instruction.lower()

    # Resolve recipient
    recipient = "sales@company.com"
    if "invalid" in text:
        recipient = "invalid@ops.com"
    elif "ops" in text:
        recipient = "ops@company.com"
    elif "management" in text:
        recipient = "management@company.com"

    # Resolve which steps are actually needed
    needs_chart  = any(w in text for w in ["chart", "graph", "visual", "plot"])
    needs_email  = any(w in text for w in ["email", "send", "dispatch", "notify"])
    needs_report = any(w in text for w in ["report", "summary", "compose", "draft"])

    # If neither chart nor email is mentioned, still use a sensible default pipeline
    if not needs_chart and not needs_email and not needs_report:
        needs_report = True
        needs_email  = True

    steps = []

    steps.append(StepInstruction(
        tool_name="data_fetcher",
        args={"source": "primary_db"},
        purpose="Retrieve the requested dataset from the primary data source",
        expected_output="Raw tabular sales records keyed by region and date"
    ))
    steps.append(StepInstruction(
        tool_name="data_transformer",
        args={"aggregate_by": "region", "force_malformed": False},
        purpose="Clean, validate, and aggregate the raw data by region",
        expected_output="Structured regional summary with total values and record counts"
    ))
    if needs_chart:
        steps.append(StepInstruction(
            tool_name="chart_generator",
            args={"chart_type": "bar"},
            purpose="Generate a bar chart visualisation of the regional sales data",
            expected_output="Base64-encoded PNG chart ready for embedding in the report"
        ))
    if needs_report:
        steps.append(StepInstruction(
            tool_name="report_composer",
            args={"template": "executive"},
            purpose="Compose an executive-level business report from the data summary and optional chart",
            expected_output="Formatted report document with summary, totals, and chart (if available)"
        ))
    if needs_email:
        steps.append(StepInstruction(
            tool_name="email_dispatcher",
            args={"recipient": recipient},
            purpose=f"Dispatch the final report to {recipient}",
            expected_output="Delivery confirmation with message ID and recipient"
        ))

    plan = WorkflowPlan(steps=steps)
    return apply_deterministic_triggers(instruction, plan)
