from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from pydantic import BaseModel, Field, EmailStr, validator
from typing import List, Optional
from bson import ObjectId
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 10080  # 7 days

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return str(v)

# User Models
class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone: Optional[str] = None
    role: str  # "owner" or "hirer" or "both"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: str = Field(alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

# Listing Models
class ListingBase(BaseModel):
    title: str
    description: str
    price_per_day: float
    location: str
    rv_type: str  # Campervan, Caravan, Expander, etc.
    hire_types: List[str]  # Deliver, Drive, Tow, etc.
    max_people: int
    images: List[str] = []  # base64 encoded images
    amenities: Optional[str] = None

class ListingCreate(ListingBase):
    pass

class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price_per_day: Optional[float] = None
    location: Optional[str] = None
    rv_type: Optional[str] = None
    hire_types: Optional[List[str]] = None
    max_people: Optional[int] = None
    images: Optional[List[str]] = None
    amenities: Optional[str] = None
    status: Optional[str] = None

class Listing(ListingBase):
    id: str = Field(alias="_id")
    owner_id: str
    owner_name: str
    owner_email: str
    status: str = "active"  # active, inactive
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

# Booking Models
class BookingCreate(BaseModel):
    listing_id: str
    start_date: str  # ISO date string
    end_date: str  # ISO date string
    num_people: int

    @validator('start_date', 'end_date')
    def validate_date(cls, v):
        try:
            datetime.fromisoformat(v.replace('Z', '+00:00'))
            return v
        except:
            raise ValueError('Invalid date format')

class BookingUpdate(BaseModel):
    status: str  # pending, confirmed, cancelled

class Booking(BaseModel):
    id: str = Field(alias="_id")
    listing_id: str
    listing_title: str
    hirer_id: str
    hirer_name: str
    hirer_email: str
    owner_id: str
    owner_name: str
    start_date: str
    end_date: str
    num_people: int
    total_price: float
    status: str = "pending"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True

# Search Filter Model
class SearchFilters(BaseModel):
    location: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    num_people: Optional[int] = None
    rv_type: Optional[str] = None
    hire_types: Optional[List[str]] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None

# ==================== AUTH HELPERS ====================

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication")
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication")
    
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    
    user["_id"] = str(user["_id"])
    return User(**user)

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password and create user
    hashed_password = get_password_hash(user_data.password)
    user_dict = user_data.dict()
    del user_dict["password"]
    user_dict["password_hash"] = hashed_password
    user_dict["created_at"] = datetime.utcnow()
    
    result = await db.users.insert_one(user_dict)
    user_dict["_id"] = str(result.inserted_id)
    
    # Create token
    access_token = create_access_token(data={"sub": user_dict["_id"]})
    user_obj = User(**user_dict)
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.post("/auth/login", response_model=Token)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    
    user["_id"] = str(user["_id"])
    access_token = create_access_token(data={"sub": user["_id"]})
    user_obj = User(**user)
    
    return Token(access_token=access_token, token_type="bearer", user=user_obj)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== LISTING ENDPOINTS ====================

@api_router.post("/listings", response_model=Listing)
async def create_listing(listing_data: ListingCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["owner", "both"]:
        raise HTTPException(status_code=403, detail="Only owners can create listings")
    
    listing_dict = listing_data.dict()
    listing_dict["owner_id"] = current_user.id
    listing_dict["owner_name"] = current_user.name
    listing_dict["owner_email"] = current_user.email
    listing_dict["status"] = "active"
    listing_dict["created_at"] = datetime.utcnow()
    
    result = await db.listings.insert_one(listing_dict)
    listing_dict["_id"] = str(result.inserted_id)
    
    return Listing(**listing_dict)

@api_router.get("/listings", response_model=List[Listing])
async def get_all_listings(status: str = "active"):
    listings = await db.listings.find({"status": status}).to_list(1000)
    return [Listing(**{**listing, "_id": str(listing["_id"])}) for listing in listings]

@api_router.get("/listings/my-listings", response_model=List[Listing])
async def get_my_listings(current_user: User = Depends(get_current_user)):
    listings = await db.listings.find({"owner_id": current_user.id}).to_list(1000)
    return [Listing(**{**listing, "_id": str(listing["_id"])}) for listing in listings]

@api_router.get("/listings/{listing_id}", response_model=Listing)
async def get_listing(listing_id: str):
    if not ObjectId.is_valid(listing_id):
        raise HTTPException(status_code=400, detail="Invalid listing ID")
    
    listing = await db.listings.find_one({"_id": ObjectId(listing_id)})
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    listing["_id"] = str(listing["_id"])
    return Listing(**listing)

@api_router.put("/listings/{listing_id}", response_model=Listing)
async def update_listing(listing_id: str, update_data: ListingUpdate, current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(listing_id):
        raise HTTPException(status_code=400, detail="Invalid listing ID")
    
    listing = await db.listings.find_one({"_id": ObjectId(listing_id)})
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    if listing["owner_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this listing")
    
    update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
    if update_dict:
        await db.listings.update_one({"_id": ObjectId(listing_id)}, {"$set": update_dict})
    
    updated_listing = await db.listings.find_one({"_id": ObjectId(listing_id)})
    updated_listing["_id"] = str(updated_listing["_id"])
    return Listing(**updated_listing)

@api_router.delete("/listings/{listing_id}")
async def delete_listing(listing_id: str, current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(listing_id):
        raise HTTPException(status_code=400, detail="Invalid listing ID")
    
    listing = await db.listings.find_one({"_id": ObjectId(listing_id)})
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    if listing["owner_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this listing")
    
    await db.listings.delete_one({"_id": ObjectId(listing_id)})
    return {"message": "Listing deleted successfully"}

@api_router.post("/listings/search", response_model=List[Listing])
async def search_listings(filters: SearchFilters):
    query = {"status": "active"}
    
    if filters.location:
        query["location"] = {"$regex": filters.location, "$options": "i"}
    
    if filters.rv_type:
        query["rv_type"] = filters.rv_type
    
    if filters.hire_types:
        query["hire_types"] = {"$in": filters.hire_types}
    
    if filters.num_people:
        query["max_people"] = {"$gte": filters.num_people}
    
    if filters.min_price or filters.max_price:
        query["price_per_day"] = {}
        if filters.min_price:
            query["price_per_day"]["$gte"] = filters.min_price
        if filters.max_price:
            query["price_per_day"]["$lte"] = filters.max_price
    
    listings = await db.listings.find(query).to_list(1000)
    
    # Filter by date availability if dates provided
    if filters.start_date and filters.end_date:
        available_listings = []
        for listing in listings:
            listing_id = str(listing["_id"])
            # Check if listing has conflicting bookings
            conflicting = await db.bookings.find_one({
                "listing_id": listing_id,
                "status": {"$in": ["pending", "confirmed"]},
                "$or": [
                    {"start_date": {"$lte": filters.end_date}, "end_date": {"$gte": filters.start_date}}
                ]
            })
            if not conflicting:
                available_listings.append(listing)
        listings = available_listings
    
    return [Listing(**{**listing, "_id": str(listing["_id"])}) for listing in listings]

# ==================== BOOKING ENDPOINTS ====================

@api_router.post("/bookings", response_model=Booking)
async def create_booking(booking_data: BookingCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["hirer", "both"]:
        raise HTTPException(status_code=403, detail="Only hirers can create bookings")
    
    # Get listing
    if not ObjectId.is_valid(booking_data.listing_id):
        raise HTTPException(status_code=400, detail="Invalid listing ID")
    
    listing = await db.listings.find_one({"_id": ObjectId(booking_data.listing_id)})
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    # Check availability
    conflicting = await db.bookings.find_one({
        "listing_id": booking_data.listing_id,
        "status": {"$in": ["pending", "confirmed"]},
        "$or": [
            {"start_date": {"$lte": booking_data.end_date}, "end_date": {"$gte": booking_data.start_date}}
        ]
    })
    
    if conflicting:
        raise HTTPException(status_code=400, detail="Listing not available for selected dates")
    
    # Calculate total price
    start = datetime.fromisoformat(booking_data.start_date.replace('Z', '+00:00'))
    end = datetime.fromisoformat(booking_data.end_date.replace('Z', '+00:00'))
    days = (end - start).days + 1
    total_price = days * listing["price_per_day"]
    
    booking_dict = booking_data.dict()
    booking_dict["listing_title"] = listing["title"]
    booking_dict["hirer_id"] = current_user.id
    booking_dict["hirer_name"] = current_user.name
    booking_dict["hirer_email"] = current_user.email
    booking_dict["owner_id"] = listing["owner_id"]
    booking_dict["owner_name"] = listing["owner_name"]
    booking_dict["total_price"] = total_price
    booking_dict["status"] = "pending"
    booking_dict["created_at"] = datetime.utcnow()
    
    result = await db.bookings.insert_one(booking_dict)
    booking_dict["_id"] = str(result.inserted_id)
    
    return Booking(**booking_dict)

@api_router.get("/bookings/my-bookings", response_model=List[Booking])
async def get_my_bookings(current_user: User = Depends(get_current_user)):
    bookings = await db.bookings.find({"hirer_id": current_user.id}).sort("created_at", -1).to_list(1000)
    return [Booking(**{**booking, "_id": str(booking["_id"])}) for booking in bookings]

@api_router.get("/bookings/my-rentals", response_model=List[Booking])
async def get_my_rentals(current_user: User = Depends(get_current_user)):
    """Get bookings for listings owned by current user"""
    bookings = await db.bookings.find({"owner_id": current_user.id}).sort("created_at", -1).to_list(1000)
    return [Booking(**{**booking, "_id": str(booking["_id"])}) for booking in bookings]

@api_router.get("/bookings/{booking_id}", response_model=Booking)
async def get_booking(booking_id: str, current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(booking_id):
        raise HTTPException(status_code=400, detail="Invalid booking ID")
    
    booking = await db.bookings.find_one({"_id": ObjectId(booking_id)})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Check authorization
    if booking["hirer_id"] != current_user.id and booking["owner_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to view this booking")
    
    booking["_id"] = str(booking["_id"])
    return Booking(**booking)

@api_router.put("/bookings/{booking_id}", response_model=Booking)
async def update_booking_status(booking_id: str, update_data: BookingUpdate, current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(booking_id):
        raise HTTPException(status_code=400, detail="Invalid booking ID")
    
    booking = await db.bookings.find_one({"_id": ObjectId(booking_id)})
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    # Check authorization - owner can confirm, both can cancel
    if booking["owner_id"] != current_user.id and booking["hirer_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this booking")
    
    if update_data.status == "confirmed" and booking["owner_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can confirm bookings")
    
    await db.bookings.update_one({"_id": ObjectId(booking_id)}, {"$set": {"status": update_data.status}})
    
    updated_booking = await db.bookings.find_one({"_id": ObjectId(booking_id)})
    updated_booking["_id"] = str(updated_booking["_id"])
    return Booking(**updated_booking)

# ==================== HEALTH CHECK ====================

@api_router.get("/")
async def root():
    return {"message": "Caravan Rental API", "status": "active"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
