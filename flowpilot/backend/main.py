from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from schemas import AnalyzeRequest, AnalyzeResponse
from orchestrator import execute_workflow

app = FastAPI(
    title="FlowPilot API", 
    version="1.0.0", 
    description="AI Operations Teammate for Autonomous Workflow Execution"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_instruction(request: AnalyzeRequest):
    return execute_workflow(request)
