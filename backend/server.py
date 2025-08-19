from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: Optional[str] = None
    monthly_income: float = 0.0
    occupation: str = ""
    financial_goals: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    monthly_income: float = 0.0
    occupation: str = ""

class Transaction(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    category: str
    description: str
    transaction_type: str  # income, expense
    date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TransactionCreate(BaseModel):
    user_id: str
    amount: float
    category: str
    description: str
    transaction_type: str

class FinancialGoal(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    target_amount: float
    current_amount: float = 0.0
    target_date: datetime
    category: str
    status: str = "active"  # active, completed, paused
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FinancialGoalCreate(BaseModel):
    user_id: str
    title: str
    target_amount: float
    target_date: datetime
    category: str

class CoachingSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_id: str
    message: str
    response: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CoachingMessage(BaseModel):
    user_id: str
    message: str

class FinancialAnalysis(BaseModel):
    user_id: str
    total_income: float
    total_expenses: float
    savings_rate: float
    top_expense_categories: List[Dict[str, Any]]
    financial_health_score: float
    recommendations: List[str]

# Helper functions
def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item, dict):
        for key, value in item.items():
            if isinstance(value, str) and key in ['created_at', 'date', 'target_date', 'timestamp']:
                try:
                    item[key] = datetime.fromisoformat(value.replace('Z', '+00:00'))
                except:
                    pass
    return item

# User Management
@api_router.post("/users", response_model=User)
async def create_user(user_data: UserCreate):
    user = User(**user_data.dict())
    user_dict = prepare_for_mongo(user.dict())
    await db.users.insert_one(user_dict)
    return user

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**parse_from_mongo(user))

@api_router.get("/users", response_model=List[User])
async def get_users():
    users = await db.users.find().to_list(1000)
    return [User(**parse_from_mongo(user)) for user in users]

# Transaction Management
@api_router.post("/transactions", response_model=Transaction)
async def create_transaction(transaction_data: TransactionCreate):
    transaction = Transaction(**transaction_data.dict())
    transaction_dict = prepare_for_mongo(transaction.dict())
    await db.transactions.insert_one(transaction_dict)
    return transaction

@api_router.get("/transactions/{user_id}", response_model=List[Transaction])
async def get_user_transactions(user_id: str):
    transactions = await db.transactions.find({"user_id": user_id}).to_list(1000)
    return [Transaction(**parse_from_mongo(tx)) for tx in transactions]

@api_router.delete("/transactions/{transaction_id}")
async def delete_transaction(transaction_id: str):
    result = await db.transactions.delete_one({"id": transaction_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return {"message": "Transaction deleted successfully"}

# Financial Goals Management
@api_router.post("/goals", response_model=FinancialGoal)
async def create_goal(goal_data: FinancialGoalCreate):
    goal = FinancialGoal(**goal_data.dict())
    goal_dict = prepare_for_mongo(goal.dict())
    await db.goals.insert_one(goal_dict)
    return goal

@api_router.get("/goals/{user_id}", response_model=List[FinancialGoal])
async def get_user_goals(user_id: str):
    goals = await db.goals.find({"user_id": user_id}).to_list(1000)
    return [FinancialGoal(**parse_from_mongo(goal)) for goal in goals]

@api_router.put("/goals/{goal_id}/update")
async def update_goal_progress(goal_id: str, amount: float):
    result = await db.goals.update_one(
        {"id": goal_id},
        {"$inc": {"current_amount": amount}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"message": "Goal updated successfully"}

# Financial Analysis
@api_router.get("/analysis/{user_id}", response_model=FinancialAnalysis)
async def get_financial_analysis(user_id: str):
    # Get user transactions
    transactions = await db.transactions.find({"user_id": user_id}).to_list(1000)
    
    # Calculate metrics
    total_income = sum(tx['amount'] for tx in transactions if tx['transaction_type'] == 'income')
    total_expenses = sum(tx['amount'] for tx in transactions if tx['transaction_type'] == 'expense')
    
    savings_rate = ((total_income - total_expenses) / total_income * 100) if total_income > 0 else 0
    
    # Top expense categories
    expense_categories = {}
    for tx in transactions:
        if tx['transaction_type'] == 'expense':
            category = tx['category']
            expense_categories[category] = expense_categories.get(category, 0) + tx['amount']
    
    top_categories = [
        {"category": cat, "amount": amt} 
        for cat, amt in sorted(expense_categories.items(), key=lambda x: x[1], reverse=True)[:5]
    ]
    
    # Simple financial health score (0-100)
    health_score = min(100, max(0, savings_rate * 2))  # Basic calculation
    
    # Basic recommendations
    recommendations = []
    if savings_rate < 10:
        recommendations.append("Try to save at least 10% of your income")
    if savings_rate > 30:
        recommendations.append("Great job! Consider investing your surplus savings")
    
    return FinancialAnalysis(
        user_id=user_id,
        total_income=total_income,
        total_expenses=total_expenses,
        savings_rate=savings_rate,
        top_expense_categories=top_categories,
        financial_health_score=health_score,
        recommendations=recommendations
    )

# AI Coaching
@api_router.post("/coaching/chat")
async def chat_with_coach(message_data: CoachingMessage):
    try:
        # Get user data for personalized coaching
        user = await db.users.find_one({"id": message_data.user_id})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Get recent transactions for context
        transactions = await db.transactions.find({"user_id": message_data.user_id}).sort("date", -1).to_list(10)
        goals = await db.goals.find({"user_id": message_data.user_id}).to_list(10)
        
        # Create coaching context
        context = f"""
        User Profile:
        - Name: {user['name']}
        - Monthly Income: ₹{user['monthly_income']:,.2f}
        - Occupation: {user['occupation']}
        
        Recent Transactions: {json.dumps(transactions[:5], default=str) if transactions else 'No recent transactions'}
        
        Financial Goals: {json.dumps(goals, default=str) if goals else 'No goals set'}
        """
        
        # Create unique session ID for each conversation
        session_id = f"user_{message_data.user_id}_{datetime.now().strftime('%Y%m%d')}"
        
        # Initialize AI chat with financial coaching system message
        system_message = f"""You are a professional financial advisor and coach specializing in personal finance for Indian users. 
        You help users with budgeting, saving, investing, and achieving financial goals. Always provide amounts in Indian Rupees (₹).
        
        Focus on:
        1. Practical, actionable advice
        2. Indian financial context (SIP, EPF, PPF, etc.)
        3. Risk assessment and management
        4. Goal-based financial planning
        5. Expense optimization
        
        Be encouraging, professional, and provide specific recommendations.
        
        User Context: {context}
        """
        
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=session_id,
            system_message=system_message
        ).with_model("openai", "gpt-4o")
        
        # Send user message
        user_message = UserMessage(text=message_data.message)
        response = await chat.send_message(user_message)
        
        # Save coaching session
        session = CoachingSession(
            user_id=message_data.user_id,
            session_id=session_id,
            message=message_data.message,
            response=response
        )
        session_dict = prepare_for_mongo(session.dict())
        await db.coaching_sessions.insert_one(session_dict)
        
        return {"response": response, "session_id": session_id}
        
    except Exception as e:
        logger.error(f"Error in coaching chat: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Coaching service error: {str(e)}")

@api_router.get("/coaching/history/{user_id}")
async def get_coaching_history(user_id: str):
    sessions = await db.coaching_sessions.find({"user_id": user_id}).sort("timestamp", -1).to_list(50)
    return [CoachingSession(**parse_from_mongo(session)) for session in sessions]

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "Financial Coaching AI API is running"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()