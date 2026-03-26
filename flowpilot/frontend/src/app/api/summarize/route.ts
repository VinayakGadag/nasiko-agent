import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const data = await req.json();
  const { final_status, metrics } = data;
  
  let explanation = "The workflow completed successfully without any issues.";

  if (final_status === "completed_with_recovery") {
    explanation = `The workflow encountered an execution failure during one of the steps. However, the orchestrator successfully intercepted the failure and pivoted to a fallback strategy. The workflow completed gracefully with a reduced confidence score of ${metrics.confidence_score * 100}%.`;
  } else if (final_status === "escalated" || metrics.human_action_needed) {
    explanation = `The workflow experienced a critical failure that could not be resolved autonomously (Reason: ${metrics.escalation_reason}). Instead of failing silently, the agent safely parked the process and drafted the result for human review.`;
  } else if (final_status === "failed") {
    explanation = `The workflow suffered a catastrophic failure during execution and halted.`;
  } else {
    // If it's success but there were retries.
    const hasRetries = data.execution_log.some((l: any) => l.retries > 0);
    if (hasRetries) {
      explanation = `The workflow completed successfully, but required intelligent retries during execution to normalize data payloads.`;
    }
  }

  return NextResponse.json({ explanation });
}
