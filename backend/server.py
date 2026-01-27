from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'dream-vault-secret')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Emergent LLM Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app
app = FastAPI(title="Dream Vault API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    created_at: str

class TokenResponse(BaseModel):
    token: str
    user: UserResponse

class DreamCreate(BaseModel):
    title: str
    description: str
    date: str
    tags: List[str] = []
    theme: str = "Other"
    is_lucid: bool = False

class DreamUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None
    tags: Optional[List[str]] = None
    theme: Optional[str] = None
    is_lucid: Optional[bool] = None

class DreamResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    title: str
    description: str
    date: str
    tags: List[str]
    theme: str
    is_lucid: bool
    ai_insight: Optional[str] = None
    created_at: str

class DreamInsightRequest(BaseModel):
    dream_id: str

class StatsResponse(BaseModel):
    total_dreams: int
    lucid_dreams: int
    current_streak: int
    longest_streak: int
    themes_count: dict
    tags_count: dict

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    notification_time: Optional[str] = None
    streak_freeze: Optional[bool] = None

# ===================== AUTH HELPERS =====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    payload = {
        "user_id": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ===================== AUTH ROUTES =====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserRegister):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password": hash_password(user_data.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "notification_time": "08:00",
        "streak_freeze": False
    }
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, user_data.email)
    return TokenResponse(
        token=token,
        user=UserResponse(
            id=user_id,
            email=user_data.email,
            name=user_data.name,
            created_at=user_doc["created_at"]
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["email"])
    return TokenResponse(
        token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return UserResponse(**user)

# ===================== DREAM ROUTES =====================

@api_router.post("/dreams", response_model=DreamResponse)
async def create_dream(dream_data: DreamCreate, user_id: str = Depends(get_current_user)):
    dream_id = str(uuid.uuid4())
    dream_doc = {
        "id": dream_id,
        "user_id": user_id,
        "title": dream_data.title,
        "description": dream_data.description,
        "date": dream_data.date,
        "tags": dream_data.tags,
        "theme": dream_data.theme,
        "is_lucid": dream_data.is_lucid,
        "ai_insight": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.dreams.insert_one(dream_doc)
    return DreamResponse(**dream_doc)

@api_router.get("/dreams", response_model=List[DreamResponse])
async def get_dreams(user_id: str = Depends(get_current_user)):
    dreams = await db.dreams.find({"user_id": user_id}, {"_id": 0}).sort("date", -1).to_list(1000)
    return [DreamResponse(**d) for d in dreams]

@api_router.get("/dreams/{dream_id}", response_model=DreamResponse)
async def get_dream(dream_id: str, user_id: str = Depends(get_current_user)):
    dream = await db.dreams.find_one({"id": dream_id, "user_id": user_id}, {"_id": 0})
    if not dream:
        raise HTTPException(status_code=404, detail="Dream not found")
    return DreamResponse(**dream)

@api_router.put("/dreams/{dream_id}", response_model=DreamResponse)
async def update_dream(dream_id: str, dream_data: DreamUpdate, user_id: str = Depends(get_current_user)):
    dream = await db.dreams.find_one({"id": dream_id, "user_id": user_id})
    if not dream:
        raise HTTPException(status_code=404, detail="Dream not found")
    
    update_data = {k: v for k, v in dream_data.model_dump().items() if v is not None}
    if update_data:
        await db.dreams.update_one({"id": dream_id}, {"$set": update_data})
    
    updated = await db.dreams.find_one({"id": dream_id}, {"_id": 0})
    return DreamResponse(**updated)

@api_router.delete("/dreams/{dream_id}")
async def delete_dream(dream_id: str, user_id: str = Depends(get_current_user)):
    result = await db.dreams.delete_one({"id": dream_id, "user_id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Dream not found")
    return {"message": "Dream deleted successfully"}

# ===================== AI INSIGHT ROUTE =====================

@api_router.post("/dreams/{dream_id}/insight")
async def generate_insight(dream_id: str, user_id: str = Depends(get_current_user)):
    dream = await db.dreams.find_one({"id": dream_id, "user_id": user_id}, {"_id": 0})
    if not dream:
        raise HTTPException(status_code=404, detail="Dream not found")
    
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"dream-insight-{dream_id}",
            system_message="""You are a mystical dream interpreter with deep knowledge of Jungian psychology, symbolism, and dream analysis. 
Analyze dreams with wisdom and insight, offering meaningful interpretations that help the dreamer understand their subconscious mind.
Keep your analysis concise but profound - around 150-200 words. 
Focus on key symbols, emotions, and potential meanings. Be encouraging and insightful."""
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        
        prompt = f"""Analyze this dream:
Title: {dream['title']}
Description: {dream['description']}
Theme: {dream['theme']}
Lucid: {'Yes' if dream['is_lucid'] else 'No'}
Tags: {', '.join(dream['tags']) if dream['tags'] else 'None'}

Provide a mystical yet psychologically grounded interpretation."""
        
        user_message = UserMessage(text=prompt)
        insight = await chat.send_message(user_message)
        
        await db.dreams.update_one({"id": dream_id}, {"$set": {"ai_insight": insight}})
        
        return {"insight": insight}
    except Exception as e:
        logger.error(f"AI insight error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate insight: {str(e)}")

# ===================== STATS ROUTE =====================

@api_router.get("/stats", response_model=StatsResponse)
async def get_stats(user_id: str = Depends(get_current_user)):
    dreams = await db.dreams.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    
    total_dreams = len(dreams)
    lucid_dreams = sum(1 for d in dreams if d.get("is_lucid", False))
    
    # Calculate streaks
    if dreams:
        dates = sorted(set(d["date"] for d in dreams), reverse=True)
        current_streak = 0
        longest_streak = 0
        temp_streak = 1
        
        today = datetime.now(timezone.utc).date()
        if dates:
            try:
                last_date = datetime.fromisoformat(dates[0]).date()
                if (today - last_date).days <= 1:
                    current_streak = 1
                    for i in range(1, len(dates)):
                        prev = datetime.fromisoformat(dates[i-1]).date()
                        curr = datetime.fromisoformat(dates[i]).date()
                        if (prev - curr).days == 1:
                            current_streak += 1
                        else:
                            break
            except:
                pass
        
        # Calculate longest streak
        for i in range(1, len(dates)):
            try:
                prev = datetime.fromisoformat(dates[i-1]).date()
                curr = datetime.fromisoformat(dates[i]).date()
                if (prev - curr).days == 1:
                    temp_streak += 1
                else:
                    longest_streak = max(longest_streak, temp_streak)
                    temp_streak = 1
            except:
                pass
        longest_streak = max(longest_streak, temp_streak, current_streak)
    else:
        current_streak = 0
        longest_streak = 0
    
    # Count themes and tags
    themes_count = {}
    tags_count = {}
    for d in dreams:
        theme = d.get("theme", "Other")
        themes_count[theme] = themes_count.get(theme, 0) + 1
        for tag in d.get("tags", []):
            tags_count[tag] = tags_count.get(tag, 0) + 1
    
    return StatsResponse(
        total_dreams=total_dreams,
        lucid_dreams=lucid_dreams,
        current_streak=current_streak,
        longest_streak=longest_streak,
        themes_count=themes_count,
        tags_count=tags_count
    )

# ===================== CALENDAR ROUTE =====================

@api_router.get("/calendar/{year}/{month}")
async def get_calendar(year: int, month: int, user_id: str = Depends(get_current_user)):
    start_date = f"{year}-{month:02d}-01"
    if month == 12:
        end_date = f"{year + 1}-01-01"
    else:
        end_date = f"{year}-{month + 1:02d}-01"
    
    dreams = await db.dreams.find({
        "user_id": user_id,
        "date": {"$gte": start_date, "$lt": end_date}
    }, {"_id": 0}).to_list(100)
    
    days_with_dreams = {}
    for d in dreams:
        day = d["date"]
        if day not in days_with_dreams:
            days_with_dreams[day] = []
        days_with_dreams[day].append({
            "id": d["id"],
            "title": d["title"],
            "theme": d["theme"],
            "is_lucid": d["is_lucid"]
        })
    
    return {"year": year, "month": month, "days": days_with_dreams}

# ===================== PROFILE ROUTES =====================

@api_router.put("/profile")
async def update_profile(profile_data: ProfileUpdate, user_id: str = Depends(get_current_user)):
    update_data = {k: v for k, v in profile_data.model_dump().items() if v is not None}
    if update_data:
        await db.users.update_one({"id": user_id}, {"$set": update_data})
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    return user

@api_router.get("/profile")
async def get_profile(user_id: str = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ===================== HEALTH CHECK =====================

@api_router.get("/")
async def root():
    return {"message": "Dream Vault API", "version": "1.0.0"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
