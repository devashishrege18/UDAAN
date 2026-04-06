"""
UDAAN — Production startup script.
Creates tables, optionally seeds, then runs uvicorn.
"""
import os
import subprocess
import sys

# Ensure we're in the backend directory
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# 1. Create tables by importing models
from app.database import engine, Base
from app.models import *  # noqa — registers all models with Base

print("📦 Creating database tables...")
Base.metadata.create_all(bind=engine)

# 2. Auto-seed if enabled
if os.getenv("AUTO_SEED", "false").lower() in ("true", "1", "yes"):
    print("🌱 Auto-seeding database...")
    subprocess.run([sys.executable, "seed.py"], check=True)

# 3. Start uvicorn
port = int(os.getenv("PORT", "8000"))
print(f"🚀 Starting UDAAN API on port {port}...")
os.execvp(
    sys.executable,
    [sys.executable, "-m", "uvicorn", "app.main:app",
     "--host", "0.0.0.0", "--port", str(port)],
)
