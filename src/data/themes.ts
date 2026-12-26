import type { AudienceId, ThemeId } from '../types';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  shortName: string;
  tagline: string;
  metaphor: string;
  bestFor: string;
  accentColor: string;
  previewBg: string;
}

export const THEMES: ThemeMeta[] = [
  {
    id: 'little-prince',
    name: '小王子 · 星際航行',
    shortName: '小王子星球',
    tagline: '拉著兩隻紙鶴，飛越 40 顆專屬微縮星球',
    metaphor: '一個問題 = 一顆星球',
    bestFor: '給自己典藏 / 摯友 / 愛人',
    accentColor: '#F4D58D',
    previewBg: 'linear-gradient(135deg, #0B1230, #1E2B5C)',
  },
  {
    id: 'world-travel',
    name: '環遊世界 · 登機證日誌',
    shortName: '環遊世界',
    tagline: '復古航海地圖、虛線航道與海關印章，集滿 40 個世界城市',
    metaphor: '一個問題 = 一個國家城市',
    bestFor: '給朋友看 / IG Reels',
    accentColor: '#D97B48',
    previewBg: 'linear-gradient(135deg, #2D231B, #594433)',
  },
  {
    id: 'taiwan-tour',
    name: '環島台灣 · 鐵道明信片',
    shortName: '環島台灣',
    tagline: '搭乘記憶列車環繞台灣 22 縣市與離島秘境，收集 40 張風景郵戳',
    metaphor: '一個問題 = 一個台灣縣市站點',
    bestFor: '給家人看 / 台灣朋友',
    accentColor: '#58A88D',
    previewBg: 'linear-gradient(135deg, #16302B, #2E5A50)',
  },
  {
    id: 'photo-album',
    name: '拍立得時光 · 翻頁相簿',
    shortName: '時光相簿',
    tagline: '溫潤手札亞麻紙、拍立得相框與和紙膠帶，珍藏每一頁溫柔',
    metaphor: '一個問題 = 相簿裡的一頁',
    bestFor: '給愛人看 / 給家人看',
    accentColor: '#E39695',
    previewBg: 'linear-gradient(135deg, #3D2B2E, #6B4A4F)',
  },
  {
    id: 'music-playlist',
    name: '2026 原聲帶 · 播放清單',
    shortName: '年度歌單',
    tagline: '黑膠唱片旋轉與動態音浪，把這一年編成 40 首單曲循環',
    metaphor: '一個問題 = 播放清單的一首歌',
    bestFor: '給朋友看 / IG Story',
    accentColor: '#4ADE80',
    previewBg: 'linear-gradient(135deg, #0F2027, #203A43)',
  },
  {
    id: 'linkedin-career',
    name: '職場年報 · 履歷里程碑',
    shortName: 'LinkedIn 履歷',
    tagline: '專業俐落的年度成長時間軸，自動篩選適合公開分享的職場亮點',
    metaphor: '一個問題 = 履歷上的一行成就',
    bestFor: '給工作社群看 / LinkedIn',
    accentColor: '#38BDF8',
    previewBg: 'linear-gradient(135deg, #0A192F, #1D3557)',
  },
];

export interface AudiencePreset {
  id: AudienceId;
  name: string;
  description: string;
  recommendedTheme: ThemeId;
  questionIds: number[]; // Empty means all 40
}

export const AUDIENCE_PRESETS: AudiencePreset[] = [
  {
    id: 'all',
    name: '完整 40 題（典藏版）',
    description: '保留全部 40 個提問，完整記錄 2026 的每一刻',
    recommendedTheme: 'little-prince',
    questionIds: [],
  },
  {
    id: 'friends',
    name: '給朋友看（輕鬆有梗）',
    description: '精選 18 題旅行、歌單、電影、美食與有趣日常，適合 IG／限動分享',
    recommendedTheme: 'music-playlist',
    questionIds: [1, 2, 5, 8, 12, 13, 14, 15, 16, 17, 21, 24, 25, 26, 27, 28, 33, 40],
  },
  {
    id: 'lover',
    name: '給愛人看（浪漫溫柔）',
    description: '精選 15 題記憶日期、心動瞬間、假期、生日與思念，做成溫柔相簿',
    recommendedTheme: 'photo-album',
    questionIds: [1, 5, 6, 7, 16, 17, 18, 21, 22, 27, 28, 31, 34, 37, 40],
  },
  {
    id: 'family',
    name: '給家人看（溫暖報平安）',
    description: '精選 15 題生活點滴、健康、旅行、成就與感恩，安心又暖心',
    recommendedTheme: 'taiwan-tour',
    questionIds: [1, 2, 3, 5, 6, 8, 11, 12, 13, 19, 21, 28, 31, 39, 40],
  },
  {
    id: 'work',
    name: '給工作社群（LinkedIn 友善）',
    description: '精選 12 題成就、挑戰、閱讀、貴人與人生課題，自動避開私密題',
    recommendedTheme: 'linkedin-career',
    questionIds: [1, 2, 6, 8, 9, 10, 16, 25, 29, 35, 39, 40],
  },
];

// 40 World Cities for World Travel Theme
export const WORLD_DESTINATIONS: Array<{ code: string; city: string; country: string; coords: string }> = [
  { code: 'NRT', city: '東京', country: 'JAPAN', coords: '35.6°N 139.6°E' },
  { code: 'CDG', city: '巴黎', country: 'FRANCE', coords: '48.8°N 2.3°E' },
  { code: 'KEF', city: '雷克雅維克', country: 'ICELAND', coords: '64.1°N 21.9°W' },
  { code: 'KIX', city: '京都', country: 'JAPAN', coords: '35.0°N 135.7°E' },
  { code: 'JFK', city: '紐約', country: 'USA', coords: '40.7°N 74.0°W' },
  { code: 'ZRH', city: '蘇黎世', country: 'SWITZERLAND', coords: '47.3°N 8.5°E' },
  { code: 'PRG', city: '布拉格', country: 'CZECHIA', coords: '50.0°N 14.4°E' },
  { code: 'LHR', city: '倫敦', country: 'UK', coords: '51.5°N 0.1°W' },
  { code: 'FCO', city: '羅馬', country: 'ITALY', coords: '41.9°N 12.4°E' },
  { code: 'BCN', city: '巴塞隆納', country: 'SPAIN', coords: '41.3°N 2.1°E' },
  { code: 'VIE', city: '維也納', country: 'AUSTRIA', coords: '48.2°N 16.3°E' },
  { code: 'AMS', city: '阿姆斯特丹', country: 'NETHERLANDS', coords: '52.3°N 4.9°E' },
  { code: 'ICN', city: '首爾', country: 'SOUTH KOREA', coords: '37.5°N 126.9°E' },
  { code: 'SIN', city: '新加坡', country: 'SINGAPORE', coords: '1.3°N 103.8°E' },
  { code: 'SYD', city: '雪梨', country: 'AUSTRALIA', coords: '33.8°S 151.2°E' },
  { code: 'AKL', city: '奧克蘭', country: 'NEW ZEALAND', coords: '36.8°S 174.7°E' },
  { code: 'YVR', city: '溫哥華', country: 'CANADA', coords: '49.2°N 123.1°W' },
  { code: 'SFO', city: '舊金山', country: 'USA', coords: '37.7°N 122.4°W' },
  { code: 'LIS', city: '里斯本', country: 'PORTUGAL', coords: '38.7°N 9.1°W' },
  { code: 'CPH', city: '哥本哈根', country: 'DENMARK', coords: '55.6°N 12.5°E' },
  { code: 'ARN', city: '斯德哥爾摩', country: 'SWEDEN', coords: '59.3°N 18.0°E' },
  { code: 'OSL', city: '奧斯陸', country: 'NORWAY', coords: '59.9°N 10.7°E' },
  { code: 'HEL', city: '赫爾辛基', country: 'FINLAND', coords: '60.1°N 24.9°E' },
  { code: 'ATH', city: '雅典', country: 'GREECE', coords: '37.9°N 23.7°E' },
  { code: 'IST', city: '伊斯坦堡', country: 'TURKEY', coords: '41.0°N 28.9°E' },
  { code: 'BKK', city: '曼谷', country: 'THAILAND', coords: '13.7°N 100.5°E' },
  { code: 'HAN', city: '河內', country: 'VIETNAM', coords: '21.0°N 105.8°E' },
  { code: 'DPS', city: '峇里島', country: 'INDONESIA', coords: '8.4°S 115.1°E' },
  { code: 'BER', city: '柏林', country: 'GERMANY', coords: '52.5°N 13.4°E' },
  { code: 'MUC', city: '慕尼黑', country: 'GERMANY', coords: '48.1°N 11.5°E' },
  { code: 'VCE', city: '威尼斯', country: 'ITALY', coords: '45.4°N 12.3°E' },
  { code: 'FLR', city: '佛羅倫斯', country: 'ITALY', coords: '43.7°N 11.2°E' },
  { code: 'BUD', city: '布達佩斯', country: 'HUNGARY', coords: '47.4°N 19.0°E' },
  { code: 'EDI', city: '愛丁堡', country: 'SCOTLAND', coords: '55.9°N 3.1°W' },
  { code: 'DUB', city: '都柏林', country: 'IRELAND', coords: '53.3°N 6.2°W' },
  { code: 'MEX', city: '墨西哥城', country: 'MEXICO', coords: '19.4°N 99.1°W' },
  { code: 'CUZ', city: '庫斯科', country: 'PERU', coords: '13.5°S 71.9°W' },
  { code: 'CPT', city: '開普敦', country: 'SOUTH AFRICA', coords: '33.9°S 18.4°E' },
  { code: 'CTS', city: '札幌', country: 'JAPAN', coords: '43.0°N 141.3°E' },
  { code: 'TPE', city: '台北 · 歸航', country: 'TAIWAN', coords: '25.0°N 121.5°E' },
];

// 40 Taiwan Stops covering all 22 counties/cities
export const TAIWAN_STOPS: Array<{ county: string; spot: string; region: string }> = [
  { county: '臺北市', spot: '大稻埕碼頭', region: '北台灣' },
  { county: '新北市', spot: '九份山城', region: '北台灣' },
  { county: '基隆市', spot: '和平島海角', region: '北台灣' },
  { county: '宜蘭縣', spot: '太平山見晴', region: '東台灣' },
  { county: '宜蘭縣', spot: '頭城外澳海灘', region: '東台灣' },
  { county: '花蓮縣', spot: '七星潭月牙灣', region: '東台灣' },
  { county: '花蓮縣', spot: '瑞穗牧場微風', region: '東台灣' },
  { county: '臺東縣', spot: '池上伯朗大道', region: '東台灣' },
  { county: '臺東縣', spot: '多良山海車站', region: '東台灣' },
  { county: '臺東縣', spot: '蘭嶼拼板舟海灣', region: '離島' },
  { county: '屏東縣', spot: '墾丁龍磐草原', region: '南台灣' },
  { county: '屏東縣', spot: '東港大鵬灣', region: '南台灣' },
  { county: '高雄市', spot: '駁二港濱夕陽', region: '南台灣' },
  { county: '高雄市', spot: '旗津星空隧道', region: '南台灣' },
  { county: '臺南市', spot: '安平漁光島', region: '南台灣' },
  { county: '臺南市', spot: '神農街老屋燈火', region: '南台灣' },
  { county: '嘉義縣', spot: '阿里山日出雲海', region: '中台灣' },
  { county: '嘉義市', spot: '檜意森活村', region: '中台灣' },
  { county: '雲林縣', spot: '西螺延平老街', region: '中台灣' },
  { county: '彰化縣', spot: '鹿港桂花巷', region: '中台灣' },
  { county: '彰化縣', spot: '扇形車庫', region: '中台灣' },
  { county: '南投縣', spot: '日月潭晨霧', region: '中台灣' },
  { county: '南投縣', spot: '合歡山暗空公園', region: '中台灣' },
  { county: '臺中市', spot: '高美濕地風車', region: '中台灣' },
  { county: '臺中市', spot: '審計新村午後', region: '中台灣' },
  { county: '苗栗縣', spot: '勝興舊山線鐵道', region: '中台灣' },
  { county: '苗栗縣', spot: '南庄桂花巷', region: '中台灣' },
  { county: '新竹縣', spot: '司馬庫斯巨木林', region: '北台灣' },
  { county: '新竹市', spot: '南寮十七公里海岸', region: '北台灣' },
  { county: '桃園市', spot: '大溪和平老街', region: '北台灣' },
  { county: '桃園市', spot: '拉拉山雲霧森林', region: '北台灣' },
  { county: '澎湖縣', spot: '七美雙心石滬', region: '離島' },
  { county: '澎湖縣', spot: '奎壁山摩西分海', region: '離島' },
  { county: '金門縣', spot: '水頭閩南古厝', region: '離島' },
  { county: '連江縣', spot: '馬祖芹壁藍眼淚', region: '離島' },
  { county: '新北市', spot: '淡水漁人碼頭', region: '北台灣' },
  { county: '臺北市', spot: '陽明山擎天崗', region: '北台灣' },
  { county: '臺北市', spot: '象山夜景步道', region: '北台灣' },
  { county: '新北市', spot: '平溪十分天燈', region: '北台灣' },
  { county: '台灣全島', spot: '2026 環島終點站', region: '歸途' },
];

// 40 LinkedIn Milestone Section Labels
export const CAREER_BADGES: string[] = [
  'NEW INITIATIVE', 'OKR CHECK-IN', 'LIFE MILESTONE', 'IN MEMORIAM', 'GLOBAL FOOTPRINT',
  '2027 ROADMAP', 'KEY DATE', 'TOP ACHIEVEMENT', 'RETROSPECTIVE', 'RESILIENCE',
  'WELLBEING', 'BEST INVESTMENT', 'KUDOS & SHOUTOUT', 'UNEXPECTED PLOT', 'RESOURCE ALLOCATION',
  'HIGHLIGHT MOMENT', 'FOCUS SOUNDTRACK', 'YoY BENCHMARK', 'START DOING', 'STOP DOING',
  'RECHARGE & PTO', 'INSPIRATION', 'BOUNDARY SETTING', 'CULTURE PICK', 'TOP READ 2026',
  'AUDIO DISCOVERY', 'CINEMA PICK', 'FAVORITE MEAL', 'GOAL ACHIEVED', 'NEXT QUARTER',
  'ANNUAL CHECKPOINT', 'NORTH STAR', 'PERSONAL BRAND', 'MENTAL ANCHOR', 'ROLE MODEL',
  'CIVIC PERSPECTIVE', 'GRATITUDE', 'NEW CONNECTION', 'KEY LESSON', '2026 SUMMARY',
];
