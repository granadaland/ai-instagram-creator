import React, { useRef, useState } from 'react';
import { Settings, Image as ImageIcon, Sparkles, Upload, Loader2, Layout, LayoutTemplate } from 'lucide-react';
import { AppState } from '../types';

interface SidebarProps {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
}

export function Sidebar({ state, updateState }: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzingLogo, setAnalyzingLogo] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      updateState({ brandLogo: base64 });
      
      setAnalyzingLogo(true);
      try {
        const res = await fetch('/api/analyze-brand', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64, mimeType: file.type })
        });
        const data = await res.json();
        if (data.analysis) {
          updateState({ brandAnalysis: data.analysis });
        }
      } catch (err) {
        console.error('Failed to analyze logo', err);
      } finally {
        setAnalyzingLogo(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!state.apiKey) {
      alert("Please enter your Geraikita API Key");
      return;
    }
    if (!state.topic) {
      alert("Please enter a topic or concept");
      return;
    }

    updateState({ isGenerating: true, generatedImages: [], generatedCaption: '' });

    try {
      // 1. Generate Caption & Content Strategy via Geraikita
      const systemPrompt = `You are an expert Instagram content creator, graphic designer, and copywriter.
Create a highly engaging, professional caption and visual description based on the following:
Topic: ${state.topic}
Tone & Style: ${state.tone}
Post Type: ${state.postType} ${state.postType === 'carousel' ? `(${state.carouselCount} slides)` : ''}
Additional Instructions: ${state.extraPrompt}
Brand Identity: ${state.brandAnalysis || 'None provided. Use a clean, modern aesthetic.'}

Output format:
CAPTION: <The instagram caption with emojis and hashtags>
VISUAL_PROMPT: <A highly detailed image generation prompt focusing on minimal, modern layout, rule of thirds, aesthetic colors matching the brand identity if provided, and professional lighting.>`;

      const textRes = await fetch('/api/proxy/geraikita', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: state.apiKey,
          model: state.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Generate the content now.' }
          ]
        })
      });
      
      if (!textRes.ok) throw new Error("Failed to generate text content");
      const textData = await textRes.json();
      const content = textData.choices?.[0]?.message?.content || '';
      
      // Extract caption and visual prompt
      const captionMatch = content.match(/CAPTION:([\s\S]*?)VISUAL_PROMPT:/);
      const promptMatch = content.match(/VISUAL_PROMPT:([\s\S]*)/);
      
      const caption = captionMatch ? captionMatch[1].trim() : content;
      const visualPrompt = promptMatch ? promptMatch[1].trim() : state.topic;

      updateState({ generatedCaption: caption });

      // 2. Generate Image(s) via Gemini
      const numImages = state.postType === 'carousel' ? state.carouselCount : 1;
      const images: string[] = [];

      for (let i = 0; i < numImages; i++) {
        // We vary the prompt slightly for carousel slides to get different images
        const slidePrompt = state.postType === 'carousel' 
          ? `${visualPrompt}. This is slide ${i + 1} of a carousel. Maintain strict visual consistency.`
          : visualPrompt;

        const imgRes = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: slidePrompt,
            aspectRatio: state.aspectRatio,
            imageSize: state.imageSize
          })
        });

        if (imgRes.ok) {
          const imgData = await imgRes.json();
          if (imgData.images && imgData.images.length > 0) {
            images.push(imgData.images[0]);
            updateState({ generatedImages: [...images] });
          }
        }
      }

    } catch (err: any) {
      console.error(err);
      alert('Error generating content: ' + err.message);
    } finally {
      updateState({ isGenerating: false });
    }
  };

  return (
    <div className="w-80 h-full bg-white border-r border-[#E9ECEF] flex flex-col overflow-y-auto">
      <div className="p-5 space-y-6 flex-1">
        
        {/* API Settings */}
        <div className="bg-[#F8F9FA] border border-[#E9ECEF] p-4 rounded-sm">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2 block">
            AI Engine Settings
          </label>
          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-bold text-zinc-500 block mb-1">GERAIKITA API KEY</label>
              <input 
                type="password" 
                value={state.apiKey}
                onChange={(e) => updateState({ apiKey: e.target.value })}
                className="w-full text-xs bg-white border border-[#DEE2E6] px-2 py-1.5 rounded-sm outline-none focus:border-black"
                placeholder="gk-xxxxxxxx..."
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-zinc-500 block mb-1">MODEL</label>
              <select 
                value={state.model}
                onChange={(e) => updateState({ model: e.target.value })}
                className="w-full text-xs bg-white border border-[#DEE2E6] px-1 py-1.5 rounded-sm outline-none"
              >
                <option value="gpt-5.6-sol">gpt-5.6-sol</option>
                <option value="gpt-4o">gpt-4o</option>
                <option value="claude-3-5-sonnet">claude-3-5-sonnet</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Settings */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block">
            Post Format
          </label>
          
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              onClick={() => updateState({ postType: 'single' })}
              className={`flex flex-col items-center gap-2 p-3 rounded-sm ${state.postType === 'single' ? 'border-2 border-black bg-white' : 'border border-[#DEE2E6] bg-zinc-50 opacity-60'}`}
            >
              <div className={`w-6 h-6 border-2 ${state.postType === 'single' ? 'border-black bg-zinc-100' : 'border-zinc-400 bg-white'}`}></div>
              <span className="text-[10px] font-bold">SINGLE</span>
            </button>
            <button
              onClick={() => updateState({ postType: 'carousel' })}
              className={`flex flex-col items-center gap-2 p-3 rounded-sm ${state.postType === 'carousel' ? 'border-2 border-black bg-white' : 'border border-[#DEE2E6] bg-zinc-50 opacity-60'}`}
            >
              <div className="flex gap-0.5">
                <div className={`w-4 h-6 border ${state.postType === 'carousel' ? 'border-black bg-zinc-100' : 'border-zinc-400 bg-white'}`}></div>
                <div className={`w-4 h-6 border ${state.postType === 'carousel' ? 'border-black bg-zinc-100' : 'border-zinc-400 bg-white'}`}></div>
              </div>
              <span className="text-[10px] font-bold">CAROUSEL</span>
            </button>
          </div>

          {state.postType === 'carousel' && (
            <div className="mb-4">
              <label className="text-[9px] font-bold text-zinc-500 block mb-1">SLIDES COUNT ({state.carouselCount})</label>
              <input 
                type="range" min="2" max="10" 
                value={state.carouselCount}
                onChange={(e) => updateState({ carouselCount: parseInt(e.target.value) })}
                className="w-full accent-black"
              />
            </div>
          )}

          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block mt-4">
            Aspect Ratio
          </label>
          <div className="grid grid-cols-4 gap-1">
            {['1:1', '4:5', '3:4', '9:16'].map(ratio => (
              <button 
                key={ratio}
                onClick={() => updateState({ aspectRatio: ratio })}
                className={`py-2 text-[9px] font-bold rounded-sm ${state.aspectRatio === ratio ? 'border border-black bg-zinc-900 text-white' : 'border border-[#DEE2E6] text-[#1A1C1E]'}`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block mt-4">
            Quality
          </label>
          <select 
            value={state.imageSize}
            onChange={(e) => updateState({ imageSize: e.target.value })}
            className="w-full text-xs bg-white border border-[#DEE2E6] px-2 py-1.5 rounded-sm outline-none"
          >
            <option value="1K">1K Standard</option>
            <option value="2K">2K High</option>
            <option value="4K">4K Ultra</option>
          </select>
        </div>

        {/* Brand & Style */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block">
            Aesthetic Concept
          </label>
          <select 
            value={state.tone}
            onChange={(e) => updateState({ tone: e.target.value })}
            className="w-full text-xs bg-white border border-[#DEE2E6] px-2 py-2 rounded-sm outline-none mb-4"
          >
            <option>Minimalist Nordic</option>
            <option>Editorial High-Fashion</option>
            <option>Street Brutalism</option>
            <option>Playful & Vibrant</option>
            <option>Elegant & Luxury</option>
          </select>

          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block">
            Brand Assets
          </label>
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleLogoUpload}
          />
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#DEE2E6] rounded-sm p-4 text-center cursor-pointer hover:bg-zinc-50"
          >
            {state.brandLogo ? (
              <img src={state.brandLogo} alt="Logo" className="h-10 object-contain mx-auto mb-2" />
            ) : (
              <div className="text-[10px] font-medium text-zinc-500 mb-1">Upload Brand Logo</div>
            )}
            <div className="text-[8px] text-zinc-400 uppercase font-bold tracking-tighter">
              {state.brandLogo ? 'Change Logo' : 'AI will sync colors & tone'}
            </div>
          </div>
          {analyzingLogo && <p className="text-[9px] text-blue-600 font-bold uppercase mt-2 animate-pulse">Analyzing identity...</p>}
          {state.brandAnalysis && !analyzingLogo && (
            <p className="text-[9px] text-green-600 mt-2 leading-relaxed bg-green-50 p-2 rounded-sm font-medium">
              Detected: {state.brandAnalysis.substring(0, 80)}...
            </p>
          )}
        </div>

        {/* Prompt */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-3 block">
            Creation Prompt
          </label>
          <input 
            type="text" 
            value={state.topic}
            onChange={(e) => updateState({ topic: e.target.value })}
            className="w-full text-xs border border-[#DEE2E6] p-2 rounded-sm outline-none focus:border-black mb-2"
            placeholder="Topic (e.g. 5 Tips for Productivity)"
          />
          <textarea 
            value={state.extraPrompt}
            onChange={(e) => updateState({ extraPrompt: e.target.value })}
            className="w-full text-xs border border-[#DEE2E6] p-3 rounded-sm h-20 resize-none focus:border-black outline-none leading-relaxed"
            placeholder="Extra details (e.g. include CTA...)"
          />
        </div>

      </div>

      <div className="p-4 border-t border-[#E9ECEF] bg-white">
        <button
          onClick={handleGenerate}
          disabled={state.isGenerating || analyzingLogo}
          className="w-full bg-blue-600 text-white font-bold py-3 rounded-sm text-xs uppercase tracking-widest shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
        >
          {state.isGenerating ? (
            <><Loader2 className="w-4 h-4 animate-spin mr-2" /> GENERATING...</>
          ) : (
            'GENERATE VISUALS'
          )}
        </button>
      </div>
    </div>
  );
}
