import React, { useState } from 'react';
import { Question } from '../types';
import { X, Copy, Check, Share2, ExternalLink, Twitter, Linkedin } from 'lucide-react';

interface ShareModalProps {
  question: Question;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ question, onClose }) => {
  const [copied, setCopied] = useState(false);

  // Generate unique deep-link URL for this question
  const questionUrl = `${window.location.origin}${window.location.pathname}?q=${question.id}`;
  const shareText = `[개발 Q&A] ${question.title}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(questionUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = questionUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(questionUrl)}`;
    window.open(twitterUrl, '_blank', 'noopener,noreferrer');
  };

  const handleLinkedInShare = () => {
    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(questionUrl)}`;
    window.open(linkedinUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm font-mono"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] border-l-4 border-l-[#0284C7] w-full max-w-md p-6 rounded-sm shadow-2xl space-y-5 relative animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#E0F2FE] text-[#0284C7] rounded-sm">
              <Share2 className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">질문 공유하기</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] hover:border-[#0284C7] rounded-sm transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Question Info Preview */}
        <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-sm">
          <div className="text-[10px] font-bold text-[#0284C7] uppercase tracking-wider mb-1">
            #{question.category}
          </div>
          <p className="text-xs font-bold text-[#0F172A] line-clamp-2 leading-snug">
            {question.title}
          </p>
        </div>

        {/* Direct Link Copy */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
            고유 링크 주소
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={questionUrl}
              className="flex-1 bg-[#F8FAFC] border border-[#CBD5E1] px-3 py-2 text-xs text-[#0F172A] font-mono rounded-sm select-all focus:outline-none focus:border-[#0284C7]"
            />
            <button
              onClick={handleCopy}
              className={`px-3.5 py-2 border text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all rounded-sm shrink-0 ${
                copied
                  ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]'
                  : 'bg-[#0284C7] border-[#0284C7] text-white hover:bg-[#0369A1]'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '복사됨' : '복사'}</span>
            </button>
          </div>
        </div>

        {/* Social Sharing Buttons */}
        <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
            소셜 미디어로 공유
          </span>

          <div className="grid grid-cols-2 gap-2">
            {/* Twitter / X */}
            <button
              onClick={handleTwitterShare}
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#0F172A] hover:bg-[#1E293B] text-white border border-[#0F172A] text-xs font-bold rounded-sm transition-colors uppercase tracking-wider"
            >
              <Twitter className="w-4 h-4 text-[#38BDF8]" />
              <span>트위터 (X)</span>
              <ExternalLink className="w-3 h-3 text-[#94A3B8] ml-auto" />
            </button>

            {/* LinkedIn */}
            <button
              onClick={handleLinkedInShare}
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#0A66C2] hover:bg-[#004182] text-white border border-[#0A66C2] text-xs font-bold rounded-sm transition-colors uppercase tracking-wider"
            >
              <Linkedin className="w-4 h-4 text-white" />
              <span>링크드인</span>
              <ExternalLink className="w-3 h-3 text-white/70 ml-auto" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
