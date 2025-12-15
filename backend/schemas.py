from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CallBase(BaseModel):
    external_id: Optional[str] = None
    caller_number: str
    callee_number: str
    duration: Optional[int] = None

class CallCreate(CallBase):
    pass

class CallUpdate(CallBase):
    status: Optional[str] = None
    transcription_json: Optional[str] = None
    summary: Optional[str] = None
    sentiment_score: Optional[int] = None
    resolution_solved: Optional[bool] = None

class CallResponse(CallBase):
    id: int
    start_time: datetime
    status: str
    summary: Optional[str] = None
    sentiment_score: Optional[int] = None
    resolution_solved: Optional[bool] = None
    created_at: datetime

    class Config:
        from_attributes = True
