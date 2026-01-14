from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2AuthorizationCodeBearer
from sqlalchemy.orm import Session
from authlib.integrations.starlette_client import OAuth
from starlette.requests import Request
from datetime import datetime
from app.database import get_db
from app.models.user import User
from app.schemas.auth import Token, UserResponse
from app.utils.auth import create_access_token, get_current_user
from app.config import settings
from datetime import timedelta

router = APIRouter(prefix="/api/admin/auth", tags=["auth"])

oauth = OAuth()

# Register OAuth providers
if settings.google_client_id and settings.google_client_secret:
    oauth.register(
        name='google',
        client_id=settings.google_client_id,
        client_secret=settings.google_client_secret,
        server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
        client_kwargs={'scope': 'openid email profile'}
    )

if settings.microsoft_client_id and settings.microsoft_client_secret:
    oauth.register(
        name='microsoft',
        client_id=settings.microsoft_client_id,
        client_secret=settings.microsoft_client_secret,
        server_metadata_url='https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration',
        client_kwargs={'scope': 'openid email profile'}
    )


@router.get("/login/{provider}")
async def login(provider: str, request: Request):
    """Initiate OAuth login"""
    if provider not in ['google', 'microsoft']:
        raise HTTPException(status_code=400, detail="Invalid provider")
    
    if provider == 'google' and not (settings.google_client_id and settings.google_client_secret):
        raise HTTPException(status_code=500, detail="Google OAuth not configured")
    
    if provider == 'microsoft' and not (settings.microsoft_client_id and settings.microsoft_client_secret):
        raise HTTPException(status_code=500, detail="Microsoft OAuth not configured")
    
    redirect_uri = settings.oauth_redirect_uri
    return await oauth.providers[provider].authorize_redirect(request, redirect_uri)


@router.get("/callback")
async def auth_callback(
    request: Request,
    db: Session = Depends(get_db)
):
    """OAuth callback handler"""
    # Determine provider from request
    provider = request.query_params.get('provider', 'google')
    
    if provider not in ['google', 'microsoft']:
        raise HTTPException(status_code=400, detail="Invalid provider")
    
    try:
        token = await oauth.providers[provider].authorize_access_token(request)
        user_info = token.get('userinfo')
        
        if not user_info:
            # Fetch user info
            async with oauth.providers[provider].client() as client:
                user_info = await client.get_user_info(token)
        
        email = user_info.get('email')
        name = user_info.get('name')
        provider_id = user_info.get('sub') or user_info.get('id')
        
        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by OAuth provider")
        
        # Get or create user
        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(
                email=email,
                name=name,
                provider=provider,
                provider_id=provider_id,
                is_admin=1  # First user is admin
            )
            db.add(user)
        else:
            user.last_login = datetime.now()
            user.name = name or user.name
        
        db.commit()
        db.refresh(user)
        
        # Create JWT token
        access_token = create_access_token(data={"sub": user.email})
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": UserResponse.from_orm(user)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Authentication failed: {str(e)}")


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """Get current authenticated user info"""
    return current_user

