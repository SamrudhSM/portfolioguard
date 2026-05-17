import os
import json
import re
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from groq import Groq
from neo4j_client import client as neo4j_client
import yfinance as yf
from tools.search_news import search_news

load_dotenv()

# Initialize Groq client
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

app = FastAPI(title="PortfolioGuard API")

@app.on_event("startup")
async def startup_event():
    print("Clearing Neo4j database for fresh session...")
    neo4j_client.clear_graph()
    print("Neo4j database cleared.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Holding(BaseModel):
    symbol: str
    name: str
    type: str
    quantity: float

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    portfolio: List[Holding]

def get_current_prices(portfolio: List[Holding]) -> Dict[str, Any]:
    prices = {}
    for holding in portfolio:
        try:
            ticker = yf.Ticker(holding.symbol)
            price = ticker.fast_info.last_price
            prices[holding.symbol] = round(price, 2)
        except Exception:
            prices[holding.symbol] = "N/A"
    return prices

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        latest_query = next((m.content for m in reversed(request.messages) if m.role == 'user'), "")
        
        live_news_context = "No recent live news found. Rely on your general knowledge.\n\n"
        if latest_query:
            try:
                news_results = search_news(latest_query, max_results=3)
                if news_results:
                    live_news_context = "--- LIVE WEB SEARCH RESULTS FOR CONTEXT ---\n"
                    for i, n in enumerate(news_results, 1):
                        live_news_context += f"[{i}] {n['title']} ({n['source']})\n{n['description']}\n\n"
            except Exception as e:
                print(f"News search failed: {e}")

        prices = get_current_prices(request.portfolio)
        
        portfolio_str_lines = []
        for h in request.portfolio:
            price = prices.get(h.symbol, 'N/A')
            portfolio_str_lines.append(f"- {h.name} ({h.symbol}): {h.quantity} units, Current Price: ₹{price}")
        portfolio_str = "\n".join(portfolio_str_lines)
        
        system_prompt = (
            "You are PortfolioGuard AI, an expert financial and geopolitical analyst. "
            "You provide ultra-fast, sharp insights on how news and global events impact the user's portfolio.\n"
            f"User's Current Portfolio:\n{portfolio_str}\n\n"
            f"{live_news_context}"
            "Respond conversationally, as a high-end AI assistant inside a Bloomberg-style terminal. "
            "Provide clear, actionable analysis. Do not use overly flowery language. Stay professional, "
            "concise, and data-driven.\n\n"
            "CRITICAL REQUIREMENT: You MUST output your ENTIRE response as a single valid JSON object. The JSON object must contain exactly two keys:\n"
            "1. 'analysis_text': A string containing your conversation text, followed by the structured 'Impact Report' table in markdown format.\n"
            "2. 'graph': A JSON object containing 'nodes' and 'links' arrays for the Knowledge Graph.\n\n"
            "Example JSON Output:\n"
            "{\n"
            '  "analysis_text": "The price of oil impacts...\\n\\n### Portfolio Impact Report\\n| Stock Name | Impact | Rationale |\\n|---|---|---|\\n| Stock A | 🟩 UP | Reason |",\n'
            '  "graph": {\n'
            '    "nodes": [{"id": "OIL", "name": "Crude Oil", "type": "Commodity", "group": 5}],\n'
            '    "links": [{"source": "OIL", "target": "RELIANCE", "label": "BOOSTS_REVENUE"}]\n'
            '  }\n'
            "}\n"
            "Ensure the JSON is perfectly valid. Group color numbers: 1=Country, 2=Company, 3=Sector, 4=Event, 5=Commodity/Asset."
        )
        
        # Prepare messages for Groq
        groq_messages = [{"role": "system", "content": system_prompt}]
        for msg in request.messages:
            groq_messages.append({"role": msg.role, "content": msg.content})
            
        chat_completion = client.chat.completions.create(
            messages=groq_messages,
            model="llama-3.3-70b-versatile",
            response_format={"type": "json_object"}
        )
        
        raw_response = chat_completion.choices[0].message.content
        
        try:
            json_data = json.loads(raw_response)
            assistant_message = json_data.get("analysis_text", "No analysis text provided.")
            graph_data = json_data.get("graph", {})
            nodes = graph_data.get("nodes", [])
            links = graph_data.get("links", [])
            if nodes and links:
                neo4j_client.update_graph_data(nodes, links)
        except json.JSONDecodeError as e:
            print(f"Failed to parse JSON response: {e}")
            assistant_message = raw_response
                
        return {
            "status": "success",
            "data": {
                "message": assistant_message
            }
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }

@app.get("/api/graph")
async def get_graph():
    try:
        data = neo4j_client.get_graph_data()
        return {"status": "success", "data": data}
    except Exception as e:
        return {"status": "error", "message": str(e)}
