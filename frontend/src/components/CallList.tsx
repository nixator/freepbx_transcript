"use client";

import React from "react";
import { Call } from "../types";
import { Phone, ArrowRight, User, CheckCircle, XCircle, Clock } from "lucide-react";
import Link from "next/link";

interface CallListProps {
    calls: Call[];
}

const CallList: React.FC<CallListProps> = ({ calls }) => {
    return (
        <div className="w-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <div className="col-span-3">Čas & ID</div>
                <div className="col-span-3">Strany</div>
                <div className="col-span-4">Analýza</div>
                <div className="col-span-2 text-right">Akce</div>
            </div>

            <div className="divide-y divide-slate-100">
                {calls.length === 0 ? (
                    <div className="p-8 text-center text-slate-400">Žádné hovory k zobrazení</div>
                ) : (
                    calls.map((call) => (
                        <div key={call.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors">
                            <div className="col-span-3">
                                <div className="font-medium text-slate-800">
                                    {new Date(call.start_time).toLocaleString('cs-CZ')}
                                </div>
                                <div className="text-xs text-slate-400 font-mono mt-1">
                                    #{call.external_id || call.id}
                                </div>
                            </div>

                            <div className="col-span-3">
                                <div className="flex items-center gap-2 text-sm text-slate-700">
                                    <User className="w-3 h-3 text-blue-500" />
                                    <span className="font-medium">{call.caller_number}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                                    <ArrowRight className="w-3 h-3" />
                                    <span>{call.callee_number}</span>
                                </div>
                            </div>

                            <div className="col-span-4">
                                {call.status === "COMPLETED" ? (
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${(call.sentiment_score || 0) >= 7 ? "bg-green-100 text-green-700" :
                                                    (call.sentiment_score || 0) <= 4 ? "bg-red-100 text-red-700" :
                                                        "bg-yellow-100 text-yellow-700"
                                                }`}>
                                                Sentiment: {call.sentiment_score}/10
                                            </span>
                                            {call.resolution_solved ? (
                                                <span className="text-green-600 flex items-center gap-1 text-xs"><CheckCircle className="w-3 h-3" /> Vyřešeno</span>
                                            ) : (
                                                <span className="text-slate-400 flex items-center gap-1 text-xs"><XCircle className="w-3 h-3" /> Nevyřešeno</span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-600 line-clamp-1">
                                            {call.summary || "Bez shrnutí..."}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-yellow-600 text-sm">
                                        <Clock className="w-4 h-4 animate-spin" />
                                        Zpracovává se...
                                    </div>
                                )}
                            </div>

                            <div className="col-span-2 text-right">
                                <Link
                                    href={`/calls/${call.id}`}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 transition-colors"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default CallList;
