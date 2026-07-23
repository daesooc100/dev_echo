import React, { useState } from 'react';
import { Wrench, Code2, Database, Search, Copy, Check, Sparkles } from 'lucide-react';

export const DevTools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'json-to-ts' | 'regex' | 'sql'>('json-to-ts');

  // JSON to TS tool state
  const [jsonInput, setJsonInput] = useState(`{
  "id": 101,
  "title": "React 19 Deep Dive",
  "tags": ["react", "frontend"],
  "isPublished": true,
  "author": {
    "name": "DevKangaroo",
    "role": "Engineer"
  }
}`);
  const [tsResult, setTsResult] = useState('');

  // Regex tool state
  const [regexQuery, setRegexQuery] = useState('이메일 및 전화번호 검증 정규표현식');
  const [regexResult, setRegexResult] = useState('');

  // SQL tool state
  const [sqlInput, setSqlInput] = useState(`SELECT u.id, u.name, COUNT(o.id) as total_orders FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE u.created_at >= '2026-01-01' GROUP BY u.id, u.name HAVING COUNT(o.id) > 5 ORDER BY total_orders DESC;`);
  const [sqlResult, setSqlResult] = useState('');

  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert JSON to TS Interface
  const handleConvertJsonToTs = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      
      const generateType = (obj: any, typeName: string): string => {
        if (Array.isArray(obj)) {
          if (obj.length === 0) return 'any[]';
          return `${typeof obj[0]}[]`;
        }
        if (typeof obj === 'object' && obj !== null) {
          let fields = Object.entries(obj)
            .map(([key, val]) => {
              if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
                const subName = key.charAt(0).toUpperCase() + key.slice(1);
                return `  ${key}: ${generateType(val, subName)};`;
              }
              if (Array.isArray(val)) {
                const itemType = val.length > 0 ? typeof val[0] : 'any';
                return `  ${key}: ${itemType}[];`;
              }
              return `  ${key}: ${typeof val};`;
            })
            .join('\n');

          return `export interface ${typeName} {\n${fields}\n}`;
        }
        return typeof obj;
      };

      setTsResult(generateType(parsed, 'RootType'));
    } catch {
      setTsResult('❌ 유효하지 않은 JSON 형식을 입력하셨습니다.');
    }
  };

  // Generate Regex with Gemini
  const handleGenerateRegex = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-3.1-flash-lite',
          systemInstruction: 'You are a Regex Specialist. Output the exact regex code snippet with concise explanation in Korean.',
          message: `다음 요구사항에 맞는 정규표현식(Regex)을 작성하고 그룹 설명 및 자바스크립트 매칭 예제를 제공해주세요: ${regexQuery}`,
        }),
      });

      const data = await response.json();
      setRegexResult(data.reply || '결과를 가져올 수 없습니다.');
    } catch {
      setRegexResult('서버 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // Explain & Format SQL
  const handleExplainSQL = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'gemini-3.5-flash',
          systemInstruction: 'You are a Database Performance Expert. Format the SQL query beautifully and explain execution order, indexes, and potential performance bottlenecks.',
          message: `다음 SQL 쿼리를 깨끗하게 포맷팅하고 쿼리 실행 순서 및 인덱스 가이드를 설명해주세요:\n\n${sqlInput}`,
        }),
      });

      const data = await response.json();
      setSqlResult(data.reply || '결과를 가져올 수 없습니다.');
    } catch {
      setSqlResult('서버 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4 font-mono">
      {/* Tool Tabs */}
      <div className="bg-[#0F1115] border border-[#1E293B] p-3 flex items-center gap-2 overflow-x-auto scrollbar-none border-l-2 border-l-[#38BDF8]">
        <button
          onClick={() => setActiveTool('json-to-ts')}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTool === 'json-to-ts'
              ? 'bg-[#1E293B] border-[#38BDF8] text-[#38BDF8]'
              : 'bg-[#0F1115] border-[#1E293B] text-[#475569] hover:text-[#F8F9FA]'
          }`}
        >
          <Code2 className="w-4 h-4" />
          <span>JSON → TypeScript 변환기</span>
        </button>

        <button
          onClick={() => setActiveTool('regex')}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTool === 'regex'
              ? 'bg-[#1E293B] border-[#818CF8] text-[#818CF8]'
              : 'bg-[#0F1115] border-[#1E293B] text-[#475569] hover:text-[#F8F9FA]'
          }`}
        >
          <Search className="w-4 h-4" />
          <span>Gemini 정규표현식 생성기</span>
        </button>

        <button
          onClick={() => setActiveTool('sql')}
          className={`flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider transition-all whitespace-nowrap border ${
            activeTool === 'sql'
              ? 'bg-[#1E293B] border-[#38BDF8] text-[#38BDF8]'
              : 'bg-[#0F1115] border-[#1E293B] text-[#475569] hover:text-[#F8F9FA]'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>SQL 포맷터 & 실행순서 해설</span>
        </button>
      </div>

      {/* Tool 1: JSON to TS */}
      {activeTool === 'json-to-ts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0F1115] border border-[#1E293B] p-4 flex flex-col space-y-2">
            <div className="flex items-center justify-between text-xs text-[#475569] font-bold uppercase">
              <span>INPUT_JSON_DATA:</span>
              <button onClick={handleConvertJsonToTs} className="text-[#38BDF8] hover:underline">
                인터페이스 생성
              </button>
            </div>
            <textarea
              rows={12}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full bg-[#090A0D] p-3 font-mono text-xs text-[#F8F9FA] border border-[#1E293B] focus:outline-none focus:border-[#38BDF8]"
            />
            <button
              onClick={handleConvertJsonToTs}
              className="w-full py-2.5 border border-[#38BDF8] text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#0F1115] font-bold text-xs uppercase tracking-wider transition-all"
            >
              TypeScript 타입 추출하기
            </button>
          </div>

          <div className="bg-[#0F1115] border border-[#1E293B] p-4 flex flex-col space-y-2">
            <div className="flex items-center justify-between text-xs text-[#475569] font-bold uppercase">
              <span className="text-[#38BDF8]">GENERATED_TYPESCRIPT_INTERFACE:</span>
              {tsResult && (
                <button onClick={() => handleCopy(tsResult)} className="text-[#475569] hover:text-[#F8F9FA] flex items-center gap-1">
                  {copied ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'COPIED' : 'COPY'}</span>
                </button>
              )}
            </div>
            <textarea
              readOnly
              rows={14}
              value={tsResult || '// 변환 버튼을 누르면 생성된 TypeScript 인터페이스가 표시됩니다.'}
              className="w-full bg-[#090A0D] p-3 font-mono text-xs text-[#38BDF8] border border-[#1E293B] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Tool 2: Regex Generator */}
      {activeTool === 'regex' && (
        <div className="bg-[#0F1115] border border-[#1E293B] p-5 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#F8F9FA] uppercase tracking-wider block">어떤 정규표현식이 필요하신가요?</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={regexQuery}
                onChange={(e) => setRegexQuery(e.target.value)}
                placeholder="예: 영문 대소문자, 숫자, 특수문자 조합 8자리 이상 비밀번호 검증"
                className="flex-1 bg-[#090A0D] border border-[#1E293B] p-3 text-xs text-[#F8F9FA] placeholder:text-[#475569] focus:outline-none focus:border-[#818CF8]"
              />
              <button
                onClick={handleGenerateRegex}
                disabled={isLoading}
                className="px-5 py-3 border border-[#818CF8] text-[#818CF8] hover:bg-[#818CF8] hover:text-[#0F1115] font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all disabled:opacity-40"
              >
                <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isLoading ? 'GENERATING...' : 'REGEX 생성'}</span>
              </button>
            </div>
          </div>

          <div className="bg-[#090A0D] border border-[#1E293B] p-4 min-h-[200px]">
            <div className="flex items-center justify-between text-xs text-[#475569] mb-2 font-bold uppercase">
              <span className="text-[#818CF8]">생성 결과 & 가이드:</span>
              {regexResult && (
                <button onClick={() => handleCopy(regexResult)} className="hover:text-[#F8F9FA] flex items-center gap-1">
                  {copied ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'COPIED' : 'COPY'}</span>
                </button>
              )}
            </div>
            <div className="text-[#F8F9FA] text-xs font-mono leading-relaxed whitespace-pre-wrap">
              {regexResult || '질문을 입력하고 생성 버튼을 누르면 정규표현식이 표시됩니다.'}
            </div>
          </div>
        </div>
      )}

      {/* Tool 3: SQL Formatter */}
      {activeTool === 'sql' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0F1115] border border-[#1E293B] p-4 flex flex-col space-y-2">
            <span className="text-xs text-[#475569] font-bold uppercase">INPUT_SQL_QUERY:</span>
            <textarea
              rows={10}
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              className="w-full bg-[#090A0D] p-3 font-mono text-xs text-[#F8F9FA] border border-[#1E293B] focus:outline-none focus:border-[#38BDF8]"
            />
            <button
              onClick={handleExplainSQL}
              disabled={isLoading}
              className="w-full py-2.5 border border-[#38BDF8] text-[#38BDF8] hover:bg-[#38BDF8] hover:text-[#0F1115] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-40"
            >
              <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'ANALYZING...' : 'SQL 포맷팅 & 인덱스 분석'}</span>
            </button>
          </div>

          <div className="bg-[#0F1115] border border-[#1E293B] p-4 flex flex-col space-y-2">
            <span className="text-xs text-[#38BDF8] font-bold uppercase">포맷팅 결과 & 쿼리 해설:</span>
            <div className="flex-1 bg-[#090A0D] p-3 font-mono text-xs text-[#F8F9FA] border border-[#1E293B] overflow-y-auto max-h-[300px] whitespace-pre-wrap leading-relaxed">
              {sqlResult || '버튼을 누르면 쿼리 포맷팅 및 실행 순서 분석이 출력됩니다.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
