import type { ReviewData, VideoSettings } from '../types';
import { buildSlides, getCanvasDimensions, renderSlideFrame } from './canvasRenderer';
import { MusicBoxPlayer } from './musicBox';

export interface ExportProgress {
  percent: number;
  currentSlide: number;
  totalSlides: number;
  label: string;
}

export interface ExportResult {
  blob: Blob;
  mimeType: string;
  extension: string;
}

function pickSupportedMimeType(): { mimeType: string; extension: string } {
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];

  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

export async function exportReviewVideo(
  data: ReviewData,
  settings: VideoSettings,
  onProgress: (p: ExportProgress) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('目前的瀏覽器不支援 MediaRecorder 影片錄製功能，建議使用最新版 Chrome、Edge 或 Safari。');
  }

  const slides = buildSlides(data, settings.includeUnanswered, settings.audience);
  const { width, height } = getCanvasDimensions(settings.aspectRatio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('無法初始化 Canvas 2D 繪圖環境。');
  }

  const fps = 30;
  const videoStream = canvas.captureStream(fps);
  const musicBox = new MusicBoxPlayer();
  let combinedStream: MediaStream = videoStream;

  if (settings.enableMusic) {
    const audioStream = musicBox.start({ forRecording: true, muteSpeakers: true });
    if (audioStream) {
      combinedStream = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...audioStream.getAudioTracks(),
      ]);
    }
  }

  const { mimeType, extension } = pickSupportedMimeType();
  const chunks: BlobPart[] = [];

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: settings.aspectRatio === '9:16' ? 5_500_000 : 6_500_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  const stopPromise = new Promise<ExportResult>((resolve, reject) => {
    recorder.onstop = () => {
      musicBox.stop();
      videoStream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: mimeType });
      resolve({ blob, mimeType, extension });
    };
    recorder.onerror = () => {
      musicBox.stop();
      videoStream.getTracks().forEach((t) => t.stop());
      reject(new Error('影片錄製過程發生錯誤，請重試。'));
    };
  });

  const introDuration = 3.2;
  const outroDuration = 4.0;
  const slideDurations = slides.map((s) =>
    s.kind === 'intro' ? introDuration : s.kind === 'outro' ? outroDuration : settings.secondsPerSlide
  );
  const totalDuration = slideDurations.reduce((sum, d) => sum + d, 0);

  // Render first frame before starting recorder so frame 0 is never black
  renderSlideFrame(ctx, slides[0], data, settings.aspectRatio, 0, 0, settings.theme);
  recorder.start(250);

  const startMs = performance.now();

  await new Promise<void>((resolve, reject) => {
    const tick = () => {
      if (signal?.aborted) {
        if (recorder.state !== 'inactive') {
          recorder.stop();
        }
        musicBox.stop();
        reject(new DOMException('已取消影片匯出', 'AbortError'));
        return;
      }

      const elapsedSec = (performance.now() - startMs) / 1000;
      if (elapsedSec >= totalDuration) {
        onProgress({
          percent: 100,
          currentSlide: slides.length,
          totalSlides: slides.length,
          label: '正在封裝影片檔案…',
        });
        resolve();
        return;
      }

      // Locate current slide
      let acc = 0;
      let slideIdx = 0;
      for (let i = 0; i < slides.length; i++) {
        if (elapsedSec < acc + slideDurations[i]) {
          slideIdx = i;
          break;
        }
        acc += slideDurations[i];
      }

      const current = slides[slideIdx];
      const localProgress = Math.min(1, Math.max(0, (elapsedSec - acc) / slideDurations[slideIdx]));
      renderSlideFrame(ctx, current, data, settings.aspectRatio, localProgress, elapsedSec, settings.theme);

      const label =
        current.kind === 'intro'
          ? '正在繪製啟航封面 B-612…'
          : current.kind === 'outro'
            ? '正在繪製星海終章…'
            : `正在錄製 ${current.question?.planetCode} ${current.question?.planetTitle} (${current.questionOrder}/${current.totalQuestions})`;

      onProgress({
        percent: Math.min(99, Math.round((elapsedSec / totalDuration) * 100)),
        currentSlide: slideIdx + 1,
        totalSlides: slides.length,
        label,
      });

      window.setTimeout(tick, Math.round(1000 / fps));
    };

    tick();
  });

  if (recorder.state !== 'inactive') {
    recorder.stop();
  }

  return stopPromise;
}

export async function exportShowcaseDemoVideo(
  data: ReviewData,
  aspectRatio: VideoSettings['aspectRatio'],
  onProgress: (p: ExportProgress) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('目前的瀏覽器不支援 MediaRecorder 影片錄製功能。');
  }

  const showcasePlan: Array<{
    theme: VideoSettings['theme'];
    label: string;
    slideIndex: number;
    duration: number;
  }> = [
    { theme: 'little-prince', label: '小王子 · 星際航行 (封面)', slideIndex: 0, duration: 3.0 },
    { theme: 'little-prince', label: '小王子 · 兩隻紙鶴飛越星球', slideIndex: 1, duration: 3.4 },
    { theme: 'world-travel', label: '環遊世界 · 登機證日誌', slideIndex: 5, duration: 3.2 },
    { theme: 'taiwan-tour', label: '環島台灣 · 鐵道明信片', slideIndex: 8, duration: 3.2 },
    { theme: 'photo-album', label: '拍立得時光 · 翻頁相簿', slideIndex: 22, duration: 3.2 },
    { theme: 'music-playlist', label: '2026 原聲帶 · 播放清單', slideIndex: 17, duration: 3.2 },
    { theme: 'linkedin-career', label: '職場年報 · LinkedIn 履歷軸', slideIndex: 39, duration: 3.2 },
    { theme: 'little-prince', label: '小王子 · 2026 星海終章', slideIndex: 41, duration: 3.2 },
  ];

  const allSlides = buildSlides(data, true, 'all');
  const { width, height } = getCanvasDimensions(aspectRatio);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('無法初始化 Canvas 2D 繪圖環境。');

  const fps = 30;
  const videoStream = canvas.captureStream(fps);
  const musicBox = new MusicBoxPlayer();
  let combinedStream: MediaStream = videoStream;

  const audioStream = musicBox.start({ forRecording: true, muteSpeakers: true });
  if (audioStream) {
    combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks(),
    ]);
  }

  const { mimeType, extension } = pickSupportedMimeType();
  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 6_500_000,
  });

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<ExportResult>((resolve, reject) => {
    recorder.onstop = () => {
      musicBox.stop();
      videoStream.getTracks().forEach((t) => t.stop());
      resolve({ blob: new Blob(chunks, { type: mimeType }), mimeType, extension });
    };
    recorder.onerror = () => {
      musicBox.stop();
      videoStream.getTracks().forEach((t) => t.stop());
      reject(new Error('Demo 影片錄製失敗'));
    };
  });

  const totalDuration = showcasePlan.reduce((s, p) => s + p.duration, 0);
  renderSlideFrame(ctx, allSlides[0], data, aspectRatio, 0, 0, 'little-prince');
  recorder.start(250);

  const startMs = performance.now();

  await new Promise<void>((resolve, reject) => {
    const tick = () => {
      if (signal?.aborted) {
        if (recorder.state !== 'inactive') recorder.stop();
        musicBox.stop();
        reject(new DOMException('已取消', 'AbortError'));
        return;
      }

      const elapsedSec = (performance.now() - startMs) / 1000;
      if (elapsedSec >= totalDuration) {
        onProgress({
          percent: 100,
          currentSlide: showcasePlan.length,
          totalSlides: showcasePlan.length,
          label: '正在封裝 6 風格精華 Demo 影片…',
        });
        resolve();
        return;
      }

      let acc = 0;
      let idx = 0;
      for (let i = 0; i < showcasePlan.length; i++) {
        if (elapsedSec < acc + showcasePlan[i].duration) {
          idx = i;
          break;
        }
        acc += showcasePlan[i].duration;
      }

      const step = showcasePlan[idx];
      const slide = allSlides[Math.min(step.slideIndex, allSlides.length - 1)];
      const localProgress = Math.min(1, Math.max(0, (elapsedSec - acc) / step.duration));
      renderSlideFrame(ctx, slide, data, aspectRatio, localProgress, elapsedSec, step.theme);

      onProgress({
        percent: Math.min(99, Math.round((elapsedSec / totalDuration) * 100)),
        currentSlide: idx + 1,
        totalSlides: showcasePlan.length,
        label: `錄製 Demo：${step.label}`,
      });

      window.setTimeout(tick, Math.round(1000 / fps));
    };

    tick();
  });

  if (recorder.state !== 'inactive') recorder.stop();
  return stopPromise;
}
