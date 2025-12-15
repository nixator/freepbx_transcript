"use client";

import React, { useEffect, useState } from "react";
import CallList from "../components/CallList";
import { Call } from "../types";
import { Activity, PhoneIncoming, CheckCircle } from "lucide-react";

export default function Home() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch calls from API
    // V realu zde bude fetch('http://localhost:8000/api/calls')
    // Pro demo pouzijeme mock data pokud fetch selže
    const fetchCalls = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/calls');
        if (res.ok) {
          const data = await res.json();
          setCalls(data);
        } else {
          throw new Error("API fail");
        }
      } catch (e) {
        console.log("Using mock data as API is not reachable yet");
        // Mock data
        setCalls([
          {
            id: 1,
            external_id: "1702672000.123",
            caller_number: "777123456",
            callee_number: "800123456",
            start_time: new Date().toISOString(),
            status: "COMPLETED",
            summary: "Klient řešil problém s fakturací, operátor vysvětlil chybu v systému.",
            sentiment_score: 8,
            resolution_solved: true,
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            external_id: "1702672100.456",
            caller_number: "608987654",
            callee_number: "800123456",
            start_time: new Date(Date.now() - 3600000).toISOString(),
            status: "PROCESSING",
            created_at: new Date().toISOString()
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchCalls();
  }, []);

  return (
    <main className="min-h-screen p-8 max-w-7xl mx-auto">
      <header className="mb-10">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">CallInsight</h1>
            <p className="text-slate-500 mt-2">Inteligentní analýza hovorů FreePBX</p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm shadow-blue-200">
            Nahrát hovor ručně
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <PhoneIncoming className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm text-slate-500 font-medium">Celkem hovorů</div>
              <div className="text-2xl font-bold text-slate-900">{calls.length}</div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-50 text-green-600 rounded-lg">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm text-slate-500 font-medium">Průměrný sentiment</div>
              <div className="text-2xl font-bold text-slate-900">7.8</div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-sm text-slate-500 font-medium">Vyřešeno hned</div>
              <div className="text-2xl font-bold text-slate-900">85%</div>
            </div>
          </div>
        </div>
      </header>

      <section>
        <h2 className="text-xl font-semibold text-slate-800 mb-4">Poslední hovory</h2>
        {loading ? (
          <div className="w-full h-40 bg-slate-100 animate-pulse rounded-xl"></div>
        ) : (
          <CallList calls={calls} />
        )}
      </section>
    </main>
  );
}
