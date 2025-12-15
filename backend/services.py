import os
import json
from openai import OpenAI
# from pydub import AudioSegment

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def process_call_audio(call_id: int, file_path: str, db):
    """
    Orchestrator funkce pro zpracování hovoru:
    1. Transcribe (Whisper)
    2. Analyze (GPT-4)
    3. Update DB
    """
    from .models import Call, TranscriptionStatus
    print(f"Processing call {call_id} from {file_path}...")
    
    call = db.query(Call).filter(Call.id == call_id).first()
    if not call:
        return

    try:
        call.status = TranscriptionStatus.PROCESSING
        db.commit()

        # 1. TRANSCRIPTION
        # Real code:
        # with open(file_path, "rb") as audio_file:
        #     transcript_response = client.audio.transcriptions.create(
        #         model="whisper-1", 
        #         file=audio_file,
        #         response_format="verbose_json",
        #         language="cs" 
        #     )
        # full_text = transcript_response.text
        # segments = transcript_response.segments # contains timestamps
        
        # MOCK DATA INSTEAD:
        full_text = "Dobrý den, tady Novák. Chtěl bych nahlásit poruchu..."
        call.transcription_json = json.dumps([
            {"role": "caller", "text": "Dobrý den, tady Novák...", "time": "00:00:01"},
            {"role": "agent", "text": "Dobrý den, co se děje?", "time": "00:00:05"}
        ])

        # 2. ANALYSIS
        # system_prompt = "Jsi analytik call centra. Ohodnoť sentiment (1-10), shrň hovor a zjisti zda byl vyřešen."
        # completion = client.chat.completions.create(
        #   model="gpt-4-turbo",
        #   messages=[
        #     {"role": "system", "content": system_prompt},
        #     {"role": "user", "content": full_text}
        #   ]
        # )
        # analysis_result = completion.choices[0].message.content
        # parse analysis_result to extract score, summary, solved...

        call.summary = "Klient nahlásil poruchu. (Mock Analysis)"
        call.sentiment_score = 3
        call.resolution_solved = False
        
        call.status = TranscriptionStatus.COMPLETED
        db.commit()
        print(f"Call {call_id} processing complete.")

    except Exception as e:
        print(f"Error processing call {call_id}: {e}")
        call.status = TranscriptionStatus.FAILED
        db.commit()

