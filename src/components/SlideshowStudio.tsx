import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
  Maximize2,
  Music,
  Palette,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import type { AspectRatio, AudienceId, ReviewData, ThemeId, VideoSettings } from '../types';
import { AUDIENCE_PRESETS, THEMES } from '../data/themes';
import { buildSlides, getCanvasDimensions, renderSlideFrame } from '../engine/canvasRenderer';
import { MusicBoxPlayer } from '../engine/musicBox';
import {
  exportReviewVideo,
  exportShowcaseDemoVideo,
  type ExportProgress,
} from '../engine/videoExporter';

interface Props {
  data: ReviewData;
  settings: VideoSettings;
  onChangeSettings: (next: VideoSettings) => void;
}

export const SlideshowStudio: React.FC<Props> = ({ data, settings, onChangeSettings }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const musicRef = useRef<MusicBoxPlayer | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const slides = useMemo(
    () => buildSlides(data, settings.includeUnanswered, settings.audience),
    [data, settings.includeUnanswered, settings.audience]
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [musicOn, setMusicOn] = useState(false);

  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportedUrl, setExportedUrl] = useState<{ url: string; ext: string } | null>(null);

  // Clamp slide index if slide list shrinks
  useEffect(() => {
    if (slideIdx >= slides.length) {
      setSlideIdx(0);
    }
  }, [slides.length, slideIdx]);

  // Clean up object URLs & music box on unmount
  useEffect(() => {
    return () => {
      musicRef.current?.stop();
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (exportedUrl) {
        URL.revokeObjectURL(exportedUrl.url);
      }
    };
  }, [exportedUrl]);

  // Toggle live music box
  const toggleMusic = () => {
    if (musicOn) {
      musicRef.current?.stop();
      setMusicOn(false);
    } else {
      if (!musicRef.current) {
        musicRef.current = new MusicBoxPlayer();
      }
      musicRef.current.start({ forRecording: false, muteSpeakers: false });
      setMusicOn(true);
    }
  };

  // Interactive animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = getCanvasDimensions(settings.aspectRatio);
    canvas.width = width;
    canvas.height = height;

    let rafId = 0;
    let slideStart = performance.now();
    const globalStart = performance.now();

    const currentSlide = slides[slideIdx] ?? slides[0];
    const durationMs =
      (currentSlide.kind === 'intro'
        ? 3.6
        : currentSlide.kind === 'outro'
          ? 4.5
          : settings.secondsPerSlide) * 1000;

    const loop = (now: number) => {
      const globalSec = (now - globalStart) / 1000;
      let progress = 0.45; // Comfortable mid-slide showcase pose when paused

      if (isPlaying) {
        const elapsed = now - slideStart;
        progress = Math.min(1, elapsed / durationMs);
        if (elapsed >= durationMs) {
          slideStart = now;
          setSlideIdx((prev) => (prev + 1) % slides.length);
          return;
        }
      }

      renderSlideFrame(
        ctx,
        currentSlide,
        data,
        settings.aspectRatio,
        progress,
        globalSec,
        settings.theme
      );
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [slides, slideIdx, data, settings.aspectRatio, settings.secondsPerSlide, settings.theme, isPlaying]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        setSlideIdx((i) => (i + 1) % slides.length);
      } else if (e.key === 'ArrowLeft') {
        setSlideIdx((i) => (i - 1 + slides.length) % slides.length);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slides.length]);

  const handleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void stageRef.current.requestFullscreen();
    }
  };

  const handleExportVideo = async () => {
    setExportError(null);
    if (musicOn) {
      musicRef.current?.stop();
      setMusicOn(false);
    }
    if (exportedUrl) {
      URL.revokeObjectURL(exportedUrl.url);
      setExportedUrl(null);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setExporting(true);
    setExportProgress({
      percent: 0,
      currentSlide: 1,
      totalSlides: slides.length,
      label: '準備星際畫布與紙鶴航道…',
    });

    try {
      const result = await exportReviewVideo(
        data,
        settings,
        (p) => setExportProgress(p),
        controller.signal
      );
      const url = URL.createObjectURL(result.blob);
      setExportedUrl({ url, ext: result.extension });

      // Trigger automatic download
      const a = document.createElement('a');
      a.href = url;
      const ratioTag = settings.aspectRatio === '9:16' ? 'vertical' : 'landscape';
      a.download = `review2026-${settings.theme}-${settings.audience}-${ratioTag}.${result.extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setExportError('已取消影片匯出。');
      } else {
        setExportError(err instanceof Error ? err.message : '影片匯出失敗，請重試。');
      }
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleExportDemo = async () => {
    setExportError(null);
    if (musicOn) {
      musicRef.current?.stop();
      setMusicOn(false);
    }
    if (exportedUrl) {
      URL.revokeObjectURL(exportedUrl.url);
      setExportedUrl(null);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setExporting(true);
    setExportProgress({
      percent: 0,
      currentSlide: 1,
      totalSlides: 8,
      label: '準備錄製 6 風格精華 Demo（約 25 秒）…',
    });

    try {
      const result = await exportShowcaseDemoVideo(
        data,
        settings.aspectRatio,
        (p) => setExportProgress(p),
        controller.signal
      );
      const url = URL.createObjectURL(result.blob);
      setExportedUrl({ url, ext: result.extension });

      const a = document.createElement('a');
      a.href = url;
      a.download = `review2026-6styles-demo.${result.extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setExportError('已取消 Demo 錄製。');
      } else {
        setExportError(err instanceof Error ? err.message : 'Demo 錄製失敗，請重試。');
      }
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancelExport = () => {
    abortRef.current?.abort();
  };

  const totalEstSeconds = Math.round(
    3.2 + 4.0 + (slides.length - 2) * settings.secondsPerSlide
  );
  const currentSlide = slides[slideIdx] ?? slides[0];
  const currentThemeMeta = THEMES.find((t) => t.id === settings.theme) ?? THEMES[0];
  const currentAudienceMeta =
    AUDIENCE_PRESETS.find((a) => a.id === settings.audience) ?? AUDIENCE_PRESETS[0];

  const handleSelectAudience = (audienceId: AudienceId) => {
    const preset = AUDIENCE_PRESETS.find((a) => a.id === audienceId);
    onChangeSettings({
      ...settings,
      audience: audienceId,
      theme: preset ? preset.recommendedTheme : settings.theme,
    });
    setSlideIdx(0);
  };

  const handleSelectTheme = (themeId: ThemeId) => {
    onChangeSettings({ ...settings, theme: themeId });
  };

  return (
    <div className="studio-wrapper">
      {/* Top Row: Audience Presets & 6 Visual Themes */}
      <section className="picker-strip">
        <div className="picker-section">
          <div className="picker-title">
            <Users size={16} className="gold-icon" />
            <span>發佈情境（自動篩選適合題目並推薦風格）</span>
          </div>
          <div className="audience-row">
            {AUDIENCE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`audience-pill ${settings.audience === preset.id ? 'active' : ''}`}
                onClick={() => handleSelectAudience(preset.id)}
                disabled={exporting}
                title={preset.description}
              >
                <strong>{preset.name}</strong>
              </button>
            ))}
          </div>
          <p className="picker-hint">{currentAudienceMeta.description}</p>
        </div>

        <div className="picker-section">
          <div className="picker-title">
            <Palette size={16} className="gold-icon" />
            <span>視覺風格（6 種主題即時切換）</span>
          </div>
          <div className="theme-grid">
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-card ${settings.theme === t.id ? 'active' : ''}`}
                onClick={() => handleSelectTheme(t.id)}
                disabled={exporting}
              >
                <span className="theme-swatch" style={{ background: t.previewBg }}>
                  <span className="theme-dot" style={{ background: t.accentColor }} />
                </span>
                <span className="theme-info">
                  <strong>{t.name}</strong>
                  <small>{t.metaphor}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="studio-layout">
      {/* Live Animated Canvas Stage */}
      <div className="stage-card" ref={stageRef}>
        <div
          className={`canvas-frame ${settings.aspectRatio === '9:16' ? 'ratio-9-16' : 'ratio-16-9'}`}
        >
          <canvas ref={canvasRef} className="story-canvas" />
        </div>

        {/* Playback Controls */}
        <div className="player-bar">
          <div className="player-controls-left">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
              title="上一顆星球 (←)"
            >
              <SkipBack size={18} />
            </button>
            <button
              type="button"
              className="icon-btn primary-circle"
              onClick={() => setIsPlaying((p) => !p)}
              title={isPlaying ? '暫停 (Space)' : '播放 (Space)'}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
              title="下一顆星球 (→)"
            >
              <SkipForward size={18} />
            </button>
            <button
              type="button"
              className={`icon-btn ${musicOn ? 'active-gold' : ''}`}
              onClick={toggleMusic}
              title={musicOn ? '關閉音樂盒配樂' : '開啟星空音樂盒配樂'}
            >
              {musicOn ? <Music size={18} /> : <VolumeX size={18} />}
            </button>
          </div>

          <div className="slide-scrubber">
            <span className="slide-label">
              {currentSlide.kind === 'intro'
                ? 'B-612 啟航封面'
                : currentSlide.kind === 'outro'
                  ? '星海終章'
                  : `${currentSlide.question?.planetCode} · ${currentSlide.question?.planetTitle}`}
            </span>
            <input
              type="range"
              min={0}
              max={Math.max(0, slides.length - 1)}
              value={slideIdx}
              onChange={(e) => setSlideIdx(Number(e.target.value))}
              aria-label="切換星球投影片"
            />
            <span className="slide-counter">
              {slideIdx + 1} / {slides.length}
            </span>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={handleFullscreen}
            title="全螢幕投影片播放"
          >
            <Maximize2 size={18} />
          </button>
        </div>
      </div>

      {/* Export & Style Settings Panel */}
      <aside className="export-panel">
        <div className="panel-header">
          <Film size={20} className="gold-icon" />
          <h3>影片 ＆ 投影片設定</h3>
        </div>

        <div className="setting-group">
          <label>畫面比例</label>
          <div className="segmented-control">
            {(['16:9', '9:16'] as AspectRatio[]).map((ratio) => (
              <button
                key={ratio}
                type="button"
                className={settings.aspectRatio === ratio ? 'active' : ''}
                onClick={() => onChangeSettings({ ...settings, aspectRatio: ratio })}
                disabled={exporting}
              >
                {ratio === '16:9' ? '16:9 橫式 (YouTube / 投影片)' : '9:16 直式 (Reels / Shorts)'}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-group">
          <label>每顆星球停留秒數：{settings.secondsPerSlide} 秒</label>
          <div className="segmented-control">
            {[3.5, 4.5, 6].map((sec) => (
              <button
                key={sec}
                type="button"
                className={settings.secondsPerSlide === sec ? 'active' : ''}
                onClick={() => onChangeSettings({ ...settings, secondsPerSlide: sec })}
                disabled={exporting}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        <div className="setting-group toggle-row">
          <label htmlFor="toggle-unanswered">包含尚未填寫的星球</label>
          <input
            id="toggle-unanswered"
            type="checkbox"
            checked={settings.includeUnanswered}
            onChange={(e) =>
              onChangeSettings({ ...settings, includeUnanswered: e.target.checked })
            }
            disabled={exporting}
          />
        </div>

        <div className="setting-group toggle-row">
          <label htmlFor="toggle-bgm">匯出影片加入星空音樂盒配樂</label>
          <input
            id="toggle-bgm"
            type="checkbox"
            checked={settings.enableMusic}
            onChange={(e) => onChangeSettings({ ...settings, enableMusic: e.target.checked })}
            disabled={exporting}
          />
        </div>

        <div className="export-summary">
          <div>
            <span>目前風格</span>
            <strong>{currentThemeMeta.shortName}</strong>
          </div>
          <div>
            <span>包含題數</span>
            <strong>{slides.length - 2} 題（含首尾共 {slides.length} 幕）</strong>
          </div>
          <div>
            <span>預估影片長度</span>
            <strong>
              約 {Math.floor(totalEstSeconds / 60)} 分 {totalEstSeconds % 60} 秒
            </strong>
          </div>
        </div>

        {!exporting ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button type="button" className="btn-gold-large" onClick={handleExportVideo}>
              <Download size={19} />
              生成並下載 2026 回顧影片
            </button>
            <button type="button" className="btn-outline-gold" onClick={handleExportDemo}>
              <Film size={16} />
              匯出 6 風格精華 Demo (25秒)
            </button>
          </div>
        ) : (
          <div className="export-progress-box">
            <div className="progress-top">
              <span>{exportProgress?.label ?? '錄製中…'}</span>
              <strong>{exportProgress?.percent ?? 0}%</strong>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${exportProgress?.percent ?? 0}%` }}
              />
            </div>
            <p className="progress-hint">
              全程於你的瀏覽器內本地算圖錄製，請保持此分頁開啟直到完成。
            </p>
            <button type="button" className="btn-ghost-danger" onClick={handleCancelExport}>
              <X size={15} /> 取消錄製
            </button>
          </div>
        )}

        {exportError && <p className="error-banner">{exportError}</p>}

        {exportedUrl && !exporting && (
          <div className="export-done-box">
            <p>影片已生成並自動開始下載！</p>
            <a
              href={exportedUrl.url}
              download={`review2026-little-prince.${exportedUrl.ext}`}
              className="btn-outline-gold"
            >
              <Download size={16} /> 重新下載 (.{exportedUrl.ext})
            </a>
          </div>
        )}

        <p className="privacy-footnote">
          安全聲明：所有文字與影片皆在你的裝置瀏覽器內本地產生，不會上傳至任何雲端伺服器。
        </p>
      </aside>
      </div>
    </div>
  );
};
