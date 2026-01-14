from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.api import dashboard, auth, revenue, posts, employees, payments, system, config

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Dashboard API",
    description="Backend API for Corpay Dashboard",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(dashboard.router)
app.include_router(auth.router)
app.include_router(revenue.router)
app.include_router(posts.router)
app.include_router(employees.router)
app.include_router(payments.router)
app.include_router(system.router)
app.include_router(config.router)


@app.get("/")
async def root():
    return {"message": "Dashboard API", "docs": "/docs"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}

