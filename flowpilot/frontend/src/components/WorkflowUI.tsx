"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, AlertCircle, RefreshCw, XCircle,
  ArrowRight, Bot, ShieldAlert, Network, Cpu, Clock, Zap
} from "lucide-react";

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS: Record<string, { label: string; color: string; border: string; bg: string; icon: any }> = {
  pending:                 { label: "Running",                color: "text-zinc-400",    border: "border-zinc-500/30",    bg: "bg-zinc-500/8",    icon: RefreshCw },
  success:                 { label: "Completed",              color: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/8", icon: CheckCircle2 },
  retry_success:           { label: "Recovered via Retry",    color: "text-blue-400",    border: "border-blue-400/30",    bg: "bg-blue-400/8",    icon: RefreshCw },
  completed_with_recovery: { label: "Recovered via Fallback", color: "text-amber-400",   border: "border-amber-400/30",   bg: "bg-amber-400/8",   icon: ShieldAlert },
  escalated:               { label: "Escalated to Human",     color: "text-rose-400",    border: "border-rose-400/30",    bg: "bg-rose-400/8",    icon: AlertCircle },
  failed:                  { label: "Failed",                 color: "text-rose-600",    border: "border-rose-600/30",    bg: "bg-rose-600/8",    icon: XCircle },
};

const AGENT_ROLES = [
  { name: "FlowPilot Orchestrator Agent", role: "Coordinates agents end-to-end", primary: true },
  { name: "Data Retrieval Agent",         role: "Fetches source datasets" },
  { name: "Transformation Agent",         role: "Cleans and structures data" },
  { name: "Visualization Agent",          role: "Generates charts and graphs" },
  { name: "Report Agent",                 role: "Composes executive reports" },
  { name: "Communication Agent",          role: "Dispatches to recipients" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const s: any = (obj: React.CSSProperties) => obj;

function badge(text: string, color: string, bg: string) {
  return (
    <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", padding: "0.2rem 0.5rem", borderRadius: 999, border: "1px solid", display: "inline-block" }} className={`${color} ${bg} border-current`}>
      {text}
    </span>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <h2 style={{ fontSize: "0.6rem", fontWeight: 700, color: "#71717a", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.75rem" }}>{children}</h2>;
}

function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: "0.75rem", padding: "1.25rem", ...style }}>{children}</div>;
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function WorkflowUI({ resultData, isExecuting }: { resultData: any; isExecuting: boolean }) {
  const [visibleLogs, setVisibleLogs] = useState<any[]>([]);
  const [showFinal, setShowFinal] = useState(false);
  const [explanation, setExplanation] = useState("");

  useEffect(() => {
    if (!resultData) { setVisibleLogs([]); setShowFinal(false); setExplanation(""); return; }
    let i = 0;
    const logs = resultData.execution_log || [];
    setVisibleLogs([]);
    const iv = setInterval(() => {
      if (i < logs.length) { if (logs[i]) setVisibleLogs(p => [...p, logs[i]]); i++; }
      else { clearInterval(iv); setTimeout(() => setShowFinal(true), 500); generateExplanation(resultData); }
    }, 800);
    return () => clearInterval(iv);
  }, [resultData]);

  const generateExplanation = async (data: any) => {
    try {
      const res = await fetch("/api/summarize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const d = await res.json();
      setExplanation(d.explanation);
    } catch { setExplanation("Summary unavailable."); }
  };

  if (!resultData && !isExecuting) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem", padding: "1.5rem" }}>
        <AgentRoster />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.75rem", color: "#52525b" }}>
          <Bot size={40} style={{ opacity: 0.15 }} />
          <p style={{ fontSize: "0.8rem" }}>Select a scenario or enter an instruction to begin orchestration.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* ── Orchestrator Banner ─────────────────────────────────────────── */}
      {resultData && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.6rem 1rem", borderRadius: "0.65rem", border: "1px solid rgba(59,130,246,0.25)", background: "rgba(59,130,246,0.06)" }}>
          <Network size={14} style={{ color: "#60a5fa" }} />
          <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.1em" }}>
            {resultData.orchestrator || "FlowPilot Orchestrator Agent"}
          </span>
          <span style={{ fontSize: "0.65rem", color: "#52525b" }}>— coordinating multi-agent workflow</span>
        </motion.div>
      )}

      {/* ── 1. Agent Execution Plan ─────────────────────────────────────── */}
      {resultData?.planned_steps?.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Label>Agent Execution Plan</Label>
          <div style={{ display: "flex", gap: "0.5rem", overflowX: "auto", paddingBottom: "0.5rem" }}>
            {resultData.planned_steps.map((step: any, i: number) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", flexShrink: 0 }}>
                <div style={{ background: "#0f0f11", border: "1px solid #2a2a2e", padding: "0.75rem", borderRadius: "0.65rem", width: "12rem" }}>
                  <div style={{ fontSize: "0.55rem", color: "#52525b", fontFamily: "monospace", marginBottom: "0.3rem" }}>STEP {i + 1}</div>
                  <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#e4e4e7", marginBottom: "0.2rem" }}>
                    {step.agent_name || step.tool_name}
                  </div>
                  <div style={{ fontSize: "0.6rem", fontFamily: "monospace", color: "#3b82f6", marginBottom: "0.4rem" }}>
                    {step.tool_name}
                  </div>
                  <div style={{ fontSize: "0.62rem", color: "#a1a1aa", lineHeight: 1.4, marginBottom: "0.4rem" }}>
                    {step.purpose}
                  </div>
                  {step.expected_output && (
                    <div style={{ fontSize: "0.58rem", color: "#6b7280", background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)", padding: "0.3rem 0.4rem", borderRadius: "0.35rem", lineHeight: 1.35 }}>
                      <span style={{ color: "#34d399", fontWeight: 600 }}>↳ </span>{step.expected_output}
                    </div>
                  )}
                </div>
                {i < resultData.planned_steps.length - 1 && (
                  <div style={{ display: "flex", alignItems: "center", height: "3rem", marginTop: "3.5rem", padding: "0 0.2rem" }}>
                    <ArrowRight size={11} style={{ color: "#3f3f46" }} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── 2. Agent Telemetry Feed ─────────────────────────────────────── */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <Label>Agent Telemetry</Label>
          {(isExecuting && !showFinal) && (
            <span style={{ display: "inline-flex", position: "relative", width: "0.5rem", height: "0.5rem", marginTop: "-0.6rem" }}>
              <span style={{ position: "absolute", width: "100%", height: "100%", borderRadius: "50%", background: "#10b981", opacity: 0.6, animation: "ping 1s infinite" }}></span>
              <span style={{ position: "relative", width: "0.5rem", height: "0.5rem", borderRadius: "50%", background: "#10b981" }}></span>
            </span>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          <AnimatePresence>
            {visibleLogs.filter(Boolean).map((log: any, i: number) => {
              const st = STATUS[log?.status] || STATUS.pending;
              const Icon = st.icon;
              return (
                <motion.div key={i} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                  style={{ borderRadius: "0.75rem", padding: "0.9rem 1rem", display: "flex", gap: "0.75rem", border: "1px solid" }}
                  className={`${st.border} ${st.bg}`}>
                  {/* Status icon */}
                  <div style={{ marginTop: 2 }} className={st.color}><Icon size={15} /></div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Header row */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.4rem", flexWrap: "wrap" }}>
                      <div>
                        <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#e4e4e7" }}>{log?.agent_name || log?.tool_name}</span>
                        <span style={{ fontSize: "0.6rem", fontFamily: "monospace", color: "#52525b", marginLeft: "0.4rem" }}>({log?.tool_name})</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
                        {badge(st.label, st.color, st.bg)}
                        {(log?.retries ?? 0) > 0 && badge(`${log.retries} retries`, "text-amber-400", "bg-amber-400/10")}
                      </div>
                    </div>

                    {/* Args (clean) */}
                    <div style={{ fontSize: "0.62rem", color: "#71717a", fontFamily: "monospace", marginBottom: "0.35rem", wordBreak: "break-all" }}>
                      <span style={{ opacity: 0.5 }}>args: </span>
                      {JSON.stringify(log?.args || {}).substring(0, 120)}{JSON.stringify(log?.args || {}).length > 120 ? "…" : ""}
                    </div>

                    {/* Timestamp */}
                    {log?.timestamp && (
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.58rem", color: "#52525b", marginBottom: "0.3rem" }}>
                        <Clock size={10} />{log.timestamp}
                      </div>
                    )}

                    {/* Recovery action */}
                    {log?.recovery_action && (
                      <div style={{ fontSize: "0.65rem", color: "#34d399", background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.2)", padding: "0.35rem 0.55rem", borderRadius: "0.4rem", marginTop: "0.4rem", display: "flex", alignItems: "flex-start", gap: "0.3rem" }}>
                        <Zap size={11} style={{ marginTop: 2, flexShrink: 0 }} />
                        <span><strong>Recovery action: </strong>{log.recovery_action}</span>
                      </div>
                    )}

                    {/* Error details */}
                    {log?.error_details && (
                      <div style={{ fontSize: "0.62rem", color: "#f87171", background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", padding: "0.4rem 0.55rem", borderRadius: "0.4rem", fontFamily: "monospace", marginTop: "0.35rem" }}>
                        ERR: {log.error_details}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Loading dots */}
          {(isExecuting || (resultData && !showFinal)) && visibleLogs.length < (resultData?.execution_log?.length || 999) && (
            <div style={{ display: "flex", justifyContent: "center", gap: "0.3rem", padding: "0.9rem", border: "1px dashed #27272a", borderRadius: "0.65rem" }}>
              {[0, 150, 300].map(d => <span key={d} style={{ width: "0.35rem", height: "0.35rem", background: "#52525b", borderRadius: "50%", animation: `bounce 1s ${d}ms infinite` }} />)}
            </div>
          )}
        </div>
      </div>

      {/* ── 3. Final Summary ───────────────────────────────────────────── */}
      <AnimatePresence>
        {showFinal && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

            {/* Metrics + Explainability */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              {/* Orchestration Metrics */}
              <Card>
                <Label>Orchestration Metrics</Label>
                <MRow label="Final Status">
                  <span style={{
                    fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase",
                    color: resultData?.final_status === "success" ? "#34d399"
                      : resultData?.final_status === "completed_with_recovery" ? "#fbbf24" : "#f87171"
                  }}>
                    {(resultData?.final_status || "").replace(/_/g, " ")}
                  </span>
                </MRow>
                <MRow label="Confidence">{`${Math.round((resultData?.metrics?.confidence_score || 0) * 100)}%`}</MRow>
                <MRow label="Risk Level">{resultData?.metrics?.risk_level?.toUpperCase() || "N/A"}</MRow>
                <MRow label="Human Review">{resultData?.metrics?.human_action_needed ? "Required" : "Not Required"}</MRow>

                {resultData?.metrics?.escalation_reason && (
                  <div style={{ marginTop: "0.75rem", background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)", padding: "0.65rem", borderRadius: "0.5rem", fontSize: "0.65rem", color: "#fca5a5" }}>
                    <div style={{ fontWeight: 700, marginBottom: "0.3rem" }}>
                      <ShieldAlert size={11} style={{ display: "inline", marginRight: "0.3rem" }} />Escalation Reason
                    </div>
                    <div style={{ marginBottom: "0.4rem" }}>{resultData.metrics.escalation_reason}</div>
                    {resultData?.metrics?.recommended_human_action && (
                      <div style={{ color: "#fde68a", borderTop: "1px solid rgba(239,68,68,0.15)", paddingTop: "0.4rem" }}>
                        <strong>Recommended action: </strong>{resultData.metrics.recommended_human_action}
                      </div>
                    )}
                  </div>
                )}
              </Card>

              {/* AI Explainability */}
              <Card style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <Label>What Happened?</Label>
                  <span style={{ fontSize: "0.55rem", background: "rgba(59,130,246,0.12)", color: "#60a5fa", border: "1px solid rgba(59,130,246,0.25)", padding: "0.15rem 0.4rem", borderRadius: "0.25rem", marginTop: "-0.65rem" }}>AI SUMMARY</span>
                </div>
                <p style={{ fontSize: "0.73rem", color: "#a1a1aa", lineHeight: 1.65, flex: 1 }}>
                  {explanation || "Generating summary…"}
                </p>
              </Card>
            </div>

            {/* Workflow Output */}
            {(resultData?.final_output?.report_summary || resultData?.final_output?.chart_data || resultData?.final_output?.saved_draft_id) && (
              <Card>
                <Label>Workflow Output</Label>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  {resultData.final_output.report_summary && (
                    <div style={{ background: "#09090b", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #27272a" }}>
                      <div style={{ fontSize: "0.55rem", fontFamily: "monospace", color: "#52525b", marginBottom: "0.35rem" }}>REPORT AGENT OUTPUT</div>
                      <p style={{ fontSize: "0.7rem", color: "#d4d4d8", whiteSpace: "pre-line" }}>{resultData.final_output.report_summary}</p>
                    </div>
                  )}
                  {resultData.final_output.chart_data && (
                    <div style={{ background: "#09090b", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #27272a" }}>
                      <div style={{ fontSize: "0.55rem", fontFamily: "monospace", color: "#52525b", marginBottom: "0.5rem" }}>VISUALIZATION AGENT OUTPUT</div>
                      <div style={{ height: "3rem", display: "flex", alignItems: "flex-end", gap: "0.2rem" }}>
                        {[55, 80, 100, 40, 90, 65, 75].map((h, i) => (
                          <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: "0.2rem 0.2rem 0 0", background: i % 2 === 0 ? "#3b82f6" : "#10b981", opacity: 0.85 }} />
                        ))}
                      </div>
                    </div>
                  )}
                  {resultData.final_output.saved_draft_id && (
                    <div style={{ background: "#09090b", padding: "0.75rem", borderRadius: "0.5rem", border: "1px solid #27272a", fontSize: "0.7rem", color: "#d4d4d8" }}>
                      <span style={{ fontFamily: "monospace", color: "#52525b" }}>DRAFT SAVED: </span>{resultData.final_output.saved_draft_id}
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Agent Roster */}
            <AgentRoster />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function MRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
      <span style={{ fontSize: "0.72rem", color: "#a1a1aa" }}>{label}</span>
      <span style={{ fontSize: "0.72rem", fontFamily: "monospace", color: "#e4e4e7" }}>{children}</span>
    </div>
  );
}

function AgentRoster() {
  return (
    <div style={{ background: "#18181b", border: "1px solid #27272a", borderRadius: "0.75rem", padding: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "0.75rem" }}>
        <Cpu size={12} style={{ color: "#60a5fa" }} />
        <h2 style={{ fontSize: "0.6rem", fontWeight: 700, color: "#71717a", letterSpacing: "0.12em", textTransform: "uppercase" }}>A2A Agent Roster</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
        {AGENT_ROLES.map((a, i) => (
          <div key={i} style={{ background: "#0f0f11", border: a.primary ? "1px solid rgba(59,130,246,0.35)" : "1px solid #27272a", borderRadius: "0.5rem", padding: "0.55rem 0.7rem" }}>
            <div style={{ fontSize: "0.62rem", fontWeight: 700, color: a.primary ? "#60a5fa" : "#e4e4e7", marginBottom: "0.15rem" }}>{a.name}</div>
            <div style={{ fontSize: "0.58rem", color: "#71717a" }}>{a.role}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
