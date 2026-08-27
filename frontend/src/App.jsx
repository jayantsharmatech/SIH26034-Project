import React, { useState } from 'react';
import axios from 'axios';
import {
  CheckCircle2,
  XCircle,
  UploadCloud,
  AlertTriangle,
  FileSearch,
  Layers,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Info
} from 'lucide-react';

export default function App() {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFiles = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length > 0) {
      setFiles(selectedFiles);
      setPreviews(selectedFiles.map(file => URL.createObjectURL(file)));
      setResults(null);
    }
  };

  const handleScan = async () => {
    if (files.length === 0) return;
    setLoading(true);
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      const res = await axios.post("http://localhost:8000/scan-label", formData);
      setResults(res.data);
    } catch (err) {
      alert("Failed to connect to FastAPI backend. Ensure uvicorn is running on port 8000.");
    }
    setLoading(false);
  };

  const resetAudit = () => {
    setFiles([]);
    setPreviews([]);
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">

      {/* TOP NAVBAR */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="bg-cyan-500/10 p-2.5 rounded-xl border border-cyan-500/20 text-cyan-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
              MetroScan <span className="text-cyan-400 font-light">AI</span>
            </h1>
            <p className="text-xs text-slate-400">Legal Metrology Packaged Commodities Rule (2011) Auditor</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Gemini 3.6 Flash Active</span>
          </div>
          {files.length > 0 && (
            <button
              onClick={resetAudit}
              className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto p-6 md:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* LEFT COLUMN: UPLOAD PANEL (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

              <h2 className="text-lg font-bold text-white mb-2 flex items-center">
                <UploadCloud className="mr-2 text-cyan-400 w-5 h-5" /> Evidence Ingestion
              </h2>
              <p className="text-xs text-slate-400 mb-6">
                Upload 360° product photos (Front PDP, Back Panel, Side Panels) to verify mandatory declarations.
              </p>

              {/* File Dropzone Box */}
              <label className="border-2 border-dashed border-slate-700 hover:border-cyan-500/50 bg-slate-950/50 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition group block mb-6">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFiles}
                  className="hidden"
                />
                <div className="bg-slate-800 p-3 rounded-full text-cyan-400 mb-3 group-hover:scale-110 transition">
                  <Layers className="w-6 h-6" />
                </div>
                <span className="text-sm font-medium text-slate-200">Click to upload package panels</span>
                <span className="text-xs text-slate-500 mt-1">Supports JPG, PNG (Hold Cmd to select multiple)</span>
              </label>

              {/* Previews Thumbnails */}
              {previews.length > 0 ? (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Selected Evidence ({previews.length})</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 max-h-48 overflow-y-auto p-1 bg-slate-950 rounded-xl border border-slate-800">
                    {previews.map((src, idx) => (
                      <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-800 bg-slate-900 h-20">
                        <img src={src} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 bg-black/70 text-[10px] text-cyan-300 px-1.5 py-0.5 rounded">
                          #0{idx+1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-800/60 mb-6 flex items-start space-x-3 text-xs text-slate-400">
                  <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <p>Tip: Ensure photos clearly capture the MRP, Net Quantity, Expiry, and Manufacturer address to pass accurate OCR validation.</p>
                </div>
              )}

              <button
                onClick={handleScan}
                disabled={loading || files.length === 0}
                className="w-full bg-cyan-600 hover:bg-cyan-500 active:scale-[0.99] text-white font-semibold py-3.5 px-4 rounded-xl transition shadow-lg shadow-cyan-600/20 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing 360° Legal Audit...</span>
                  </>
                ) : (
                  <>
                    <FileSearch className="w-4 h-4" />
                    <span>Run Compliance Audit ({files.length} Files)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: AUDIT SCORECARD (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">

            {!results && !loading && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[460px] text-slate-500">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-600 mb-4 border border-slate-700">
                  <FileSearch className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-slate-300 mb-1">Awaiting Package Evidence</h3>
                <p className="text-xs text-slate-500 max-w-sm">Upload multi-side package photos and trigger the audit to evaluate mandatory LMPC rule declarations.</p>
              </div>
            )}

            {loading && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[460px] text-cyan-400">
                <div className="w-16 h-16 rounded-2xl bg-cyan-950 flex items-center justify-center text-cyan-400 mb-4 border border-cyan-800 animate-pulse">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1">Gemini Vision Engine Analyzing</h3>
                <p className="text-xs text-slate-400 max-w-sm animate-pulse">Verifying Pathway A/B alignment, tax inclusions, and consumer care criteria across uploaded panels...</p>
              </div>
            )}

            {results && !results.error && (
              <div className="space-y-6">

                {/* STATUS BANNER */}
                <div className={`p-5 rounded-2xl border flex items-center justify-between shadow-lg ${
                  results.Compliant
                    ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
                    : 'bg-rose-950/40 border-rose-800/80 text-rose-200'
                }`}>
                  <div className="flex items-center space-x-3">
                    {results.Compliant ? (
                      <div className="p-2.5 bg-emerald-900/60 rounded-xl border border-emerald-700 text-emerald-400">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                    ) : (
                      <div className="p-2.5 bg-rose-900/60 rounded-xl border border-rose-700 text-rose-400">
                        <ShieldAlert className="w-6 h-6" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-base">
                        {results.Compliant ? "COMPLIANCE VERIFIED" : "VIOLATION DETECTED"}
                      </h3>
                      <p className="text-xs opacity-80 mt-0.5">
                        {results.Compliant ? "All 2011 LMPC rule parameters satisfied." : "Package violates mandatory disclosure standards."}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wider border ${
                    results.Compliant ? 'bg-emerald-900/60 border-emerald-600 text-emerald-300' : 'bg-rose-900/60 border-rose-600 text-rose-300'
                  }`}>
                    {results.Compliant ? "Approved" : "Action Required"}
                  </span>
                </div>

                {/* FIELDS BREAKDOWN CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4">Mandatory Declarations Audit</h3>

                  <div className="space-y-3">
                    {[
                      { key: 'MRP', label: 'Maximum Retail Price (MRP)' },
                      { key: 'Net_Quantity', label: 'Net Quantity / Weight' },
                      { key: 'Expiry', label: 'Expiry / Mfg Date' },
                      { key: 'Manufacturer', label: 'Manufacturer / Packer Address' },
                      { key: 'Consumer_Care', label: 'Consumer Care Contacts' }
                    ].map(({ key, label }) => {
                      const item = results[key];
                      const isPresent = item?.present;
                      const isClear = item?.visible_and_clear;

                      return (
                        <div key={key} className="p-4 bg-slate-950 rounded-xl border border-slate-800/80 flex items-center justify-between transition hover:border-slate-700">
                          <div className="space-y-1">
                            <span className="text-sm font-semibold text-slate-200">{label}</span>
                            <p className="text-xs text-slate-400 font-mono">
                              {item?.value || "Not Detected"}
                            </p>
                          </div>

                          <div className="flex items-center space-x-2.5">
                            {isPresent && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-medium border ${
                                isClear ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400' : 'bg-amber-950/60 border-amber-800 text-amber-400'
                              }`}>
                                {isClear ? 'Clear & Visible' : 'Check Sizing'}
                              </span>
                            )}

                            {isPresent ? (
                              <div className="text-emerald-400 bg-emerald-950/40 p-1.5 rounded-lg border border-emerald-900">
                                <CheckCircle2 className="w-5 h-5" />
                              </div>
                            ) : (
                              <div className="text-rose-400 bg-rose-950/40 p-1.5 rounded-lg border border-rose-900">
                                <XCircle className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* LEGIBILITY OR VIOLATION WARNING */}
                  {results.Legibility_Warning && results.Legibility_Warning !== "None" && (
                    <div className="mt-4 p-4 bg-amber-950/40 border border-amber-800/80 rounded-xl text-amber-300 text-xs flex items-start space-x-3">
                      <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block mb-0.5">Legibility & Visibility Warning:</span>
                        {results.Legibility_Warning}
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}

            {results?.error && (
              <div className="bg-rose-950/40 border border-rose-800 text-rose-300 p-6 rounded-2xl">
                <h4 className="font-bold text-sm mb-1">Audit Processing Error</h4>
                <p className="text-xs opacity-90 font-mono">{results.details}</p>
              </div>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}
