/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Preview } from './components/Preview';
import { AppState } from './types';

export default function App() {
  const [state, setState] = useState<AppState>({
    apiKey: '',
    model: 'gpt-5.6-sol',
    postType: 'single',
    aspectRatio: '1:1',
    imageSize: '1K',
    topic: '',
    tone: 'Minimalist & Modern',
    extraPrompt: '',
    brandAnalysis: '',
    brandLogo: null,
    generatedImages: [],
    generatedCaption: '',
    isGenerating: false,
    carouselCount: 3,
  });

  const updateState = (updates: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="flex h-screen bg-neutral-50 font-sans text-neutral-900 overflow-hidden">
      <Sidebar state={state} updateState={updateState} />
      <Preview state={state} />
    </div>
  );
}
