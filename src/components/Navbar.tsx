import React from 'react';
import { MessageSquareCode, Bot, Play, Wrench, Plus, Search, Bookmark, Terminal } from 'lucide-react';

interface NavbarProps {
  activeTab: 'qa' | 'ai-chat' | 'playground' | 'tools';
  setActiveTab: (tab: 'qa' | 'ai-chat' | 'playground' | 'tools') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenAskModal: () => void;
  showBookmarkedOnly: boolean;
  setShowBookmarkedOnly: (val: boolean) => void;
  bookmarkedCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onOpenAskModal,
  showBookmarkedOnly,
  setShowBookmarkedOnly,
  bookmarkedCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E8F0] text-[#0F172A] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-4 py-3">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('qa')}>
            <div className="p-2.5 bg-[#F1F5F9] border border-[#0284C7]/40 text-[#0284C7] group-hover:bg-[#0284C7] group-hover:text-white transition-all flex items-center justify-center rounded-sm">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-2xl sm:text-3xl tracking-tighter leading-none italic text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                  DEV;ECHO
                </span>
                <span className="text-[9px] font-mono uppercase px-2 py-0.5 bg-[#E0F2FE] border border-[#0284C7]/30 text-[#0369A1] font-semibold">
                  v4.1.0
                </span>
              </div>
              <p className="text-[10px] font-mono text-[#0284C7] font-medium uppercase tracking-widest pt-0.5 hidden sm:block">
                개발자 Q&A & AI 멀티턴 스튜디오
              </p>
            </div>
          </div>

          {/* Search bar for Q&A */}
          {activeTab === 'qa' && (
            <div className="flex-1 max-w-md hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="질문 검색 // 키워드, 에러, 태그 (#React)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F1F5F9] text-xs font-mono text-[#0F172A] pl-10 pr-4 py-2.5 border border-[#CBD5E1] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-all placeholder:text-[#64748B] rounded-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#64748B] hover:text-[#0284C7]"
                  >
                    지우기
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-3">
            {activeTab === 'qa' && (
              <button
                onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono uppercase tracking-wider transition-all border rounded-sm ${
                  showBookmarkedOnly
                    ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0369A1] font-bold'
                    : 'bg-[#FFFFFF] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:border-[#CBD5E1]'
                }`}
                title="북마크 질문 모아보기"
              >
                <Bookmark className={`w-3.5 h-3.5 ${showBookmarkedOnly ? 'fill-[#0284C7] text-[#0284C7]' : ''}`} />
                <span className="hidden sm:inline">북마크</span>
                {bookmarkedCount > 0 && (
                  <span className="bg-[#0284C7] text-white text-[10px] font-mono px-1.5 py-0.2 font-bold rounded-sm">
                    {bookmarkedCount}
                  </span>
                )}
              </button>
            )}

            <button
              onClick={onOpenAskModal}
              className="flex items-center gap-2 px-4 py-2.5 border border-[#0284C7] text-[#0284C7] bg-[#F0F9FF] hover:bg-[#0284C7] hover:text-white font-mono font-bold text-xs uppercase tracking-wider transition-all active:scale-95 rounded-sm shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>질문하기</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto py-2 scrollbar-none border-t border-[#E2E8F0] text-xs font-mono">
          <button
            onClick={() => setActiveTab('qa')}
            className={`flex items-center gap-2 px-4 py-2 uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'qa'
                ? 'border-[#0284C7] text-[#0284C7] font-bold bg-[#E0F2FE]/40'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            <span className="text-[10px] text-[#94A3B8]">01.</span>
            <MessageSquareCode className="w-4 h-4" />
            <span>Q&A 커뮤니티</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-chat')}
            className={`flex items-center gap-2 px-4 py-2 uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'ai-chat'
                ? 'border-[#4F46E5] text-[#4F46E5] font-bold bg-[#EEF2FF]/60'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            <span className="text-[10px] text-[#94A3B8]">02.</span>
            <Bot className="w-4 h-4 text-[#4F46E5]" />
            <span>AI 멘토 스튜디오</span>
            <span className="w-1.5 h-1.5 bg-[#4F46E5] rounded-full animate-pulse"></span>
          </button>

          <button
            onClick={() => setActiveTab('playground')}
            className={`flex items-center gap-2 px-4 py-2 uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'playground'
                ? 'border-[#0284C7] text-[#0284C7] font-bold bg-[#E0F2FE]/40'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            <span className="text-[10px] text-[#94A3B8]">03.</span>
            <Play className="w-4 h-4 text-[#0284C7]" />
            <span>코드 샌드박스</span>
          </button>

          <button
            onClick={() => setActiveTab('tools')}
            className={`flex items-center gap-2 px-4 py-2 uppercase tracking-wider transition-all whitespace-nowrap border-b-2 ${
              activeTab === 'tools'
                ? 'border-[#0284C7] text-[#0284C7] font-bold bg-[#E0F2FE]/40'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            <span className="text-[10px] text-[#94A3B8]">04.</span>
            <Wrench className="w-4 h-4 text-[#0284C7]" />
            <span>개발자 툴킷</span>
          </button>
        </div>
      </div>
    </header>
  );
};

