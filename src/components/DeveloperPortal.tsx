import React, { useState, useEffect, useRef } from "react";
import { Cpu, Terminal, Play, Server, FileCode, CheckCircle, AlertTriangle, Trash2, ShieldAlert, Sparkles, RefreshCw, Copy, Check } from "lucide-react";

interface LogMessage {
  id: string;
  time: string;
  level: "INFO" | "WARN" | "ERROR" | "DEBUG";
  service: string;
  message: string;
}

export default function DeveloperPortal() {
  const [logs, setLogs] = useState<LogMessage[]>([
    { id: "1", time: "12:15:02", level: "INFO", service: "ViteServer", message: "Dev server running on http://localhost:3000" },
    { id: "2", time: "12:15:05", level: "INFO", service: "Database", message: "Connection pool initiated (size: 20)" },
    { id: "3", time: "12:15:06", level: "DEBUG", service: "AuthService", message: "OTP cache initialized successfully" },
    { id: "4", time: "12:15:10", level: "INFO", service: "GeminiSDK", message: "Model initialization complete. Target: gemini-3.5-flash" },
  ]);

  const [apiRouteSelected, setApiRouteSelected] = useState("/api/generate-quiz");
  const [apiRequestPayload, setApiRequestPayload] = useState(
    JSON.stringify({ courseTitle: "Form 4 Physics", videoTitle: "Electromagnetism Introduction", videoDescription: "Lenz's Law, magnetic flux, induced EMF, electromagnetic inductors" }, null, 2)
  );
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [isCallingApi, setIsCallingApi] = useState(false);
  const [copiedBlueprint, setCopiedBlueprint] = useState(false);
  const [logsAutoScroll, setLogsAutoScroll] = useState(true);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Periodic Log Generation simulation
  useEffect(() => {
    const timer = setInterval(() => {
      const messages = [
        { level: "INFO" as const, service: "ProxyRouting", message: "Inbound request mapped: GET /api/health - 200 OK" },
        { level: "DEBUG" as const, service: "SessionCache", message: "Expiring 0 inactive stream viewer tokens" },
        { level: "INFO" as const, service: "ChatEngine", message: "Simulating live student messages in stream loop" },
        { level: "WARN" as const, service: "StreamOptim", message: "Frame drop rate marginally spiked: 0.12% loss detected" },
        { level: "INFO" as const, service: "AIProfessor", message: "Summarized recent chat segment. Prompt tokens: 480" },
      ];

      const selectMsg = messages[Math.floor(Math.random() * messages.length)];
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
      
      setLogs((prev) => [
        ...prev, 
        {
          id: Date.now().toString(),
          time: timeStr,
          ...selectMsg
        }
      ].slice(-50)); // keep last 50 lines
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (logsAutoScroll && consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, logsAutoScroll]);

  const handleSimulateApiCall = async () => {
    setIsCallingApi(true);
    setApiResponse(null);
    
    // Log the API call
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
    setLogs(prev => [
      ...prev,
      { id: Date.now().toString(), time: timeStr, level: "INFO", service: "DevSandbox", message: `POST ${apiRouteSelected} - Sandbox trigger initialized.` }
    ]);

    try {
      if (apiRouteSelected === "/api/generate-quiz") {
        const payloadObj = JSON.parse(apiRequestPayload);
        const response = await fetch("/api/generate-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payloadObj)
        });
        const data = await response.json();
        setApiResponse(data);
      } else {
        // mock API health or configuration route
        setApiResponse({
          status: "healthy",
          uptime: `${Math.floor(process.uptime ? process.uptime() : 14285)}s`,
          clusterNode: "KICD-VIRTUAL-NODE-01",
          activeWebsockets: 48,
          envConfigured: {
            GEMINI_API_KEY: "PRESENT (MASKED)",
            PORT: "3000",
            NODE_ENV: "production"
          }
        });
      }
    } catch (e: any) {
      setApiResponse({ error: e?.message || "Failed to parse payload or contact server." });
    } finally {
      setIsCallingApi(false);
    }
  };

  const handleAddWarningLog = () => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
    setLogs(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        time: timeStr,
        level: "WARN",
        service: "DevConsole",
        message: "Manually injected developer debug warning tag."
      }
    ]);
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  const CURRICULUM_SCHEMA_BLUEPRINT = {
    $schema: "http://json-schema.org/draft-07/schema#",
    title: "KenyanCurriculumAcademy",
    type: "object",
    properties: {
      gradeLevels: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string", pattern: "^grade-(pp[1-2]|[1-9]|1[0-2])$" },
            name: { type: "string" },
            curriculumType: { type: "string", enum: ["CBC", "8-4-4"] },
            subjects: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  title: { type: "string" },
                  lessonsCount: { type: "integer" }
                }
              }
            }
          }
        }
      }
    }
  };

  const handleCopyBlueprint = () => {
    navigator.clipboard.writeText(JSON.stringify(CURRICULUM_SCHEMA_BLUEPRINT, null, 2));
    setCopiedBlueprint(true);
    setTimeout(() => setCopiedBlueprint(false), 2000);
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans text-slate-300">
      
      {/* Title Header Block */}
      <div className="bg-[#161B22] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 p-8 opacity-5 text-blue-500 pointer-events-none">
          <Cpu className="w-36 h-36 animate-pulse" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <Cpu className="w-3.5 h-3.5" />
              <span>DevOps Workspace</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">
              Developer Cluster Console
            </h2>
            <p className="text-xs text-slate-400 max-w-2xl">
              Inspect safely masked environment configurations, run sandboxed queries directly against the server, analyze latency telemetry, and monitor real-time node outputs.
            </p>
          </div>

          <a
            href="/api/download-zip"
            download="EduLearn-Source-Code.zip"
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all cursor-pointer border border-emerald-400/30 shrink-0"
          >
            <FileCode className="w-4 h-4" />
            <span>Download Complete Code (.ZIP)</span>
          </a>
        </div>
      </div>

      {/* Host Specifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Environment status specifications list */}
        <div className="bg-[#161B22] border border-white/5 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
            <Server className="w-4 h-4" />
            <span>Host Node Specifications</span>
          </div>
          
          <div className="space-y-2 text-xs font-mono">
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <span className="text-slate-500">Node Port Target:</span>
              <span className="text-white font-semibold">3000 (INGRESS)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <span className="text-slate-500">Ingress Reverse Proxy:</span>
              <span className="text-emerald-400 font-semibold">Nginx Enabled</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <span className="text-slate-500">Live HMR Config:</span>
              <span className="text-amber-500 font-semibold">Disabled (Turn Refreshes)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-white/5">
              <span className="text-slate-500">Gemini SDK Adapter:</span>
              <span className="text-indigo-400 font-semibold">@google/genai</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">API Key Encryption:</span>
              <span className="text-blue-400 font-semibold">AES-256 Cloud Vault</span>
            </div>
          </div>
        </div>

        {/* Security Variable Masks */}
        <div className="bg-[#161B22] border border-white/5 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
            <ShieldAlert className="w-4 h-4" />
            <span>Encrypted Variable Masks</span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-slate-500 block">GEMINI_API_KEY</span>
              <div className="px-3 py-1 bg-[#0D1117] border border-white/5 rounded-lg text-slate-400 text-[10px] flex justify-between">
                <span>AIzaSyD-••••••••••••••••••••3E4</span>
                <span className="text-emerald-500 text-[8px] font-bold uppercase tracking-wider">Active</span>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-slate-500 block">NODE_ENV</span>
              <div className="px-3 py-1 bg-[#0D1117] border border-white/5 rounded-lg text-slate-400 text-[10px] flex justify-between">
                <span>production</span>
                <span className="text-slate-500 text-[8px] uppercase tracking-wider">Static</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 leading-normal">
              Keys are hidden securely server-side. Public client bundles will never expose sensitive secrets to Chrome inspector or browser network logs.
            </p>
          </div>
        </div>

        {/* Dynamic Telemetry stats */}
        <div className="bg-[#161B22] border border-white/5 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Workspace System Health</span>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-[#0D1117] border border-white/5 p-3 rounded-lg text-center">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">API Latency</span>
              <p className="text-base font-bold text-emerald-400 mt-1">14ms</p>
            </div>
            <div className="bg-[#0D1117] border border-white/5 p-3 rounded-lg text-center">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">CPU Loading</span>
              <p className="text-base font-bold text-white mt-1">1.8%</p>
            </div>
            <div className="bg-[#0D1117] border border-white/5 p-3 rounded-lg text-center">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Memory RSS</span>
              <p className="text-base font-bold text-white mt-1">68.4MB</p>
            </div>
            <div className="bg-[#0D1117] border border-white/5 p-3 rounded-lg text-center">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider">Websockets</span>
              <p className="text-base font-bold text-indigo-400 mt-1">Connected</p>
            </div>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Real-time Server Output Terminal Log */}
        <div className="bg-[#0D1117] border border-white/5 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-400" />
              <div>
                <h3 className="font-bold text-sm text-white font-mono">host_logs.stdout</h3>
                <p className="text-[10px] text-slate-500 font-sans">Real-time system telemetry logger.</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleAddWarningLog}
                className="p-1 px-2.5 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded text-[10px] font-bold border border-white/5 transition-all cursor-pointer font-mono"
              >
                + Inject Warn
              </button>
              <button
                onClick={handleClearLogs}
                className="p-1 px-2.5 bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 rounded text-[10px] font-bold border border-rose-500/10 transition-all cursor-pointer font-mono flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Interactive Shell Screen */}
          <div className="bg-black/80 rounded-xl p-4 h-80 overflow-y-auto font-mono text-[10px] leading-relaxed border border-white/5">
            <div className="space-y-1.5">
              {logs.map((log) => {
                let colorClass = "text-slate-400";
                if (log.level === "WARN") colorClass = "text-amber-400 font-semibold";
                if (log.level === "ERROR") colorClass = "text-rose-400 font-extrabold";
                if (log.level === "DEBUG") colorClass = "text-blue-400";

                return (
                  <div key={log.id} className="flex gap-2 hover:bg-white/[0.02] py-0.5 rounded px-1 transition-colors">
                    <span className="text-slate-600 shrink-0 select-none">[{log.time}]</span>
                    <span className={`shrink-0 select-none ${colorClass}`}>[{log.level}]</span>
                    <span className="text-indigo-400 shrink-0 font-bold select-none">{log.service}:</span>
                    <span className="text-slate-300 break-all">{log.message}</span>
                  </div>
                );
              })}
              <div ref={consoleEndRef} />
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Listening to process stream...</span>
            </div>
            
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={logsAutoScroll}
                onChange={(e) => setLogsAutoScroll(e.target.checked)}
                className="rounded border-white/10 accent-blue-500 bg-[#0D1117] w-3 h-3 cursor-pointer"
              />
              <span>Auto-scroll</span>
            </label>
          </div>
        </div>

        {/* API Endpoint Sandboxed Tester */}
        <div className="bg-[#161B22] border border-white/5 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
            <Play className="w-4 h-4 text-emerald-400" />
            <span>API Request Sandbox Client</span>
          </div>

          <div className="space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setApiRouteSelected("/api/generate-quiz");
                  setApiRequestPayload(JSON.stringify({ courseTitle: "Form 4 Physics", videoTitle: "Electromagnetism Introduction", videoDescription: "Lenz's Law, magnetic flux, induced EMF, electromagnetic inductors" }, null, 2));
                }}
                className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  apiRouteSelected === "/api/generate-quiz"
                    ? "bg-blue-600 border-blue-500 text-white font-extrabold shadow"
                    : "bg-[#0D1117] border-white/5 text-slate-400 hover:text-white"
                }`}
              >
                POST /api/generate-quiz
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setApiRouteSelected("/api/health");
                  setApiRequestPayload("{}");
                }}
                className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                  apiRouteSelected === "/api/health"
                    ? "bg-blue-600 border-blue-500 text-white font-extrabold shadow"
                    : "bg-[#0D1117] border-white/5 text-slate-400 hover:text-white"
                }`}
              >
                GET /api/health
              </button>

              <button
                type="button"
                onClick={handleCopyBlueprint}
                className="py-1.5 rounded-lg text-[10px] font-bold bg-[#0D1117] hover:bg-slate-800 border border-white/5 text-slate-400 hover:text-white transition-all cursor-pointer flex items-center justify-center gap-1"
                title="Copy standard Kenyan Curriculum JSON Schema blueprint"
              >
                {copiedBlueprint ? <Check className="w-3 h-3 text-emerald-400" /> : <FileCode className="w-3 h-3 text-indigo-400" />}
                <span>{copiedBlueprint ? "Copied Blueprint" : "Get Blueprint"}</span>
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">JSON Request Payload</label>
              <textarea
                value={apiRequestPayload}
                onChange={(e) => setApiRequestPayload(e.target.value)}
                disabled={apiRouteSelected === "/api/health"}
                className="w-full p-2.5 h-24 bg-[#0D1117] border border-white/5 rounded-xl text-[10px] font-mono text-white focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-slate-600 resize-none disabled:opacity-40"
              ></textarea>
            </div>

            <button
              onClick={handleSimulateApiCall}
              disabled={isCallingApi}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-40"
            >
              {isCallingApi ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                  <span>Invoking Endpoint Cluster...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-white" />
                  <span>Execute Simulated Request</span>
                </>
              )}
            </button>

            {/* Sandbox Response container */}
            {apiResponse && (
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">JSON Server Response</span>
                <div className="p-3 bg-black/90 border border-white/5 rounded-xl max-h-40 overflow-y-auto font-mono text-[10px] text-emerald-400 leading-relaxed">
                  <pre className="whitespace-pre-wrap">{JSON.stringify(apiResponse, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
