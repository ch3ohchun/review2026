import React, { useEffect, useState } from 'react';
import { BookOpen, Film, ShieldCheck, Sparkles } from 'lucide-react';
import type { ReviewData, VideoSettings } from './types';
import { loadReviewData, saveReviewData } from './utils/storage';
import { QuestionEditor } from './components/QuestionEditor';
import { SlideshowStudio } from './components/SlideshowStudio';

type ActiveTab = 'edit' | 'studio';

export const App: React.FC = () => {
  const [tab, setTab] = useState<ActiveTab>('edit');
  const [data, setData] = useState<ReviewData>(() => loadReviewData());
  const [settings, setSettings] = useState<VideoSettings>({
    theme: 'little-prince',
    audience: 'all',
    aspectRatio: '16:9',
    secondsPerSlide: 4.5,
    includeUnanswered: false,
    enableMusic: true,
  });

  // Auto-save locally in browser whenever data changes
  useEffect(() => {
    saveReviewData(data);
  }, [data]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand-row">
          <div className="brand-title-group">
            <div className="brand-eyebrow">
              <Sparkles size={14} className="gold-icon" />
              <span>STEPH ANGO · 40 QUESTIONS YEAR-END REVIEW</span>
            </div>
            <h1>Review 2026 · 年度回顧影片生成器</h1>
            <p className="brand-desc">
              不用寫長文，每題一句話就好。填寫一次 Steph Ango 的 40 個問題，一鍵切換 6 種動畫風格與 5 種發佈情境（給朋友、愛人、家人或工作社群）。
            </p>
          </div>

          <div className="privacy-badge" title="所有資料僅存於你的瀏覽器 localStorage，不經由任何伺服器傳輸">
            <ShieldCheck size={16} />
            <span>100% 本地運算 · 資料絕不上傳</span>
          </div>
        </div>

        <nav className="main-tabs" aria-label="主要功能切換">
          <button
            type="button"
            className={`tab-btn ${tab === 'edit' ? 'active' : ''}`}
            onClick={() => setTab('edit')}
          >
            <BookOpen size={17} />
            <span>1. 填寫 40 顆星球</span>
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'studio' ? 'active' : ''}`}
            onClick={() => setTab('studio')}
          >
            <Film size={17} />
            <span>2. 多風格投影片 ＆ 影片匯出</span>
          </button>
        </nav>
      </header>

      <main className="main-content">
        {tab === 'edit' ? (
          <QuestionEditor
            data={data}
            onChange={setData}
            onGoToStudio={() => setTab('studio')}
          />
        ) : (
          <SlideshowStudio
            data={data}
            settings={settings}
            onChangeSettings={setSettings}
          />
        )}
      </main>

      <footer className="site-footer">
        <p>
          提問靈感源自 Obsidian 執行長{' '}
          <a
            href="https://stephango.com/40-questions"
            target="_blank"
            rel="noopener noreferrer"
          >
            Steph Ango 的 40 個年度問題
          </a>
          ・零追蹤、零後端、純靜態開源部署於 Cloudflare Pages
        </p>
      </footer>
    </div>
  );
};
