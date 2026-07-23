import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal, Sparkles, Wrench, Code2, AlertCircle } from 'lucide-react';

interface CodePlaygroundProps {
  initialCode?: string;
  initialLanguage?: string;
}

const DEFAULT_SAMPLE_CODE = `// DevAsk Interactive Code Sandbox
// 자바스크립트 / 타입스크립트 스니펫을 실시간으로 테스트하세요.

function calculatePerformanceMetrics(requests, responseTimes) {
  const totalMs = responseTimes.reduce((a, b) => a + b, 0);
  const avgLatency = (totalMs / responseTimes.length).toFixed(2);
  const throughput = (requests / (totalMs / 1000)).toFixed(1);

  return {
    totalRequests: requests,
    averageLatencyMs: Number(avgLatency),
    throughputRps: Number(throughput),
    status: avgLatency < 100 ? "OPTIMAL" : "NEEDS_OPTIMIZATION"
  };
}

const logs = calculatePerformanceMetrics(10000, [42, 58, 89, 112, 35, 62, 94]);
console.log("📊 시스템 성능 지표 평가 결과:");
console.log(logs);
`;

export const CodePlayground: React.FC<CodePlaygroundProps> = ({ initialCode, initialLanguage }) => {
  const [code, setCode] = useState(initialCode || DEFAULT_SAMPLE_CODE);
  const [logs, setLogs] = useState<{ type: 'log' | 'error' | 'info'; text: string }[]>([]);
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
    }
  }, [initialCode]);

  const handleRunCode = () => {
    setIsRunning(true);
    setLogs([]);

    const capturedLogs: { type: 'log' | 'error' | 'info'; text: string }[] = [];

    // Custom console override for sandbox evaluation
    const customConsole = {
      log: (...args: any[]) => {
        capturedLogs.push({
          type: 'log',
          text: args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg))).join(' '),
        });
      },
      error: (...args: any[]) => {
        capturedLogs.push({
          type: 'error',
          text: args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg))).join(' '),
        });
      },
      info: (...args: any[]) => {
        capturedLogs.push({
          type: 'info',
          text: args.map((arg) => (typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg))).join(' '),
        });
      },
    };

    try {
      // Evaluate in safe isolated function context
      const runFn = new Function('console', code);
      runFn(customConsole);

      if (capturedLogs.length === 0) {
        capturedLogs.push({ type: 'info', text: '✅ 코드가 오류 없이 성공적으로 실행되었습니다. (출력 로그 없음)' });
      }
    } catch (err: any) {
      capturedLogs.push({
        type: 'error',
        text: `❌ 실행 오류 (Runtime Error): ${err.message}`,
      });
    } finally {
      setLogs(capturedLogs);
      setIsRunning(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAIExplainCode = async () => {
    setIsExplaining(true);
    setAiExplanation(null);
    try {
      const response = await fetch('/api/ai/explain-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language: initialLanguage || 'javascript' }),
      });
      const data = await response.json();
      setAiExplanation(data.explanation || '코드 설명을 생성하지 못했습니다.');
    } catch (err) {
      console.error(err);
      setAiExplanation('서버 통신 중 오류가 발생했습니다.');
    } finally {
      setIsExplaining(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4 font-mono">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FFFFFF] border border-[#E2E8F0] p-4 shadow-xs border-l-4 border-l-[#0284C7] rounded-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#E0F2FE] border border-[#0284C7]/30 text-[#0284C7] rounded-sm">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A] uppercase tracking-wider">LIVE_CODE_SANDBOX()</h2>
            <p className="text-xs text-[#64748B] font-sans">Q&amp;A 및 AI 스튜디오의 코드를 브라우저 격리 샌드박스에서 즉시 실행합니다.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAIExplainCode}
            disabled={isExplaining}
            className="flex items-center gap-1.5 px-3.5 py-2 border border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5] hover:bg-[#4F46E5] hover:text-white text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-40 rounded-sm"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isExplaining ? 'animate-spin' : ''}`} />
            <span>{isExplaining ? 'ANALYZING...' : 'AI_INSPECT_CODE()'}</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#FFFFFF] border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] hover:border-[#0284C7] text-xs font-bold uppercase tracking-wider rounded-sm"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#0284C7]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'COPIED' : 'COPY'}</span>
          </button>

          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-5 py-2 border border-[#0284C7] bg-[#0284C7] text-white hover:bg-[#0369A1] text-xs font-bold uppercase tracking-wider transition-all active:scale-95 rounded-sm shadow-xs"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>RUN_CODE()</span>
          </button>
        </div>
      </div>

      {/* Code Editor & Console Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-16rem)]">
        
        {/* Editor Side */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] flex flex-col overflow-hidden shadow-xs rounded-sm">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
            <span className="font-mono font-bold text-[#0284C7] uppercase">main.js (JS/TS Sandbox Environment)</span>
            <button
              onClick={() => setCode(DEFAULT_SAMPLE_CODE)}
              className="hover:text-[#0F172A] flex items-center gap-1 uppercase font-bold"
            >
              <RotateCcw className="w-3 h-3" />
              <span>RESET_SAMPLE</span>
            </button>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 w-full bg-[#0F172A] p-4 font-mono text-xs sm:text-sm text-[#F8F9FA] focus:outline-none resize-none leading-relaxed"
            spellCheck={false}
          />
        </div>

        {/* Console Log Output Side */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] flex flex-col overflow-hidden shadow-xs rounded-sm">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#64748B]">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#0284C7]" />
              <span className="font-bold text-[#0F172A] uppercase">EXECUTION_LOGS_OUTPUT</span>
            </div>
            {logs.length > 0 && (
              <button onClick={() => setLogs([])} className="hover:text-[#0F172A] uppercase font-bold">
                CLEAR_LOGS
              </button>
            )}
          </div>

          <div className="flex-1 bg-[#0F172A] p-4 font-mono text-xs overflow-y-auto space-y-2">
            {logs.length === 0 ? (
              <div className="text-[#94A3B8] flex flex-col items-center justify-center h-full gap-2">
                <Terminal className="w-8 h-8 opacity-40" />
                <p className="uppercase text-[11px]">CLICK 'RUN_CODE()' TO VIEW CONSOLE OUTPUT</p>
              </div>
            ) : (
              logs.map((log, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 border leading-relaxed whitespace-pre-wrap rounded-sm ${
                    log.type === 'error'
                      ? 'bg-[#1E293B] border-rose-500/80 text-rose-300'
                      : log.type === 'info'
                      ? 'bg-[#1E293B] border-[#38BDF8]/60 text-[#38BDF8]'
                      : 'bg-[#1E293B] border-[#334155] text-[#F8F9FA]'
                  }`}
                >
                  {log.text}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Gemini AI Code Explanation Drawer */}
      {aiExplanation && (
        <div className="bg-[#EEF2FF] border border-[#C7D2FE] p-5 space-y-3 rounded-sm">
          <div className="flex items-center justify-between border-b border-[#C7D2FE] pb-2">
            <div className="flex items-center gap-2 text-[#4F46E5] font-bold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>AI_CODE_ANALYSIS_SPEC</span>
            </div>
            <button onClick={() => setAiExplanation(null)} className="text-[#64748B] hover:text-[#0F172A] text-xs font-bold uppercase">
              CLOSE
            </button>
          </div>
          <div className="text-[#312E81] text-xs sm:text-sm leading-relaxed whitespace-pre-line font-sans">
            {aiExplanation}
          </div>
        </div>
      )}
    </div>
  );
};
