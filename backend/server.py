from fastapi import FastAPI, HTTPException, APIRouter, Depends, status, BackgroundTasks, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
from jose import JWTError, jwt
import hashlib
import asyncio

# Setup
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# YouTube API setup
YOUTUBE_API_KEY = os.environ['YOUTUBE_API_KEY']
YOUTUBE_API_SERVICE_NAME = "youtube"
YOUTUBE_API_VERSION = "v3"

# Security
SECRET_KEY = "redwave_secret_key_for_jwt"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
security = HTTPBearer()

# Rate limiting
limiter = Limiter(key_func=get_remote_address)

# Create the main app
app = FastAPI(title="RedWave Music API", description="Spotify-like music streaming API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "RedWave API is running"}

# YouTube service
def get_youtube_service():
    return build(
        YOUTUBE_API_SERVICE_NAME,
        YOUTUBE_API_VERSION,
        developerKey=YOUTUBE_API_KEY,
        cache_discovery=False
    )

# Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    username: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    username: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class MusicTrack(BaseModel):
    id: str
    title: str
    artist: str
    duration: str
    thumbnail: str
    video_id: str
    channel_title: str

class Playlist(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    user_id: str
    tracks: List[str] = []
    is_public: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PlaylistCreate(BaseModel):
    name: str
    description: str = ""
    is_public: bool = True

class SearchResponse(BaseModel):
    tracks: List[MusicTrack]
    total_results: int

# Auth Functions
def verify_password(plain_password, hashed_password):
    # Use SHA-256 for password verification
    password_hash = hashlib.sha256((plain_password + SECRET_KEY).encode()).hexdigest()
    return password_hash == hashed_password

def get_password_hash(password):
    # Use SHA-256 for password hashing
    return hashlib.sha256((password + SECRET_KEY).encode()).hexdigest()

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc).replace(microsecond=0) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise credentials_exception
    return User(**user)

# Helper functions
def format_duration(duration_str):
    """Convert YouTube duration to readable format"""
    # YouTube format: PT4M13S -> 4:13, PT1H56M -> 1:56:00
    if not duration_str or not duration_str.startswith('PT'):
        return "0:00"
    
    duration_str = duration_str[2:]  # Remove PT
    hours = 0
    minutes = 0
    seconds = 0
    
    # Parse hours
    if 'H' in duration_str:
        parts = duration_str.split('H')
        hours = int(parts[0]) if parts[0] else 0
        duration_str = parts[1] if len(parts) > 1 else ""
    
    # Parse minutes
    if 'M' in duration_str:
        parts = duration_str.split('M')
        minutes = int(parts[0]) if parts[0] else 0
        duration_str = parts[1] if len(parts) > 1 else ""
    
    # Parse seconds
    if 'S' in duration_str:
        seconds = int(duration_str.replace('S', '')) if duration_str.replace('S', '') else 0
    
    # Format output
    if hours > 0:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    else:
        return f"{minutes}:{seconds:02d}"

async def store_user_activity(user_id: str, activity_type: str, data: dict):
    """Store user activity for recommendations"""
    activity = {
        "user_id": user_id,
        "activity_type": activity_type,
        "data": data,
        "timestamp": datetime.now(timezone.utc)
    }
    await db.user_activity.insert_one(activity)

# Auth Routes
@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user - separate user data for storage from user model for response
    user_storage_dict = user_data.dict()
    user_storage_dict['password'] = get_password_hash(user_data.password)
    user_storage_dict['id'] = str(uuid.uuid4())
    user_storage_dict['created_at'] = datetime.now(timezone.utc)
    
    # Store user with password
    await db.users.insert_one(user_storage_dict)
    
    # Return user without password
    user_response_dict = {k: v for k, v in user_storage_dict.items() if k != 'password'}
    return User(**user_response_dict)

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user['password']):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    access_token = create_access_token(data={"sub": user['id']})
    return {"access_token": access_token, "token_type": "bearer"}

@api_router.get("/auth/me", response_model=User)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return current_user

# Music Routes
@api_router.get("/music/search", response_model=SearchResponse)
@limiter.limit("30/minute")
async def search_music(
    request: Request,
    q: str,
    max_results: int = 20,
    current_user: User = Depends(get_current_user)
):
    """Search for music tracks using YouTube API"""
    youtube = get_youtube_service()
    
    try:
        request = youtube.search().list(
            part="snippet",
            q=f"{q} music",
            type="video",
            maxResults=max_results,
            order="relevance",
            videoCategoryId="10"  # Music category
        )
        response = request.execute()
        
        video_ids = [item['id']['videoId'] for item in response.get('items', [])]
        
        # Get video details for duration
        details_request = youtube.videos().list(
            part="contentDetails,snippet,statistics",
            id=",".join(video_ids)
        )
        details_response = details_request.execute()
        
        tracks = []
        for item in details_response.get('items', []):
            track = MusicTrack(
                id=item['id'],
                title=item['snippet']['title'],
                artist=item['snippet']['channelTitle'],
                duration=format_duration(item['contentDetails'].get('duration', '')),
                thumbnail=item['snippet']['thumbnails'].get('high', {}).get('url', ''),
                video_id=item['id'],
                channel_title=item['snippet']['channelTitle']
            )
            tracks.append(track)
        
        # Store search activity
        await store_user_activity(current_user.id, "search", {"query": q, "results": len(tracks)})
        
        return SearchResponse(tracks=tracks, total_results=len(tracks))
        
    except HttpError as e:
        raise HTTPException(status_code=400, detail=f"YouTube API error: {str(e)}")

@api_router.get("/music/trending", response_model=SearchResponse)
@limiter.limit("10/minute")
async def get_trending_music(request: Request, max_results: int = 20):
    """Get trending music tracks"""
    youtube = get_youtube_service()
    
    try:
        request = youtube.videos().list(
            part="snippet,contentDetails,statistics",
            chart="mostPopular",
            regionCode="US",
            videoCategoryId="10",  # Music category
            maxResults=max_results
        )
        response = request.execute()
        
        tracks = []
        for item in response.get('items', []):
            track = MusicTrack(
                id=item['id'],
                title=item['snippet']['title'],
                artist=item['snippet']['channelTitle'],
                duration=format_duration(item['contentDetails'].get('duration', '')),
                thumbnail=item['snippet']['thumbnails'].get('high', {}).get('url', ''),
                video_id=item['id'],
                channel_title=item['snippet']['channelTitle']
            )
            tracks.append(track)
        
        return SearchResponse(tracks=tracks, total_results=len(tracks))
        
    except HttpError as e:
        raise HTTPException(status_code=400, detail=f"YouTube API error: {str(e)}")

@api_router.get("/music/track/{video_id}")
async def get_track_details(
    video_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get detailed track information"""
    youtube = get_youtube_service()
    
    try:
        request = youtube.videos().list(
            part="snippet,contentDetails,statistics",
            id=video_id
        )
        response = request.execute()
        
        if not response.get('items'):
            raise HTTPException(status_code=404, detail="Track not found")
        
        item = response['items'][0]
        
        # Store play activity
        await store_user_activity(current_user.id, "play", {"video_id": video_id, "title": item['snippet']['title']})
        
        track = MusicTrack(
            id=item['id'],
            title=item['snippet']['title'],
            artist=item['snippet']['channelTitle'],
            duration=format_duration(item['contentDetails'].get('duration', '')),
            thumbnail=item['snippet']['thumbnails'].get('maxres', item['snippet']['thumbnails'].get('high', {})).get('url', ''),
            video_id=item['id'],
            channel_title=item['snippet']['channelTitle']
        )
        
        return track
        
    except HttpError as e:
        raise HTTPException(status_code=400, detail=f"YouTube API error: {str(e)}")

# Playlist Routes
@api_router.post("/playlists", response_model=Playlist)
async def create_playlist(
    playlist_data: PlaylistCreate,
    current_user: User = Depends(get_current_user)
):
    """Create a new playlist"""
    playlist = Playlist(**playlist_data.dict(), user_id=current_user.id)
    await db.playlists.insert_one(playlist.dict())
    return playlist

@api_router.get("/playlists", response_model=List[Playlist])
async def get_user_playlists(current_user: User = Depends(get_current_user)):
    """Get user's playlists"""
    playlists_cursor = db.playlists.find({"user_id": current_user.id})
    playlists = await playlists_cursor.to_list(length=None)
    return [Playlist(**playlist) for playlist in playlists]

@api_router.get("/playlists/{playlist_id}", response_model=Playlist)
async def get_playlist(
    playlist_id: str,
    current_user: User = Depends(get_current_user)
):
    """Get a specific playlist"""
    playlist = await db.playlists.find_one({"id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    # Check if user owns playlist or it's public
    if playlist['user_id'] != current_user.id and not playlist.get('is_public', True):
        raise HTTPException(status_code=403, detail="Access denied")
    
    return Playlist(**playlist)

@api_router.post("/playlists/{playlist_id}/tracks")
async def add_track_to_playlist(
    playlist_id: str,
    video_id: str,
    current_user: User = Depends(get_current_user)
):
    """Add a track to playlist"""
    playlist = await db.playlists.find_one({"id": playlist_id, "user_id": current_user.id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    # Add track if not already in playlist
    if video_id not in playlist.get('tracks', []):
        await db.playlists.update_one(
            {"id": playlist_id},
            {"$push": {"tracks": video_id}}
        )
    
    return {"message": "Track added to playlist"}

@api_router.delete("/playlists/{playlist_id}/tracks/{video_id}")
async def remove_track_from_playlist(
    playlist_id: str,
    video_id: str,
    current_user: User = Depends(get_current_user)
):
    """Remove a track from playlist"""
    playlist = await db.playlists.find_one({"id": playlist_id, "user_id": current_user.id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    await db.playlists.update_one(
        {"id": playlist_id},
        {"$pull": {"tracks": video_id}}
    )
    
    return {"message": "Track removed from playlist"}

# Library Routes
@api_router.post("/library/liked/{video_id}")
async def like_track(
    video_id: str,
    current_user: User = Depends(get_current_user)
):
    """Like a track"""
    await db.liked_tracks.replace_one(
        {"user_id": current_user.id, "video_id": video_id},
        {
            "user_id": current_user.id,
            "video_id": video_id,
            "liked_at": datetime.now(timezone.utc)
        },
        upsert=True
    )
    
    await store_user_activity(current_user.id, "like", {"video_id": video_id})
    return {"message": "Track liked"}

@api_router.delete("/library/liked/{video_id}")
async def unlike_track(
    video_id: str,
    current_user: User = Depends(get_current_user)
):
    """Unlike a track"""
    await db.liked_tracks.delete_one({"user_id": current_user.id, "video_id": video_id})
    return {"message": "Track unliked"}

@api_router.get("/library/liked")
async def get_liked_tracks(current_user: User = Depends(get_current_user)):
    """Get user's liked tracks"""
    liked_cursor = db.liked_tracks.find({"user_id": current_user.id}).sort("liked_at", -1)
    liked_tracks = await liked_cursor.to_list(length=None)
    video_ids = [track['video_id'] for track in liked_tracks]
    
    if not video_ids:
        return {"tracks": [], "total": 0}
    
    # Get track details from YouTube
    youtube = get_youtube_service()
    try:
        request = youtube.videos().list(
            part="snippet,contentDetails",
            id=",".join(video_ids[:50])  # Limit to 50
        )
        response = request.execute()
        
        tracks = []
        for item in response.get('items', []):
            track = MusicTrack(
                id=item['id'],
                title=item['snippet']['title'],
                artist=item['snippet']['channelTitle'],
                duration=format_duration(item['contentDetails'].get('duration', '')),
                thumbnail=item['snippet']['thumbnails'].get('high', {}).get('url', ''),
                video_id=item['id'],
                channel_title=item['snippet']['channelTitle']
            )
            tracks.append(track)
        
        return {"tracks": tracks, "total": len(tracks)}
        
    except HttpError as e:
        raise HTTPException(status_code=400, detail=f"YouTube API error: {str(e)}")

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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)