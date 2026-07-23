import React, { useState } from 'react';
import { X, Sparkles, Code2, Tag, HelpCircle, Send } from 'lucide-react';

interface AskQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuestion: (questionData: {
    title: string;
    content: string;
    category: any;
    tags: string[];
    codeSnippet?: string;
    language?: string;
  }) => void;
}

const CATEGORY_OPTIONS = [
  'Frontend',
  'Backend',
  'Database',
  'DevOps & Cloud',
  'System Design',
  'Algorithms & CS',
  'Security',
  'General',
] as const;

const LANGUAGES = ['typescript', 'javascript', 'python', 'go', 'rust', 'sql', 'dockerfile', 'cpp', 'java', 'html', 'json'];

export const AskQuestionModal: React.FC<AskQuestionModalProps> = ({ isOpen, onClose, onSubmitQuestion }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<typeof CATEGORY_OPTIONS[number]>('Frontend');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['React', 'TypeScript']);
  const [codeSnippet, setCodeSnippet] = useState('');
  const [language, setLanguage] = useState('typescript');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiTips, setAiTips] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddTag = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().replace(/^#/, '');
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleAIEnhance = async () => {
    if (!title.trim() && !content.trim()) return;
    setIsEnhancing(true);
    setAiTips(null);

    try {
      const response = await fetch('/api/ai/enhance-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, codeSnippet }),
      });

      const data = await response.json();
      if (data.improvedTitle) {
        setTitle(data.improvedTitle);
      }
      if (data.tags && Array.isArray(data.tags)) {
        setTags(Array.from(new Set([...tags, ...data.tags])));
      }
      if (data.category && CATEGORY_OPTIONS.includes(data.category as any)) {
        setCategory(data.category);
      }
      if (data.formattingTips) {
        setAiTips(data.formattingTips);
      }
    } catch (err) {
      console.error('Enhance question error', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    onSubmitQuestion({
      title,
      content,
      category,
      tags: tags.length > 0 ? tags : ['General'],
      codeSnippet: codeSnippet.trim() || undefined,
      language: codeSnippet.trim() ? language : undefined,
    });

    // Reset & close
    setTitle('');
    setContent('');
    setCodeSnippet('');
    setTags([]);
    setAiTips(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/50 backdrop-blur-sm overflow-y-auto font-mono">
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto border-l-4 border-l-[#0284C7] rounded-sm">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#0284C7]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">새 질문 등록하기</h2>
          </div>
          <button onClick={onClose} className="p-1.5 border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] hover:border-[#0284C7] rounded-sm">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs bg-[#FFFFFF]">
          
          {/* AI Enhance Banner */}
          <div className="p-4 bg-[#EEF2FF] border border-[#C7D2FE] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-sm">
            <div>
              <div className="flex items-center gap-1.5 text-[#4F46E5] font-bold text-xs mb-0.5 uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Gemini AI 질문 다듬기</span>
              </div>
              <p className="text-[11px] text-[#4338CA] font-sans">
                제목과 내용을 입력한 후 다듬기 버튼을 누르면 AI가 제목 개선, 태그 추천, 카테고리를 자동 분석합니다.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAIEnhance}
              disabled={isEnhancing || (!title && !content)}
              className="px-3.5 py-2 border border-[#4F46E5] bg-[#4F46E5] text-white hover:bg-[#3730A3] disabled:opacity-40 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0 transition-all rounded-sm shadow-xs"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
              <span>{isEnhancing ? '다듬는 중...' : 'AI 질문 최적화'}</span>
            </button>
          </div>

          {aiTips && (
            <div className="p-3 bg-[#E0F2FE] border border-[#0284C7] text-[#0369A1] text-xs rounded-sm">
              <strong>💡 Gemini 추천 팁:</strong> {aiTips}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#0F172A] uppercase tracking-wider block">
              질문 제목 <span className="text-[#0284C7]">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: React 19 useActionState 낙관적 업데이트 처리 시 느린 네트워크 문제..."
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] p-3 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] rounded-sm"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#0F172A] uppercase tracking-wider block">카테고리</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-3 border text-xs font-bold text-center uppercase tracking-wider transition-all rounded-sm ${
                    category === cat
                      ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0284C7]'
                      : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Main Description Content */}
          <div className="space-y-1.5">
            <label className="font-bold text-[#0F172A] uppercase tracking-wider block">
              상세 설명 <span className="text-[#0284C7]">*</span>
            </label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="발생한 문제 상황, 기대했던 결과 및 현재 결과, 실행 환경 등을 상세히 적어주세요..."
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] p-3 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] font-sans text-xs rounded-sm"
            />
          </div>

          {/* Code Snippet Attachment */}
          <div className="space-y-2 border border-[#E2E8F0] bg-[#F8FAFC] p-4 rounded-sm">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <Code2 className="w-4 h-4 text-[#0284C7]" />
                <span>코드 스니펫 첨부 (선택)</span>
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-[#FFFFFF] border border-[#CBD5E1] text-xs text-[#0284C7] font-bold px-2 py-1 focus:outline-none uppercase rounded-sm"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              rows={4}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              placeholder="// 재현 가능한 예제 코드나 에러 로그를 붙여넣으세요..."
              className="w-full bg-[#FFFFFF] border border-[#CBD5E1] p-3 font-mono text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7] rounded-sm"
            />
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="font-bold text-[#0F172A] flex items-center gap-1.5 text-xs uppercase tracking-wider">
              <Tag className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>태그 (엔터 또는 쉼표 입력)</span>
            </label>

            <div className="flex flex-wrap gap-1.5 p-2 bg-[#FFFFFF] border border-[#CBD5E1] min-h-[42px] items-center rounded-sm">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 bg-[#E0F2FE] text-[#0369A1] border border-[#0284C7]/30 uppercase rounded-sm font-semibold"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-red-600 ml-1 text-[#64748B]"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder={tags.length === 0 ? '태그 입력 (예: React, Go)' : '태그 추가...'}
                className="bg-transparent text-xs text-[#0F172A] focus:outline-none flex-1 min-w-[120px] px-2 py-1 placeholder:text-[#94A3B8]"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] font-bold text-xs uppercase tracking-wider rounded-sm"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!title.trim() || !content.trim()}
              className="px-5 py-2 border border-[#0284C7] bg-[#0284C7] text-white hover:bg-[#0369A1] disabled:opacity-40 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all rounded-sm shadow-xs"
            >
              <Send className="w-4 h-4" />
              <span>질문 등록하기</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
