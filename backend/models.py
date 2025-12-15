from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float, Enum
from sqlalchemy.sql import func
from .database import Base
import enum

class TranscriptionStatus(str, enum.Enum):
    PENDING = "PENDING"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

class Call(Base):
    __tablename__ = "calls"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String, unique=True, index=True, nullable=True) # FreePBX UniqueID
    caller_number = Column(String, index=True)
    callee_number = Column(String, index=True)
    start_time = Column(DateTime(timezone=True), server_default=func.now())
    duration = Column(Integer, nullable=True)
    
    audio_path = Column(String, nullable=True)
    
    status = Column(String, default=TranscriptionStatus.PENDING)
    
    # AI Analysis Results
    transcription_json = Column(Text, nullable=True) # Full conversation with timestamps/speakers
    summary = Column(Text, nullable=True)
    sentiment_score = Column(Integer, nullable=True) # 1-10
    resolution_solved = Column(Boolean, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
