"use client";

import React, { useEffect, useState, useRef } from "react";
import { Call } from "../../../types";
import { ArrowLeft, Play, Pause, Download, User, Headphone, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

// Mock typ pro polozku prepisu
interface TranscriptItem {
    role: "agent" | "caller";
    text: string;
    time: string; // "00:00:01"
    timestamp?: number; // seconds
}

export default function CallDetail() {
    const params = useParams();
    const id = params?.id; // React/Next 13+ way to get params

    const [call, setCall] = useState<Call | null>(null);
    const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        // Fetch call details
        // Mock pro demo
        const fetchCall = async () => {
            // Real fetch: const res = await fetch(`http://localhost:8000/api/calls/${id}`);
            // Mock:
            setCall({
                id: Number(id),
                external_id: "1702672000.123",
                caller_number: "777123456",
                callee_number: "800123456",
                start_time: new Date().toISOString(),
                status: "COMPLETED",
                summary: "Klient řešil problém s fakturací. Požadoval vysvětlení položky 'Data Roaming'. Operátor vysvětlil, že šlo o cestu do Švýcarska. Klient to uznal a poděkoval.",
                sentiment_score: 8,
                resolution_solved: true,
                created_at: new Date().toISOString()
            });

            setTranscript([
                { role: "agent", text: "Dobrý den, zákaznická linka, hovoříte s Janem. Jak vám mohu pomoci?", time: "00:00:02", timestamp: 2 },
                { role: "caller", text: "Dobrý den, tady Novák. Koukám na fakturu a nerozumím jedné položce.", time: "00:00:06", timestamp: 6 },
                { role: "agent", text: "Určitě se na to podíváme, pane Nováku. O jakou položku se jedná?", time: "00:00:09", timestamp: 9 },
                { role: "caller", text: "Je tam nějaký data roaming za 500 korun, ale já byl jen v Evropě.", time: "00:00:14", timestamp: 14 },
                { role: "agent", text: "Rozumím. Vidím tady pobyt ve Švýcarsku minulý týden. Švýcarsko bohužel není v EU roamingu.", time: "00:00:20", timestamp: 20 },
                { role: "caller", text: "Aha! Tak to jsem nevěděl. Moje chyba. Děkuji za vysvětlení.", time: "00:00:26", timestamp: 26 },
                { role: "agent", text: "Není zač. Mohu pro vás ještě něco udělat?", time: "00:00:30", timestamp: 30 },
            ]);
        };

        if (id) fetchCall();
    }, [id]);

    const togglePlay = () => {
        if (audioRef.current) {
            if (isPlaying) audioRef.current.pause();
            else audioRef.current.play();
            setIsPlaying(!isPlaying);
        }
    };

    const seekTo = (seconds: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime = seconds;
            audioRef.current.play();
            setIsPlaying(true);
        }
    };

    if (!call) return <div className="p-8 text-center">Načítám detail hovoru...</div>;

    return (
        <main className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-6xl mx-auto grid grid-cols-12 gap-6 h-[calc(100vh-3rem)]">

                {/* Left Column: Sidebar Details */}
                <div className="col-span-4 flex flex-col gap-6">
                    <Link href="/" className="inline-flex items-center text-sm text-slate-500 hover:text-blue-600 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Zpět na přehled
                    </Link>

                    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-800 mb-4">Analýza hovoru</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-slate-400 uppercase font-semibold">Sentiment</label>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className={`text-2xl font-bold ${(call.sentiment_score || 0) >= 7 ? "text-green-600" : "text-red-500"
                                        }`}>
                                        {call.sentiment_score}/10
                                    </span>
                                    <span className="text-sm text-slate-500 font-normal">
                                        {(call.sentiment_score || 0) >= 7 ? "Spokojený klient" : "Nespokojený"}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-slate-400 uppercase font-semibold">Stav řešení</label>
                                <div className={`mt-1 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${call.resolution_solved ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                    }`}>
                                    {call.resolution_solved ? <CheckCircle className="w-4 h-4 mr-2" /> : <XCircle className="w-4 h-4 mr-2" />}
                                    {call.resolution_solved ? "Vyřešeno" : "Nevyřešeno"}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-slate-400 uppercase font-semibold">Shrnutí</label>
                                <p className="mt-1 text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                                    {call.summary}
                                </p>
                            </div>

                            <div className="border-t border-slate-100 pt-4 mt-2">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-500">Volající:</span>
                                    <span className="font-mono text-slate-800">{call.caller_number}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Operátor:</span>
                                    <span className="font-mono text-slate-800">{call.callee_number}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Transcript */}
                <div className="col-span-8 flex flex-col h-full">
                    <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col flex-1 overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white z-10">
                            <h3 className="font-semibold text-slate-800">Přepis hovoru</h3>
                            <button className="text-slate-400 hover:text-blue-600">
                                <Download className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                            {transcript.map((item, idx) => (
                                <div key={idx}
                                    onClick={() => item.timestamp && seekTo(item.timestamp)}
                                    className={`flex ${item.role === 'agent' ? 'justify-end' : 'justify-start'} cursor-pointer group`}>
                                    <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm border transaction-all duration-200 ${item.role === 'agent'
                                            ? 'bg-blue-600 text-white border-blue-600 rounded-br-none'
                                            : 'bg-white text-slate-700 border-slate-200 rounded-bl-none hover:border-blue-300'
                                        }`}>
                                        <div className={`text-xs mb-1 opacity-70 flex items-center gap-2 ${item.role === 'agent' ? 'text-blue-100 justify-end' : 'text-slate-400'
                                            }`}>
                                            {item.role === 'agent' ? 'Operátor' : 'Klient'} • {item.time}
                                        </div>
                                        <p className="leading-relaxed">{item.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Player Bar */}
                        <div className="p-4 bg-white border-t border-slate-100 sticky bottom-0">
                            <div className="flex items-center gap-4">
                                <button onClick={togglePlay} className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-lg shadow-blue-200 transition-all active:scale-95">
                                    {isPlaying ? <Pause className="fill-current w-5 h-5" /> : <Play className="fill-current w-5 h-5 ml-1" />}
                                </button>
                                <div className="flex-1">
                                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 w-1/3 rounded-full"></div>
                                    </div>
                                    <div className="flex justify-between text-xs text-slate-400 mt-1">
                                        <span>00:10</span>
                                        <span>00:30</span>
                                    </div>
                                </div>
                            </div>
                            <audio ref={audioRef} src="/mock_audio.mp3" onEnded={() => setIsPlaying(false)} />
                        </div>

                    </div>
                </div>

            </div>
        </main>
    );
}
