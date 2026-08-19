import React from 'react';
import { Download, Copy, Share2, Instagram, ChevronRight, ChevronLeft } from 'lucide-react';
import { AppState } from '../types';

interface PreviewProps {
  state: AppState;
}

export function Preview({ state }: PreviewProps) {
  const [currentSlide, setCurrentSlide] = React.useState(0);

  const getAspectRatioClass = () => {
    switch(state.aspectRatio) {
      case '1:1': return 'aspect-square';
      case '4:5': return 'aspect-[4/5]';
      case '3:4': return 'aspect-[3/4]';
      case '9:16': return 'aspect-[9/16]';
      default: return 'aspect-square';
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(state.generatedCaption);
    alert('Caption copied to clipboard!');
  };

  const downloadImage = (url: string, index: number) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `insta-post-${index + 1}.png`;
    a.click();
  };

  if (!state.generatedImages.length && !state.isGenerating && !state.generatedCaption) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-neutral-100 p-8">
        <div className="w-24 h-24 bg-white rounded-2xl shadow-sm border border-neutral-200 flex items-center justify-center mb-6">
          <Instagram className="w-10 h-10 text-neutral-300" />
        </div>
        <h2 className="text-xl font-semibold text-neutral-800 mb-2">Ready to create magic</h2>
        <p className="text-neutral-500 text-center max-w-md">
          Configure your post in the sidebar, set your brand identity, and let AI design a professional, aesthetic Instagram feed for you.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#F1F3F5] p-8 relative overflow-y-auto">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
      <div className="relative max-w-5xl mx-auto w-full flex-1 flex flex-col lg:flex-row gap-8">
        
        {/* Visual Preview */}
        <div className="flex-1 flex flex-col items-center justify-start">
          <div className="w-full max-w-[400px]">
            {/* Phone Mockup Wrapper -> Geometric Sharp Card */}
            <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col relative overflow-hidden group">
              <div className="h-12 border-b border-[#F1F3F5] flex items-center px-4 justify-between bg-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-sm bg-gradient-to-tr from-zinc-200 to-zinc-400 p-[1px]">
                    <div className="w-full h-full bg-white rounded-sm flex items-center justify-center overflow-hidden">
                      {state.brandLogo ? <img src={state.brandLogo} alt="Avatar" className="w-full h-full object-cover" /> : <div className="w-3 h-3 bg-black"></div>}
                    </div>
                  </div>
                  <div className="font-bold text-xs uppercase tracking-widest">Brand Aura</div>
                </div>
              </div>

              {/* Image Carousel / Single */}
              <div className={`w-full bg-[#E9ECEF] relative ${getAspectRatioClass()} flex items-center justify-center overflow-hidden`}>
                {state.isGenerating ? (
                   <div className="flex flex-col items-center animate-pulse">
                     <div className="w-8 h-8 border-2 border-zinc-300 mb-2 rotate-45"></div>
                     <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Synthesizing...</span>
                   </div>
                ) : state.generatedImages.length > 0 ? (
                  <>
                    <img src={state.generatedImages[currentSlide]} alt="Generated" className="w-full h-full object-cover" />
                    
                    {state.postType === 'carousel' && state.generatedImages.length > 1 && (
                      <div className="absolute top-4 right-4 bg-black text-white text-[10px] px-3 py-1 font-bold uppercase tracking-widest">
                        {currentSlide + 1} / {state.generatedImages.length}
                      </div>
                    )}

                    {state.postType === 'carousel' && state.generatedImages.length > 1 && (
                      <>
                        <button 
                          onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                          className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white flex items-center justify-center shadow-sm disabled:opacity-0 transition-opacity rounded-sm border border-[#E9ECEF]"
                          disabled={currentSlide === 0}
                        >
                          <ChevronLeft className="w-5 h-5 text-neutral-800" />
                        </button>
                        <button 
                          onClick={() => setCurrentSlide(prev => Math.min(state.generatedImages.length - 1, prev + 1))}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white flex items-center justify-center shadow-sm disabled:opacity-0 transition-opacity rounded-sm border border-[#E9ECEF]"
                          disabled={currentSlide === state.generatedImages.length - 1}
                        >
                          <ChevronRight className="w-5 h-5 text-neutral-800" />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Canvas</span>
                )}
              </div>

              {/* Actions & Caption Preview */}
              <div className="pt-4 px-4 pb-4 border-t border-[#F1F3F5]">
                <div className="flex items-center gap-4 mb-3 text-[#1A1C1E]">
                  <HeartIcon />
                  <MessageCircleIcon />
                  <SendIcon />
                  <BookmarkIcon className="ml-auto" />
                </div>
                {state.isGenerating ? (
                  <div className="space-y-2 animate-pulse mt-4">
                    <div className="h-2 bg-zinc-200 w-3/4"></div>
                    <div className="h-2 bg-zinc-200 w-full"></div>
                    <div className="h-2 bg-zinc-200 w-5/6"></div>
                  </div>
                ) : state.generatedCaption && (
                  <div className="text-[11px] text-[#1A1C1E] leading-relaxed max-h-32 overflow-y-auto whitespace-pre-wrap font-sans">
                    <span className="font-bold mr-2 uppercase text-[10px] tracking-wide">Brand Aura</span>
                    {state.generatedCaption}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Export & Details */}
        <div className="flex-1 flex flex-col gap-6 max-w-sm">
          {!state.isGenerating && state.generatedImages.length > 0 && (
            <div className="bg-[#F8F9FA] p-5 border border-[#E9ECEF] rounded-sm">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block">Export Assets</label>
              <div className="space-y-3">
                <button 
                  onClick={() => downloadImage(state.generatedImages[currentSlide], currentSlide)}
                  className="w-full flex items-center justify-center gap-2 bg-black text-white py-2.5 rounded-sm hover:bg-zinc-800 transition-colors font-bold text-[10px] uppercase tracking-widest"
                >
                  <Download className="w-4 h-4" /> Download Slide {currentSlide + 1}
                </button>
                {state.generatedImages.length > 1 && (
                  <button 
                    onClick={() => {
                      state.generatedImages.forEach((img, i) => downloadImage(img, i));
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-white border border-[#DEE2E6] text-black py-2.5 rounded-sm hover:bg-zinc-50 transition-colors font-bold text-[10px] uppercase tracking-widest"
                  >
                    <Download className="w-4 h-4" /> Download All Slides
                  </button>
                )}
              </div>
            </div>
          )}

          {!state.isGenerating && state.generatedCaption && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 block">Generated Caption</label>
              </div>
              <div className="bg-zinc-50 border border-[#DEE2E6] p-4 rounded-sm text-xs italic leading-relaxed text-zinc-600 relative h-64 overflow-y-auto">
                {state.generatedCaption}
                <div className="mt-4 flex gap-4 border-t border-[#DEE2E6] pt-3">
                  <button 
                    onClick={copyToClipboard}
                    className="text-[9px] font-bold uppercase text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy Text
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}

// Simple Icon SVGs to keep dependencies light
const HeartIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
);
const MessageCircleIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
);
const SendIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
);
const BookmarkIcon = ({className}: {className?: string}) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
);
