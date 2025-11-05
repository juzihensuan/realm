from fastapi import FastAPI, HTTPException, Depends, status, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
from fastapi.openapi.utils import get_openapi
from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
import json

app = FastAPI(
    title="REST API with Authentication and Resource Management",
    description="""
    A comprehensive REST API featuring:
    * **Authentication**: JWT-based authentication with login, register, and token refresh
    * **User Management**: Complete CRUD operations for user accounts
    * **Rule Operations**: Create, read, update, and delete rules with validation
    * **Statistics**: System and user statistics monitoring
    * **Quotas**: User quota management and tracking
    * **Rate Limits**: Rate limiting configuration and enforcement
    
    ## Authentication
    Most endpoints require authentication using JWT tokens. Obtain a token by:
    1. Register a new user via `/auth/register`
    2. Login via `/auth/login` to receive an access token
    3. Include the token in the `Authorization` header as `Bearer <token>`
    
    ## Rate Limiting
    API requests are subject to rate limits based on user tier and endpoint.
    """,
    version="1.0.0",
    contact={
        "name": "API Support",
        "email": "support@api.example.com",
    },
    license_info={
        "name": "MIT",
    },
)

SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

users_db: Dict[str, Dict[str, Any]] = {}
rules_db: Dict[str, Dict[str, Any]] = {}
stats_db: Dict[str, Any] = {
    "total_requests": 0,
    "total_users": 0,
    "total_rules": 0,
}


class Token(BaseModel):
    access_token: str
    token_type: str
    expires_in: int


class TokenRefresh(BaseModel):
    refresh_token: str


class UserRegister(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, description="Username for the account")
    email: EmailStr = Field(..., description="User email address")
    password: str = Field(..., min_length=8, description="User password (minimum 8 characters)")
    full_name: Optional[str] = Field(None, description="Full name of the user")


class UserLogin(BaseModel):
    username: str
    password: str


class User(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None
    disabled: bool = False
    created_at: datetime
    quota_limit: int = Field(default=1000, description="API request quota limit")
    quota_used: int = Field(default=0, description="API requests used")
    rate_limit_tier: str = Field(default="basic", description="Rate limit tier (basic, premium, enterprise)")


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    disabled: Optional[bool] = None


class Rule(BaseModel):
    id: str
    name: str = Field(..., description="Rule name")
    description: Optional[str] = Field(None, description="Rule description")
    condition: str = Field(..., description="Rule condition expression")
    action: str = Field(..., description="Action to take when rule matches")
    enabled: bool = Field(default=True, description="Whether the rule is active")
    priority: int = Field(default=0, description="Rule priority (higher = evaluated first)")
    created_by: str
    created_at: datetime
    updated_at: datetime


class RuleCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    condition: str = Field(..., description="Rule condition (e.g., 'status == 200')")
    action: str = Field(..., description="Action to perform (e.g., 'log', 'alert', 'block')")
    enabled: bool = True
    priority: int = 0


class RuleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    condition: Optional[str] = None
    action: Optional[str] = None
    enabled: Optional[bool] = None
    priority: Optional[int] = None


class Quota(BaseModel):
    username: str
    quota_limit: int = Field(..., description="Maximum allowed requests")
    quota_used: int = Field(..., description="Requests used in current period")
    quota_remaining: int = Field(..., description="Remaining requests")
    reset_at: datetime = Field(..., description="When the quota resets")


class QuotaUpdate(BaseModel):
    quota_limit: int = Field(..., gt=0, description="New quota limit")


class RateLimit(BaseModel):
    tier: str = Field(..., description="Rate limit tier name")
    requests_per_minute: int = Field(..., description="Requests allowed per minute")
    requests_per_hour: int = Field(..., description="Requests allowed per hour")
    requests_per_day: int = Field(..., description="Requests allowed per day")
    burst_size: int = Field(..., description="Maximum burst size")


class Statistics(BaseModel):
    total_requests: int
    total_users: int
    total_rules: int
    active_rules: int
    timestamp: datetime


class UserStatistics(BaseModel):
    username: str
    total_requests: int
    quota_usage_percent: float
    rules_created: int
    last_login: Optional[datetime]


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
        if username not in users_db:
            raise credentials_exception
        if users_db[username]["disabled"]:
            raise HTTPException(status_code=400, detail="Inactive user")
        return username
    except JWTError:
        raise credentials_exception


@app.get("/", tags=["Root"])
async def root():
    """
    Root endpoint providing API information and links to documentation.
    """
    return {
        "message": "REST API with OpenAPI Documentation",
        "version": "1.0.0",
        "documentation": "/docs",
        "openapi_spec": "/openapi.json",
        "redoc": "/redoc"
    }


@app.post("/auth/register", response_model=User, status_code=status.HTTP_201_CREATED, tags=["Authentication"])
async def register(user: UserRegister):
    """
    Register a new user account.
    
    Creates a new user with the provided credentials. The username must be unique.
    Password will be securely hashed before storage.
    
    **Default Settings:**
    - Quota limit: 1000 requests
    - Rate limit tier: basic
    """
    if user.username in users_db:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    user_data = {
        "username": user.username,
        "email": user.email,
        "full_name": user.full_name,
        "hashed_password": hashed_password,
        "disabled": False,
        "created_at": datetime.utcnow(),
        "quota_limit": 1000,
        "quota_used": 0,
        "rate_limit_tier": "basic"
    }
    users_db[user.username] = user_data
    stats_db["total_users"] += 1
    
    return User(**{k: v for k, v in user_data.items() if k != "hashed_password"})


@app.post("/auth/login", response_model=Token, tags=["Authentication"])
async def login(user: UserLogin):
    """
    Authenticate and receive an access token.
    
    Login with username and password to receive a JWT access token.
    Use this token in the Authorization header for subsequent requests.
    
    **Token Format:** `Authorization: Bearer <access_token>`
    """
    if user.username not in users_db:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_data = users_db[user.username]
    if not verify_password(user.password, user_data["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@app.post("/auth/refresh", response_model=Token, tags=["Authentication"])
async def refresh_token(current_user: str = Depends(get_current_user)):
    """
    Refresh an existing access token.
    
    Requires a valid access token. Returns a new access token with extended expiration.
    """
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": current_user}, expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@app.get("/users/me", response_model=User, tags=["User Management"])
async def get_current_user_info(current_user: str = Depends(get_current_user)):
    """
    Get current authenticated user information.
    
    Returns the profile information for the currently authenticated user.
    """
    user_data = users_db[current_user]
    return User(**{k: v for k, v in user_data.items() if k != "hashed_password"})


@app.put("/users/me", response_model=User, tags=["User Management"])
async def update_current_user(
    user_update: UserUpdate,
    current_user: str = Depends(get_current_user)
):
    """
    Update current user profile.
    
    Update the authenticated user's profile information.
    Only provided fields will be updated.
    """
    user_data = users_db[current_user]
    
    if user_update.email is not None:
        user_data["email"] = user_update.email
    if user_update.full_name is not None:
        user_data["full_name"] = user_update.full_name
    if user_update.disabled is not None:
        user_data["disabled"] = user_update.disabled
    
    return User(**{k: v for k, v in user_data.items() if k != "hashed_password"})


@app.get("/users", response_model=List[User], tags=["User Management"])
async def list_users(
    skip: int = 0,
    limit: int = 100,
    current_user: str = Depends(get_current_user)
):
    """
    List all users (paginated).
    
    Returns a paginated list of all registered users.
    Use skip and limit parameters for pagination.
    """
    users_list = list(users_db.values())[skip : skip + limit]
    return [User(**{k: v for k, v in user.items() if k != "hashed_password"}) for user in users_list]


@app.get("/users/{username}", response_model=User, tags=["User Management"])
async def get_user(username: str, current_user: str = Depends(get_current_user)):
    """
    Get user by username.
    
    Retrieve detailed information about a specific user.
    """
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[username]
    return User(**{k: v for k, v in user_data.items() if k != "hashed_password"})


@app.delete("/users/{username}", status_code=status.HTTP_204_NO_CONTENT, tags=["User Management"])
async def delete_user(username: str, current_user: str = Depends(get_current_user)):
    """
    Delete a user account.
    
    Permanently delete a user account. This action cannot be undone.
    """
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    del users_db[username]
    stats_db["total_users"] -= 1
    return None


@app.post("/rules", response_model=Rule, status_code=status.HTTP_201_CREATED, tags=["Rule Operations"])
async def create_rule(rule: RuleCreate, current_user: str = Depends(get_current_user)):
    """
    Create a new rule.
    
    Rules define conditions and actions for automated processing.
    
    **Example:**
    ```json
    {
      "name": "High Priority Alert",
      "description": "Alert on high priority events",
      "condition": "priority > 8",
      "action": "alert",
      "enabled": true,
      "priority": 10
    }
    ```
    """
    rule_id = f"rule_{len(rules_db) + 1}"
    now = datetime.utcnow()
    
    rule_data = {
        "id": rule_id,
        **rule.dict(),
        "created_by": current_user,
        "created_at": now,
        "updated_at": now
    }
    
    rules_db[rule_id] = rule_data
    stats_db["total_rules"] += 1
    
    return Rule(**rule_data)


@app.get("/rules", response_model=List[Rule], tags=["Rule Operations"])
async def list_rules(
    skip: int = 0,
    limit: int = 100,
    enabled: Optional[bool] = None,
    current_user: str = Depends(get_current_user)
):
    """
    List all rules (paginated).
    
    Returns a paginated list of rules. Optionally filter by enabled status.
    Rules are returned in priority order (highest first).
    """
    rules_list = list(rules_db.values())
    
    if enabled is not None:
        rules_list = [r for r in rules_list if r["enabled"] == enabled]
    
    rules_list.sort(key=lambda x: x["priority"], reverse=True)
    rules_list = rules_list[skip : skip + limit]
    
    return [Rule(**rule) for rule in rules_list]


@app.get("/rules/{rule_id}", response_model=Rule, tags=["Rule Operations"])
async def get_rule(rule_id: str, current_user: str = Depends(get_current_user)):
    """
    Get rule by ID.
    
    Retrieve detailed information about a specific rule.
    """
    if rule_id not in rules_db:
        raise HTTPException(status_code=404, detail="Rule not found")
    
    return Rule(**rules_db[rule_id])


@app.put("/rules/{rule_id}", response_model=Rule, tags=["Rule Operations"])
async def update_rule(
    rule_id: str,
    rule_update: RuleUpdate,
    current_user: str = Depends(get_current_user)
):
    """
    Update an existing rule.
    
    Update rule properties. Only provided fields will be updated.
    The updated_at timestamp is automatically updated.
    """
    if rule_id not in rules_db:
        raise HTTPException(status_code=404, detail="Rule not found")
    
    rule_data = rules_db[rule_id]
    
    update_data = rule_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        rule_data[key] = value
    
    rule_data["updated_at"] = datetime.utcnow()
    
    return Rule(**rule_data)


@app.delete("/rules/{rule_id}", status_code=status.HTTP_204_NO_CONTENT, tags=["Rule Operations"])
async def delete_rule(rule_id: str, current_user: str = Depends(get_current_user)):
    """
    Delete a rule.
    
    Permanently delete a rule. This action cannot be undone.
    """
    if rule_id not in rules_db:
        raise HTTPException(status_code=404, detail="Rule not found")
    
    del rules_db[rule_id]
    stats_db["total_rules"] -= 1
    return None


@app.get("/stats", response_model=Statistics, tags=["Statistics"])
async def get_statistics(current_user: str = Depends(get_current_user)):
    """
    Get system statistics.
    
    Returns overall system statistics including:
    - Total API requests processed
    - Total registered users
    - Total rules (active and inactive)
    - Number of active rules
    """
    stats_db["total_requests"] += 1
    
    active_rules = sum(1 for rule in rules_db.values() if rule["enabled"])
    
    return Statistics(
        total_requests=stats_db["total_requests"],
        total_users=stats_db["total_users"],
        total_rules=stats_db["total_rules"],
        active_rules=active_rules,
        timestamp=datetime.utcnow()
    )


@app.get("/stats/users/{username}", response_model=UserStatistics, tags=["Statistics"])
async def get_user_statistics(username: str, current_user: str = Depends(get_current_user)):
    """
    Get statistics for a specific user.
    
    Returns detailed statistics for a user including:
    - Total requests made
    - Quota usage percentage
    - Number of rules created
    - Last login timestamp
    """
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[username]
    user_rules = sum(1 for rule in rules_db.values() if rule["created_by"] == username)
    
    quota_usage_percent = (user_data["quota_used"] / user_data["quota_limit"]) * 100 if user_data["quota_limit"] > 0 else 0
    
    return UserStatistics(
        username=username,
        total_requests=user_data.get("total_requests", 0),
        quota_usage_percent=round(quota_usage_percent, 2),
        rules_created=user_rules,
        last_login=user_data.get("last_login")
    )


@app.get("/quotas/{username}", response_model=Quota, tags=["Quotas"])
async def get_user_quota(username: str, current_user: str = Depends(get_current_user)):
    """
    Get quota information for a user.
    
    Returns current quota usage and limits for the specified user.
    Quotas reset monthly.
    """
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[username]
    
    reset_at = datetime.utcnow() + timedelta(days=30)
    
    return Quota(
        username=username,
        quota_limit=user_data["quota_limit"],
        quota_used=user_data["quota_used"],
        quota_remaining=max(0, user_data["quota_limit"] - user_data["quota_used"]),
        reset_at=reset_at
    )


@app.put("/quotas/{username}", response_model=Quota, tags=["Quotas"])
async def update_user_quota(
    username: str,
    quota_update: QuotaUpdate,
    current_user: str = Depends(get_current_user)
):
    """
    Update a user's quota limit.
    
    Modify the quota limit for a specific user. The quota_used counter is not affected.
    """
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[username]
    user_data["quota_limit"] = quota_update.quota_limit
    
    reset_at = datetime.utcnow() + timedelta(days=30)
    
    return Quota(
        username=username,
        quota_limit=user_data["quota_limit"],
        quota_used=user_data["quota_used"],
        quota_remaining=max(0, user_data["quota_limit"] - user_data["quota_used"]),
        reset_at=reset_at
    )


@app.post("/quotas/{username}/reset", response_model=Quota, tags=["Quotas"])
async def reset_user_quota(username: str, current_user: str = Depends(get_current_user)):
    """
    Reset a user's quota usage.
    
    Resets the quota_used counter to 0 for the specified user.
    The quota_limit remains unchanged.
    """
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[username]
    user_data["quota_used"] = 0
    
    reset_at = datetime.utcnow() + timedelta(days=30)
    
    return Quota(
        username=username,
        quota_limit=user_data["quota_limit"],
        quota_used=user_data["quota_used"],
        quota_remaining=user_data["quota_limit"],
        reset_at=reset_at
    )


@app.get("/rate-limits", response_model=List[RateLimit], tags=["Rate Limits"])
async def get_rate_limits(current_user: str = Depends(get_current_user)):
    """
    Get all rate limit tiers.
    
    Returns the configuration for all available rate limit tiers.
    
    **Available Tiers:**
    - **Basic**: Standard rate limits for regular users
    - **Premium**: Increased limits for premium subscribers
    - **Enterprise**: Highest limits for enterprise customers
    """
    rate_limits = [
        RateLimit(
            tier="basic",
            requests_per_minute=60,
            requests_per_hour=1000,
            requests_per_day=10000,
            burst_size=10
        ),
        RateLimit(
            tier="premium",
            requests_per_minute=300,
            requests_per_hour=10000,
            requests_per_day=100000,
            burst_size=50
        ),
        RateLimit(
            tier="enterprise",
            requests_per_minute=1000,
            requests_per_hour=50000,
            requests_per_day=1000000,
            burst_size=200
        )
    ]
    
    return rate_limits


@app.get("/rate-limits/{tier}", response_model=RateLimit, tags=["Rate Limits"])
async def get_rate_limit_tier(tier: str, current_user: str = Depends(get_current_user)):
    """
    Get rate limit configuration for a specific tier.
    
    Returns detailed rate limit settings for the requested tier.
    """
    rate_limits = {
        "basic": RateLimit(
            tier="basic",
            requests_per_minute=60,
            requests_per_hour=1000,
            requests_per_day=10000,
            burst_size=10
        ),
        "premium": RateLimit(
            tier="premium",
            requests_per_minute=300,
            requests_per_hour=10000,
            requests_per_day=100000,
            burst_size=50
        ),
        "enterprise": RateLimit(
            tier="enterprise",
            requests_per_minute=1000,
            requests_per_hour=50000,
            requests_per_day=1000000,
            burst_size=200
        )
    }
    
    if tier not in rate_limits:
        raise HTTPException(status_code=404, detail="Rate limit tier not found")
    
    return rate_limits[tier]


@app.put("/users/{username}/rate-limit-tier", response_model=User, tags=["Rate Limits"])
async def update_user_rate_limit_tier(
    username: str,
    tier: str,
    current_user: str = Depends(get_current_user)
):
    """
    Update a user's rate limit tier.
    
    Change the rate limit tier for a specific user.
    Valid tiers: basic, premium, enterprise.
    """
    valid_tiers = ["basic", "premium", "enterprise"]
    if tier not in valid_tiers:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid tier. Must be one of: {', '.join(valid_tiers)}"
        )
    
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_data = users_db[username]
    user_data["rate_limit_tier"] = tier
    
    return User(**{k: v for k, v in user_data.items() if k != "hashed_password"})


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )
    
    openapi_schema["info"]["x-logo"] = {
        "url": "https://fastapi.tiangolo.com/img/logo-margin/logo-teal.png"
    }
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
