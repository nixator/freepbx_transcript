export type TranscriptionStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export interface Call {
    id: number;
    external_id?: string;
    caller_number: string;
    callee_number: string;
    start_time: string;
    duration?: number;
    status: TranscriptionStatus;
    transcription_json?: string;
    summary?: string;
    sentiment_score?: number;
    resolution_solved?: boolean;
    created_at: string;
}
