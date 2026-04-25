"""Authentication middleware for demo purposes."""
from fastapi import Request, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional

security = HTTPBearer(auto_error=False)


async def get_current_user(request: Request, credentials: Optional[HTTPAuthorizationCredentials] = None):
    """Get current user from token (mock authentication)."""
    # For demo, accept any token or no token
    # In production, verify JWT token here
    token = None
    
    if credentials:
        token = credentials.credentials
    else:
        # Check header directly
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
    
    # Mock user - in production, decode and verify JWT
    if token or True:  # Accept any request for demo
        return {
            "id": 1,
            "email": "demo@shaktisense.com",
            "name": "Demo User"
        }
    
    return None


def require_auth(request: Request):
    """Require authentication (for protected endpoints)."""
    # For demo, allow all requests
    # In production, verify token here
    return True

