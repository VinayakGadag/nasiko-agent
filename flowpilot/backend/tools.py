import json
from typing import Dict, Any

def data_fetcher(args: Dict[str, Any]) -> Dict[str, Any]:
    print(f"Executing data_fetcher with args: {args}")
    # Simulating a rate limit scenario if requested
    if args.get("force_429"):
        raise Exception("429 Too Many Requests: Rate limit exceeded")
    
    return {
        "data": [
            {"region": "North", "sales": 12500}, 
            {"region": "South", "sales": 15200},
            {"region": "East", "sales": 9800},
            {"region": "West", "sales": 11300}
        ], 
        "source": args.get("source", "primary_db")
    }

def data_transformer(args: Dict[str, Any]) -> Dict[str, Any]:
    print(f"Executing data_transformer with args: {args}")
    data = args.get("data", [])
    
    # Simulating a bad data transformation that needs recovery
    if args.get("force_malformed"):
        return {"error": "Malformed data output: missing aggregation keys", "raw": data}
        
    total_sales = sum([d.get("sales", 0) for d in data])
    
    return {
        "summary": "Data cleaned and aggregated.",
        "total_records": len(data),
        "total_value": total_sales,
        "structured_data": data
    }

def chart_generator(args: Dict[str, Any]) -> Dict[str, Any]:
    print(f"Executing chart_generator with args: {args}")
    # Simulating a fatal format error that triggers a fallback strategy
    if args.get("force_format_error") or args.get("chart_type") == "invalid_type":
        raise ValueError("Invalid chart format or rendering error: requested type not supported by rendering engine.")
    
    # Return a dummy base64 string representing a chart graphic
    return {
        "chart_base64": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", 
        "type": args.get("chart_type", "bar_chart")
    }

def report_composer(args: Dict[str, Any]) -> Dict[str, Any]:
    print(f"Executing report_composer with args: {args}")
    chart = args.get("chart_data", None)
    summary = args.get("data_summary", "General data report.")
    total = args.get("total_value", 0)
    
    if chart:
        report_text = f"SALES REPORT (WITH CHART)\n-------------------------\nSummary: {summary}\nTotal Value: ${total}\n[Chart Rendered: True]"
    else:
        # This is where the Smart Recovery becomes visible
        report_text = f"SALES REPORT (TEXT ONLY FALLBACK)\n---------------------------------\nSummary: {summary}\nTotal Value: ${total}\n[Notice: Chart generation failed. Defaulting to text-only executive summary.]"
        
    return {"composed_report": report_text}

def email_dispatcher(args: Dict[str, Any]) -> Dict[str, Any]:
    print(f"Executing email_dispatcher with args: {args}")
    recipient = args.get("recipient", "")
    
    # Validating email to trigger Escalation
    if "@" not in recipient or "invalid" in recipient:
        raise ValueError(f"Invalid recipient email address: {recipient}")
    
    return {"message_id": "msg_001_success", "status": "sent", "recipient": recipient}

AVAILABLE_TOOLS = {
    "data_fetcher": data_fetcher,
    "data_transformer": data_transformer,
    "chart_generator": chart_generator,
    "report_composer": report_composer,
    "email_dispatcher": email_dispatcher
}
