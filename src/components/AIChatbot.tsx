import React, { useState, useRef, useEffect } from 'react';
import { AIChatMessage, GeminiModel, AIRole } from '../types';
import { AI_ROLES } from '../data/initialData';
import { Bot, Send, Sparkles, Code2, Trash2, Copy, Check, Play, ChevronDown, ChevronUp, Cpu, Paperclip, Terminal, Shield, Bug, Zap, Layers } from 'lucide-react';

interface AIChatbotProps {
  initialPrompt?: string;
  initialCodeSnippet?: string;
  onSendToPlayground: (code: string, language?: string) => void;
}

export const AIChatbot: React.FC<AIChatbotProps> = ({
  initialPrompt,
  initialCodeSnippet,
  onSendToPlayground,
}) => {
  const [selectedRole, setSelectedRole] = useState<AIRole>(AI_ROLES[0]);
  const [selectedModel, setSelectedModel] = useState<GeminiModel>(selectedRole.defaultModel);
  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [showSystemInstruction, setShowSystemInstruction] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Sync default model when role changes
  const handleSelectRole = (role: AIRole) => {
    setSelectedRole(role);
    setSelectedModel(role.defaultModel);
  };

  // Handle pre-filled prompt if navigated from Q&A
  useEffect(() => {
    if (initialPrompt) {
      setInputMessage(initialPrompt);
    }
    if (initialCodeSnippet) {
      setCodeSnippet(initialCodeSnippet);
      setShowCodeInput(true);
    }
  }, [initialPrompt, initialCodeSnippet]);

  // Initial welcome message per role
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome-1',
          role: 'model',
          content: `안녕하세요! **${selectedRole.name}** AI 멘토입니다.\n\n${selectedRole.fullDesc}\n\n어떤 개발 과제나 코드에 대해 궁금한 점이 있으신가요? 아래 사전 설정 질문을 클릭하거나 자유롭게 문의해주세요!`,
          timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
          modelUsed: selectedModel,
          roleId: selectedRole.id,
        },
      ]);
    }
  }, [selectedRole.id]);

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputMessage;
    if (!textToSend.trim() && !codeSnippet.trim()) return;

    const fullUserText = codeSnippet.trim()
      ? `${textToSend}\n\n\`\`\`\n${codeSnippet}\n\`\`\``
      : textToSend;

    const userMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: textToSend,
      codeSnippet: codeSnippet.trim() || undefined,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputMessage('');
    setCodeSnippet('');
    setShowCodeInput(false);
    setIsLoading(true);

    try {
      // Map history excluding welcome/welcome
      const historyPayload = newMessages.slice(1, -1).map((m) => ({
        role: m.role,
        content: m.codeSnippet ? `${m.content}\n\n\`\`\`\n${m.codeSnippet}\n\`\`\`` : m.content,
      }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          systemInstruction: selectedRole.systemInstruction,
          history: historyPayload,
          message: fullUserText,
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const modelMsg: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        content: data.reply || '답변을 가져올 수 없습니다.',
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        modelUsed: data.modelUsed || selectedModel,
        roleId: selectedRole.id,
      };

      setMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error('Chat API Error:', err);
      const errorMsg: AIChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'model',
        content: `⚠️ Gemini AI 통신 오류가 발생했습니다: ${err.message || '서버 응답 없음'}`,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `msg-reset-${Date.now()}`,
        role: 'model',
        content: `대화 내용이 초기화되었습니다. **${selectedRole.name}** AI 멘토에게 새로운 질의를 시작하세요!`,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        modelUsed: selectedModel,
        roleId: selectedRole.id,
      },
    ]);
  };

  const getRoleIcon = (iconName: string) => {
    switch (iconName) {
      case 'Layers':
        return <Layers className="w-4 h-4" />;
      case 'Bug':
        return <Bug className="w-4 h-4" />;
      case 'Zap':
        return <Zap className="w-4 h-4" />;
      case 'ShieldCheck':
        return <Shield className="w-4 h-4" />;
      default:
        return <Code2 className="w-4 h-4" />;
    }
  };

  // Extracts code blocks from markdown text for copying or playground running
  const extractFirstCodeBlock = (text: string) => {
    const match = text.match(/```(?:\w+)?\n([\s\S]*?)```/);
    return match ? match[1].trim() : null;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-7xl mx-auto px-2 sm:px-6 py-3 gap-3 font-mono">
      
      {/* Top Bar: Role Selector & Gemini Model Config */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] p-3 sm:p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-l-4 border-l-[#4F46E5] shadow-xs rounded-sm">
        
        {/* Role Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none py-1 text-xs">
          {AI_ROLES.map((role) => {
            const isSelected = selectedRole.id === role.id;
            return (
              <button
                key={role.id}
                onClick={() => handleSelectRole(role)}
                className={`flex items-center gap-2 px-3 py-2 border font-bold uppercase tracking-wider whitespace-nowrap transition-all rounded-sm ${
                  isSelected
                    ? 'bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5]'
                    : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {getRoleIcon(role.icon)}
                <span>{role.name}</span>
              </button>
            );
          })}
        </div>

        {/* Model Switcher & System Prompt toggle */}
        <div className="flex items-center gap-2 self-end md:self-auto shrink-0 text-xs">
          <div className="flex items-center gap-1.5 bg-[#F8FAFC] px-3 py-1.5 border border-[#E2E8F0] text-xs rounded-sm">
            <Cpu className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span className="text-[#64748B] hidden sm:inline uppercase font-bold">MODEL:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as GeminiModel)}
              className="bg-transparent text-[#0284C7] font-mono font-bold focus:outline-none cursor-pointer uppercase"
            >
              <option value="gemini-3.1-pro-preview" className="bg-[#FFFFFF] text-[#0F172A]">
                gemini-3.1-pro-preview (REASONING)
              </option>
              <option value="gemini-3.5-flash" className="bg-[#FFFFFF] text-[#0F172A]">
                gemini-3.5-flash (DEBUGGING)
              </option>
              <option value="gemini-3.1-flash-lite" className="bg-[#FFFFFF] text-[#0F172A]">
                gemini-3.1-flash-lite (FAST)
              </option>
            </select>
          </div>

          <button
            onClick={() => setShowSystemInstruction(!showSystemInstruction)}
            className="p-2 border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] text-xs font-bold uppercase tracking-wider flex items-center gap-1 rounded-sm"
            title="시스템 프롬프트 지침 보기"
          >
            <span>INSTRUCTION</span>
            {showSystemInstruction ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleClearChat}
            className="p-2 border border-[#CBD5E1] text-[#64748B] hover:text-rose-600 transition-colors rounded-sm"
            title="대화 내역 초기화"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* System instruction collapsible box */}
      {showSystemInstruction && (
        <div className="bg-[#EEF2FF] border border-[#C7D2FE] p-3.5 text-xs font-mono text-[#312E81] leading-relaxed rounded-sm">
          <div className="flex items-center gap-1.5 font-bold mb-1 uppercase tracking-wider text-[#4F46E5]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>[{selectedRole.name}] SYSTEM_PROMPT_SPEC:</span>
          </div>
          <p className="whitespace-pre-wrap">{selectedRole.systemInstruction}</p>
        </div>
      )}

      {/* Preset Prompts Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
        <span className="text-[10px] text-[#64748B] font-bold uppercase tracking-widest shrink-0 pl-1">PRESET_PROMPTS:</span>
        {selectedRole.presetPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="px-3 py-1 bg-[#FFFFFF] hover:bg-[#E0F2FE] border border-[#CBD5E1] text-[#475569] hover:text-[#0284C7] text-xs uppercase tracking-wider whitespace-nowrap transition-all shrink-0 rounded-sm font-medium"
          >
            &gt; {prompt}
          </button>
        ))}
      </div>

      {/* Chat Thread Container */}
      <div className="flex-1 bg-[#FFFFFF] border border-[#E2E8F0] p-4 sm:p-6 overflow-y-auto space-y-4 rounded-sm shadow-xs">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const extractedCode = !isUser ? extractFirstCodeBlock(msg.content) : null;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1`}
            >
              {/* Role badge */}
              <div className="flex items-center gap-2 text-[10px] text-[#64748B] font-mono px-1">
                {isUser ? (
                  <span className="font-bold text-[#0F172A] uppercase">DEV_USER</span>
                ) : (
                  <div className="flex items-center gap-1 text-[#4F46E5] font-bold uppercase tracking-wider">
                    <Bot className="w-3.5 h-3.5" />
                    <span>{selectedRole.name}</span>
                    {msg.modelUsed && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#EEF2FF] border border-[#C7D2FE] text-[#4F46E5] rounded-sm">
                        {msg.modelUsed}
                      </span>
                    )}
                  </div>
                )}
                <span>/</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Bubble */}
              <div
                className={`max-w-[92%] sm:max-w-[85%] p-4 text-xs leading-relaxed border rounded-sm ${
                  isUser
                    ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0369A1] font-mono'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] font-sans'
                }`}
              >
                {/* Main Content Text */}
                <div className="whitespace-pre-wrap leading-relaxed">
                  {msg.content}
                </div>

                {/* Attached User Code Snippet */}
                {msg.codeSnippet && (
                  <div className="mt-3 bg-[#0F172A] border border-[#1E293B] p-3 font-mono text-xs overflow-x-auto text-[#F8F9FA] rounded-sm">
                    <div className="text-[10px] text-[#38BDF8] border-b border-[#334155] pb-1 mb-2 font-bold uppercase">
                      ATTACHED_CODE_SNIPPET:
                    </div>
                    <pre>
                      <code>{msg.codeSnippet}</code>
                    </pre>
                  </div>
                )}

                {/* AI Response Code Actions */}
                {!isUser && (
                  <div className="flex items-center gap-2 pt-3 mt-3 border-t border-[#E2E8F0] text-[11px] font-mono">
                    <button
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className="flex items-center gap-1 text-[#64748B] hover:text-[#0F172A] px-2 py-1 border border-[#CBD5E1] hover:border-[#0284C7] uppercase font-bold rounded-sm bg-white"
                    >
                      {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-[#0284C7]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === msg.id ? 'COPIED' : 'COPY_ALL'}</span>
                    </button>

                    {extractedCode && (
                      <button
                        onClick={() => onSendToPlayground(extractedCode)}
                        className="flex items-center gap-1 text-[#0284C7] bg-[#E0F2FE] hover:bg-[#0284C7] hover:text-white px-2.5 py-1 border border-[#0284C7] font-bold uppercase transition-all rounded-sm"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>TEST_IN_SANDBOX</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex items-center gap-3 p-4 bg-[#EEF2FF] border border-[#4F46E5] w-fit text-[#4F46E5] text-xs font-mono font-bold animate-pulse rounded-sm">
            <Bot className="w-4 h-4 animate-spin" />
            <span>GEMINI_AI_THINKING // ANALYZING ({selectedModel})...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Area */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] p-3 space-y-2 rounded-sm shadow-xs">
        {/* Code Snippet Drawer Toggle */}
        {showCodeInput && (
          <div className="space-y-1 pb-2 border-b border-[#E2E8F0]">
            <div className="flex items-center justify-between text-xs text-[#64748B] font-bold uppercase px-1">
              <span className="flex items-center gap-1 text-[#0284C7]">
                <Terminal className="w-3.5 h-3.5" />
                ATTACH_CODE_OR_LOGS
              </span>
              <button
                type="button"
                onClick={() => setShowCodeInput(false)}
                className="hover:text-[#0F172A]"
              >
                CLOSE
              </button>
            </div>
            <textarea
              rows={3}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              placeholder="// 소스코드나 에러 스택 트레이스를 여기에 붙여넣으세요..."
              className="w-full bg-[#F8FAFC] border border-[#CBD5E1] p-2.5 font-mono text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] rounded-sm"
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCodeInput(!showCodeInput)}
            className={`p-2.5 border transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1 rounded-sm ${
              showCodeInput || codeSnippet
                ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0284C7]'
                : 'bg-[#FFFFFF] border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A]'
            }`}
            title="코드 스니펫 첨부"
          >
            <Paperclip className="w-4 h-4" />
            <span className="hidden sm:inline">ATTACH</span>
          </button>

          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder={`${selectedRole.name} AI에게 개발 질문하기... (예: 쿼리 최적화, 에러 디버깅)`}
            className="flex-1 bg-[#F8FAFC] border border-[#CBD5E1] px-4 py-2.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] font-mono rounded-sm"
          />

          <button
            type="button"
            onClick={() => handleSendMessage()}
            disabled={isLoading || (!inputMessage.trim() && !codeSnippet.trim())}
            className="px-5 py-2.5 border border-[#0284C7] bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:opacity-40 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shrink-0 rounded-sm shadow-xs"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">SEND</span>
          </button>
        </div>
      </div>
    </div>
  );
};
