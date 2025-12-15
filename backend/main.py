from fastapi import FastAPI, UploadFile, File, BackgroundTasks, HTTPException, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import shutil
import os
import uuid

from .database import get_db, engine, Base
from . import models, schemas, services

# Vytvořit tabulky (v produkci použít Alembic migrace)
modulus = models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="CallInsight API", description="Backend pro analýzu hovorů z FreePBX")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.get("/", tags=["system"])
def read_root():
    return {"status": "running", "service": "CallInsight API"}

@app.post("/api/calls/upload", tags=["ingestion"])
async def upload_call(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    caller: str = Form(...),
    callee: str = Form(...),
    uniqueid: str = Form(None),
    db: Session = Depends(get_db)
):
    """
    Endpoint volaný z FreePBX po skončení hovoru.
    Příjme metadata a soubor, uloží záznam a spustí asynchronní analýzu.
    """
    # 1. Uložit soubor
    file_id = str(uuid.uuid4())
    file_ext = file.filename.split(".")[-1]
    file_path = f"{UPLOAD_DIR}/{file_id}.{file_ext}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # 2. Vytvořit DB záznam
    db_call = models.Call(
        external_id=uniqueid,
        caller_number=caller,
        callee_number=callee,
        audio_path=file_path,
        status=models.TranscriptionStatus.PENDING
    )
    db.add(db_call)
    db.commit()
    db.refresh(db_call)
    
    # 3. Spustit analýzu na pozadí
    background_tasks.add_task(services.process_call_audio, db_call.id, file_path, next(get_db()))
    
    return {"status": "received", "call_id": db_call.id}

@app.get("/api/calls", response_model=List[schemas.CallResponse], tags=["dashboard"])
def list_calls(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    calls = db.query(models.Call).order_by(models.Call.created_at.desc()).offset(skip).limit(limit).all()
    return calls

@app.get("/api/calls/{call_id}", response_model=schemas.CallResponse, tags=["dashboard"])
def get_call(call_id: int, db: Session = Depends(get_db)):
    call = db.query(models.Call).filter(models.Call.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Call not found")
    return call
