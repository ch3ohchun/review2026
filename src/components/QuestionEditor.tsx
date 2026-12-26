import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Sparkles,
  Trash2,
  Upload,
  Play,
} from 'lucide-react';
import type { ReviewData } from '../types';
import { QUESTIONS, SAMPLE_ANSWERS } from '../data/questions';
import { exportReviewJson, importReviewJson } from '../utils/storage';

interface Props {
  data: ReviewData;
  onChange: (next: ReviewData) => void;
  onGoToStudio: () => void;
}

const CATEGORIES = [
  '全部',
  '探索與起點',
  '情感與人事',
  '記憶與時刻',
  '成長與挑戰',
  '生活與日常',
  '文化與品味',
  '內心與收穫',
  '世界與視角',
  '終章',
];

export const QuestionEditor: React.FC<Props> = ({ data, onChange, onGoToStudio }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const answeredCount = QUESTIONS.filter((q) => (data.answers[q.id] ?? '').trim().length > 0).length;

  const filteredQuestions = QUESTIONS.filter((q) => {
    if (selectedCategory !== '全部' && q.category !== selectedCategory) return false;
    if (onlyUnanswered && (data.answers[q.id] ?? '').trim().length > 0) return false;
    return true;
  });

  const handleAnswerChange = (id: number, value: string) => {
    onChange({
      ...data,
      answers: {
        ...data.answers,
        [id]: value.slice(0, 200),
      },
    });
  };

  const handleLoadSample = () => {
    onChange({
      ...data,
      authorName: data.authorName || '旅人小王子',
      answers: { ...SAMPLE_ANSWERS },
    });
    setNotice('已填入 40 題示範回答！你現在可以直接前往「星空投影片 ＆ 影片匯出」預覽效果。');
  };

  const handleClearAll = () => {
    if (answeredCount > 0 && !window.confirm('確定要清空所有已填寫的回答嗎？建議先匯出 JSON 備份。')) {
      return;
    }
    onChange({
      ...data,
      answers: {},
    });
    setNotice('已清空所有回答。');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await importReviewJson(file);
      onChange(imported);
      setNotice('成功匯入 JSON 備份檔！');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : '匯入失敗，請檢查檔案格式。');
    }
  };

  return (
    <div className="editor-container">
      {/* Top Profile & Actions Card */}
      <section className="hero-meta-card">
        <div className="meta-fields">
          <div className="field-block">
            <label htmlFor="author-name">星際旅人署名（選填，顯示於片頭與片尾）</label>
            <input
              id="author-name"
              type="text"
              maxLength={40}
              placeholder="例如：小王子、Chun、你的名字或暱稱"
              value={data.authorName}
              onChange={(e) => onChange({ ...data, authorName: e.target.value })}
            />
          </div>
          <div className="field-block">
            <label htmlFor="subtitle-input">封面副標題</label>
            <input
              id="subtitle-input"
              type="text"
              maxLength={60}
              placeholder="四十顆星球的年度航行"
              value={data.subtitle}
              onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            />
          </div>
        </div>

        <div className="editor-toolbar">
          <div className="progress-pill">
            <CheckCircle2 size={16} className="gold-icon" />
            <span>
              已完成 <strong>{answeredCount}</strong> / 40 顆星球
            </span>
          </div>

          <div className="toolbar-actions">
            <button type="button" className="btn-secondary" onClick={handleLoadSample}>
              <Sparkles size={15} /> 載入範例體驗
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => exportReviewJson(data)}
            >
              <Download size={15} /> 備份 JSON
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} /> 匯入 JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden-input"
              onChange={handleImportFile}
            />
            <button type="button" className="btn-ghost-danger" onClick={handleClearAll}>
              <Trash2 size={15} /> 清空
            </button>
            <button type="button" className="btn-gold" onClick={onGoToStudio}>
              <Play size={15} /> 預覽動畫 ＆ 匯出影片
            </button>
          </div>
        </div>

        {notice && <div className="notice-banner">{notice}</div>}
      </section>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="category-chips">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="unanswered-toggle">
          <input
            type="checkbox"
            checked={onlyUnanswered}
            onChange={(e) => setOnlyUnanswered(e.target.checked)}
          />
          <span>只顯示尚未填寫</span>
        </label>
      </div>

      {/* 40 Planet Question Cards */}
      <div className="questions-grid">
        {filteredQuestions.map((q) => {
          const val = data.answers[q.id] ?? '';
          const filled = val.trim().length > 0;
          return (
            <article key={q.id} className={`question-card ${filled ? 'filled' : ''}`}>
              <div className="q-card-header">
                <div className="planet-badge">
                  <span
                    className="planet-dot"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${q.palette.highlight}, ${q.palette.base} 60%, ${q.palette.shadow})`,
                      boxShadow: `0 0 10px ${q.palette.glow}`,
                    }}
                  />
                  <span className="planet-code">{q.planetCode}</span>
                  <span className="planet-title">{q.planetTitle}</span>
                </div>
                <span className="q-number">#{String(q.id).padStart(2, '0')}</span>
              </div>

              <label htmlFor={`q-${q.id}`} className="q-text">
                {q.question}
              </label>

              <textarea
                id={`q-${q.id}`}
                rows={2}
                maxLength={200}
                placeholder={q.placeholder}
                value={val}
                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
              />

              <div className="q-footer">
                <span className="q-category">{q.category}</span>
                <span className="char-count">{val.length} / 200</span>
              </div>
            </article>
          );
        })}
      </div>

      {filteredQuestions.length === 0 && (
        <div className="empty-state">
          <p>這個分類下的星球都已經點亮囉！</p>
        </div>
      )}
    </div>
  );
};
