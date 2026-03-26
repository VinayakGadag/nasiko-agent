"use client";

import { useState } from "react";
import WorkflowUI from "@/components/WorkflowUI";

export default function Home() {
  const [instruction, setInstruction] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  const handleRun = async (overrideInstruction?: string) => {
    const currentInstruction = overrideInstruction || instruction;
    console.log("Running workflow with instruction:", currentInstruction);
    if (!currentInstruction.trim()) return;
    
    setIsExecuting(true);
    setResultData(null);
    setInstruction(currentInstruction); // Sync UI if scenario was used
    
    try {
      const res = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction: currentInstruction }),
      });
      const data = await res.json();
      console.log("Workflow result received:", data);
      setResultData(data);
    } catch (e) {
      console.error("Workflow execution failed:", e);
      alert("Backend connection failed. Is it running on port 8000?");
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <main 
      className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 h-screen overflow-hidden"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: '1.5rem' }}
    >
      
      {/* LEFT COLUMN: Input & Ops Control */}
      <div 
        className="lg:col-span-4 flex flex-col gap-6 h-full overflow-y-auto pb-10 custom-scrollbar pr-2 z-10"
        style={{ gridColumn: 'span 4 / span 4', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-1">FlowPilot</h1>
          <p className="text-zinc-400 text-sm">AI Operations Teammate</p>
        </div>

        <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 shadow-lg">
          <label className="text-sm font-semibold text-zinc-300 uppercase tracking-wider mb-3 block">Instruction</label>
          <textarea 
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            className="w-full h-32 bg-[#09090b] border border-[#27272a] rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 mb-4 resize-none transition-colors"
            placeholder="E.g., Fetch sales data, summarize it, and generate a chart..."
          />
          <button 
            id="run-workflow-btn"
            type="button"
            disabled={isExecuting || !instruction}
            onClick={() => handleRun()}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
            style={{ backgroundColor: '#2563eb', padding: '0.625rem', borderRadius: '0.5rem', color: 'white', width: '100%' }}
          >
            {isExecuting ? "Processing..." : "Run Workflow"}
          </button>
        </div>

        <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 shadow-lg">
          <label className="text-sm font-semibold text-zinc-300 uppercase tracking-wider mb-3 block">Demo Scenarios</label>
          <div className="flex flex-col gap-2" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button 
              type="button"
              onClick={() => handleRun("Fetch last week's sales data, summarize by region, generate a chart, and email the report to the sales team.")} 
              className="text-left text-xs text-zinc-400 hover:text-white bg-[#09090b] p-3 rounded-lg border border-[#27272a] hover:border-zinc-500 transition-colors z-30 cursor-pointer"
              style={{ textAlign: 'left', backgroundColor: '#09090b', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #27272a', cursor: 'pointer', display: 'block', width: '100%' }}
            >
              <span className="block font-medium text-emerald-400 mb-1" style={{ color: '#34d399', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Happy Path</span>
              Standard successful pipeline
            </button>
            <button 
              type="button"
              onClick={() => handleRun("Fetch last week's sales data, summarize by region, generate a chart with failure simulation, and email the report to the sales team.")} 
              className="text-left text-xs text-zinc-400 hover:text-white bg-[#09090b] p-3 rounded-lg border border-[#27272a] hover:border-zinc-500 transition-colors z-30 cursor-pointer"
              style={{ textAlign: 'left', backgroundColor: '#09090b', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #27272a', cursor: 'pointer', display: 'block', width: '100%' }}
            >
              <span className="block font-medium text-amber-400 mb-1" style={{ color: '#fbbf24', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Recovery Fallback</span>
              Inject chart failure trigger
            </button>
            <button 
              type="button"
              onClick={() => handleRun("Fetch last week's sales data, summarize by region, generate a chart, and email the report to invalid email.")} 
              className="text-left text-xs text-zinc-400 hover:text-white bg-[#09090b] p-3 rounded-lg border border-[#27272a] hover:border-zinc-500 transition-colors z-30 cursor-pointer"
              style={{ textAlign: 'left', backgroundColor: '#09090b', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #27272a', cursor: 'pointer', display: 'block', width: '100%' }}
            >
              <span className="block font-medium text-rose-400 mb-1" style={{ color: '#fb7185', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Escalation Path</span>
              Inject invalid recipient
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Execution & Visualization */}
      <div className="lg:col-span-8 bg-[#09090b] border border-[#27272a] rounded-xl h-full flex flex-col overflow-hidden shadow-2xl relative">
        <WorkflowUI resultData={resultData} isExecuting={isExecuting} />
      </div>

    </main>
  );
}
