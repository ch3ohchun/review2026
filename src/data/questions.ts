import type { PlanetPalette, PlanetProp, QuestionItem } from '../types';

const PALETTES: PlanetPalette[] = [
  { base: '#E8A87C', highlight: '#FCE1C8', shadow: '#9E5A3C', glow: 'rgba(248, 198, 152, 0.45)', ring: '#F6D5A8' },
  { base: '#85B8CB', highlight: '#D2EEF7', shadow: '#3D6B7E', glow: 'rgba(133, 184, 203, 0.45)', ring: '#C3E6F2' },
  { base: '#D49A9A', highlight: '#F7D9D9', shadow: '#8C4E54', glow: 'rgba(212, 154, 154, 0.45)', ring: '#F2C6C6' },
  { base: '#B5A6D6', highlight: '#E5DDF7', shadow: '#64548C', glow: 'rgba(181, 166, 214, 0.45)', ring: '#DCD2F2' },
  { base: '#9DC3A6', highlight: '#D8F0DD', shadow: '#4B7858', glow: 'rgba(157, 195, 166, 0.45)', ring: '#CBE8D1' },
  { base: '#E6C97A', highlight: '#FFF0C2', shadow: '#9C7B32', glow: 'rgba(230, 201, 122, 0.48)', ring: '#FAE29C' },
  { base: '#C78FA8', highlight: '#F2CFE0', shadow: '#7D4260', glow: 'rgba(199, 143, 168, 0.45)', ring: '#EBC2D5' },
  { base: '#8FA8D6', highlight: '#D2E0FA', shadow: '#435C8C', glow: 'rgba(143, 168, 214, 0.45)', ring: '#C7D8F7' },
  { base: '#D9A78B', highlight: '#FAE0CF', shadow: '#8F583E', glow: 'rgba(217, 167, 139, 0.45)', ring: '#F2D0BA' },
  { base: '#7EB5A6', highlight: '#C8EDE2', shadow: '#3B7062', glow: 'rgba(126, 181, 166, 0.45)', ring: '#BAE3D7' },
];

interface RawQuestion {
  id: number;
  question: string;
  placeholder: string;
  category: string;
  planetTitle: string;
  prop: PlanetProp;
  hasRing?: boolean;
}

const RAW_QUESTIONS: RawQuestion[] = [
  { id: 1, question: '今年你做了什麼以前從來沒做過的事？', placeholder: '例如：一個人搭夜車去海邊看日出。', category: '探索與起點', planetTitle: '初航之星', prop: 'compass', hasRing: true },
  { id: 2, question: '你有守住新年新希望嗎？', placeholder: '例如：守住了每週閱讀的約定，雖然偶爾偷懶。', category: '探索與起點', planetTitle: '誓約之星', prop: 'lamppost' },
  { id: 3, question: '你身邊有人生小孩嗎？', placeholder: '例如：最好的朋友迎來了小生命，世界多了一道光。', category: '情感與人事', planetTitle: '新芽之星', prop: 'baobab' },
  { id: 4, question: '你身邊有人過世嗎？', placeholder: '例如：外婆去了很遠的星星，但我還記得她的拿手菜。', category: '情感與人事', planetTitle: '思念之星', prop: 'lantern', hasRing: true },
  { id: 5, question: '你去了哪些城市／州／國家？', placeholder: '例如：京都的秋楓、花蓮的太平洋，還有巷口的小咖啡館。', category: '探索與起點', planetTitle: '旅途之星', prop: 'compass' },
  { id: 6, question: '明年你想要什麼，是今年沒有的？', placeholder: '例如：更從容的步調，和一場說走就走的長途旅行。', category: '探索與起點', planetTitle: '遠望之星', prop: 'telescope', hasRing: true },
  { id: 7, question: '今年哪個日期會一直刻在你記憶裡？為什麼？', placeholder: '例如：十月十二日，那天終於完成了準備半年的計畫。', category: '記憶與時刻', planetTitle: '刻印之星', prop: 'rose' },
  { id: 8, question: '今年你最大的成就是什麼？', placeholder: '例如：把一個只在腦海裡的點子，親手做成了真實的作品。', category: '成長與挑戰', planetTitle: '加冕之星', prop: 'crown', hasRing: true },
  { id: 9, question: '你最大的失敗是什麼？', placeholder: '例如：在關鍵時刻因為猶豫，錯過了一次很棒的合作。', category: '成長與挑戰', planetTitle: '火山之星', prop: 'volcano' },
  { id: 10, question: '你還遇到了哪些困難？', placeholder: '例如：在工作與休息之間反覆失衡，學會了重新劃界線。', category: '成長與挑戰', planetTitle: '風暴之星', prop: 'volcano' },
  { id: 11, question: '你有生病或受傷嗎？', placeholder: '例如：重感冒躺了三天，才真正體會健康是最好的禮物。', category: '生活與日常', planetTitle: '休養之星', prop: 'teacup' },
  { id: 12, question: '你買過最好的東西是什麼？', placeholder: '例如：一把好坐的椅子，陪我度過無數深夜創作時光。', category: '生活與日常', planetTitle: '珍藏之星', prop: 'house' },
  { id: 13, question: '誰的行為值得慶祝？', placeholder: '例如：鼓起勇氣轉職的朋友，終於走上喜歡的路。', category: '情感與人事', planetTitle: '喝采之星', prop: 'lantern' },
  { id: 14, question: '誰的行為讓你傻眼？', placeholder: '例如：在截止前五分鐘突然改需求的某人（笑）。', category: '情感與人事', planetTitle: '驚奇之星', prop: 'volcano', hasRing: true },
  { id: 15, question: '你的錢大多花去哪裡了？', placeholder: '例如：機票、書本、咖啡，還有和朋友聚餐的笑聲。', category: '生活與日常', planetTitle: '市集之星', prop: 'teacup' },
  { id: 16, question: '什麼事讓你非常、非常、非常興奮？', placeholder: '例如：第一次看到自己的專案上線並收到陌生人的感謝。', category: '記憶與時刻', planetTitle: '流星之星', prop: 'telescope', hasRing: true },
  { id: 17, question: '哪首歌會永遠讓你想起今年？', placeholder: '例如：單曲循環了一整個夏天的那首深夜爵士。', category: '文化與品味', planetTitle: '旋律之星', prop: 'music' },
  { id: 18, question: '跟去年這時候比，你是更快樂還是更悲傷？更瘦還是更胖？更富有還是更貧窮？', placeholder: '例如：更平靜也更快樂，體重持平，心靈富有了很多。', category: '內心與收穫', planetTitle: '天秤之星', prop: 'lamppost', hasRing: true },
  { id: 19, question: '你希望自己今年多做一點什麼？', placeholder: '例如：多陪家人吃幾頓不看手機的晚餐。', category: '內心與收穫', planetTitle: '微風之星', prop: 'baobab' },
  { id: 20, question: '你希望自己今年少做一點什麼？', placeholder: '例如：少一點無意義的深夜滑手機與過度內耗。', category: '內心與收穫', planetTitle: '留白之星', prop: 'lamppost' },
  { id: 21, question: '你怎麼過假期？', placeholder: '例如：在安靜的民宿裡泡茶、看海、睡到自然醒。', category: '生活與日常', planetTitle: '暖燈之星', prop: 'house' },
  { id: 22, question: '今年你有墜入愛河嗎？', placeholder: '例如：愛上了清晨六點的散步，也愛上了更坦誠的自己。', category: '情感與人事', planetTitle: '玫瑰之星', prop: 'rose', hasRing: true },
  { id: 23, question: '有沒有誰，是你現在討厭、但去年這時候還不討厭的？', placeholder: '例如：學會了把時間留給值得的人，其餘就交給宇宙吧。', category: '情感與人事', planetTitle: '迷霧之星', prop: 'volcano' },
  { id: 24, question: '你最喜歡的節目是什麼？', placeholder: '例如：週末配晚餐看的那部溫暖又好笑的影集。', category: '文化與品味', planetTitle: '劇院之星', prop: 'lantern' },
  { id: 25, question: '你讀過最好的一本書是什麼？', placeholder: '例如：重讀了一遍《小王子》，每一頁都有了新的重量。', category: '文化與品味', planetTitle: '書頁之星', prop: 'book', hasRing: true },
  { id: 26, question: '今年你最大的音樂發現是什麼？', placeholder: '例如：發現了獨立民謠樂團，成了雨天必聽清單。', category: '文化與品味', planetTitle: '留聲之星', prop: 'music' },
  { id: 27, question: '你最喜歡的電影是什麼？', placeholder: '例如：在電影院裡看到片尾字幕跑完還捨不得起身的佳作。', category: '文化與品味', planetTitle: '銀幕之星', prop: 'telescope' },
  { id: 28, question: '你最喜歡的一餐是什麼？', placeholder: '例如：冬天傍晚在街角吃到的那碗熱騰騰拉麵。', category: '生活與日常', planetTitle: '盛宴之星', prop: 'teacup' },
  { id: 29, question: '你想要、而且得到了什麼？', placeholder: '例如：一份能自由發揮創意的專案與一群好夥伴。', category: '內心與收穫', planetTitle: '豐收之星', prop: 'crown', hasRing: true },
  { id: 30, question: '你想要、但沒有得到什麼？', placeholder: '例如：一場完美的極光，留給明年的旅程去完成。', category: '內心與收穫', planetTitle: '餘韻之星', prop: 'telescope' },
  { id: 31, question: '你生日那天做了什麼？', placeholder: '例如：買了一束花給自己，和最親近的人吃了頓長長的飯。', category: '記憶與時刻', planetTitle: '燭光之星', prop: 'lantern' },
  { id: 32, question: '哪一件事如果發生，會讓你的今年滿意到無法形容？', placeholder: '例如：如果能在年底前把未完成的創作畫上句點。', category: '內心與收穫', planetTitle: '許願之星', prop: 'rose' },
  { id: 33, question: '你會怎麼形容自己今年的穿搭風格？', placeholder: '例如：大地色系加上一條百搭圍巾，舒服就是最好的風格。', category: '生活與日常', planetTitle: '織夢之星', prop: 'crown' },
  { id: 34, question: '是什麼讓你保持理智（沒有崩潰）？', placeholder: '例如：每天散步二十分鐘、寫日記，還有總願意聽我說話的人。', category: '內心與收穫', planetTitle: '錨點之星', prop: 'lamppost', hasRing: true },
  { id: 35, question: '你最欣賞哪位名人／公眾人物？', placeholder: '例如：那些在喧囂時代依然專注把一件事做到極致的創作者。', category: '文化與品味', planetTitle: '燈塔之星', prop: 'book' },
  { id: 36, question: '哪個政治議題最觸動你？', placeholder: '例如：數位時代的隱私權與公共討論的透明化。', category: '世界與視角', planetTitle: '廣場之星', prop: 'compass' },
  { id: 37, question: '你想念誰？', placeholder: '例如：住在遠方的老朋友，還有很久不見的純粹時光。', category: '情感與人事', planetTitle: '回聲之星', prop: 'rose', hasRing: true },
  { id: 38, question: '你今年認識最好的人是誰？', placeholder: '例如：在社群裡偶然認識、卻一見如故的新朋友。', category: '情感與人事', planetTitle: '相遇之星', prop: 'house' },
  { id: 39, question: '今年你學到什麼寶貴的人生課題？', placeholder: '例如：真正重要的東西，用眼睛是看不見的，要用時間去馴養。', category: '內心與收穫', planetTitle: '啟示之星', prop: 'book', hasRing: true },
  { id: 40, question: '哪一句話可以總結你的今年？', placeholder: '例如：拉著兩隻紙鶴，穿過霧氣與星海，依然溫柔地向前飛。', category: '終章', planetTitle: '終章之星', prop: 'rose', hasRing: true },
];

export const QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((item, index) => ({
  ...item,
  planetCode: `B-${601 + index}`,
  palette: PALETTES[index % PALETTES.length],
  hasRing: Boolean(item.hasRing),
}));

export const SAMPLE_ANSWERS: Record<number, string> = {
  1: '一個人搭早班火車去花東看太平洋的日出，原來獨處也能這麼遼闊。',
  2: '守住了每週寫筆記與運動的約定，雖然偶爾偷懶但沒有放棄。',
  3: '大學摯友迎來了小寶寶，第一次抱著新生命覺得世界好溫柔。',
  4: '沒有失去摯愛，但更懂得珍惜每一次還能見面吃飯的機會。',
  5: '走了京都的秋葉、台南的巷弄，也重新散步認識了住處旁的小公園。',
  6: '想要更從容的創作節奏，和一場不趕行程的長途旅行。',
  7: '十月十八日，把拖延了一整年的個人專案終於親手完成上線。',
  8: '學會把腦海裡的靈感變成真實能幫助別人的小工具。',
  9: '年中因為過度追求完美，反而錯過了一個很好的合作時機。',
  10: '在忙碌與焦慮之間反覆拉扯，最後學會了適時按暫停鍵。',
  11: '秋天重感冒休息了一週，才明白睡飽就是最高級的自律。',
  12: '買了一盞暖黃色的檯燈，陪我度過無數安靜的深夜。',
  13: '勇敢轉職去追夢的好友，看到她眼裡重新發光真的替她開心。',
  14: '在週五傍晚五點五十五分突然改需求的那位神秘人物。',
  15: '買書、手沖咖啡、機票，還有和喜歡的人一起吃的每一頓飯。',
  16: '收到陌生網友留言說「這個小作品剛好幫到我了」的那一刻。',
  17: '深夜寫程式時單曲循環了一整個夏天的輕柔鋼琴曲。',
  18: '比去年更平靜也更快樂，體重持平，內心富有了很多。',
  19: '希望能多陪家人吃幾頓不滑手機、慢慢聊天的晚餐。',
  20: '少一點深夜無意識的滑手機，也少一點無謂的自我懷疑。',
  21: '找了間看得到山嵐的民宿，泡茶、看書、睡到自然醒。',
  22: '愛上了清晨六點出門散步的微風，也更喜歡現在的自己。',
  23: '沒有特別討厭誰，只是悄悄把心力收回來留給重要的人。',
  24: '週末配晚餐看的治癒系影集，每一集都讓人笑中帶淚。',
  25: '重新翻開《小王子》，才發現長大後讀到的每一句都更有重量。',
  26: '挖掘到一組台灣獨立樂團，成了雨天通勤的專屬配樂。',
  27: '那部讓我在戲院裡坐到最後一行字幕跑完還捨不得起身的電影。',
  28: '冬夜裡和老朋友在街角共享的那鍋熱騰騰關東煮。',
  29: '想要一個能自由創作的空間與節奏，今年真的擁有了。',
  30: '還沒有親眼看到極光，先存進明年的星際願望清單裡。',
  31: '買了一束向日葵給自己，寫了一封信給一年後的我。',
  32: '所有愛的人都平安健康，年底前能從容地把計畫收尾。',
  33: '大地色系配上一條柔軟圍巾，舒服自在就是最好的風格。',
  34: '每天寫三行日記、去公園散步，還有願意傾聽的好朋友。',
  35: '那些在喧囂時代仍默默打磨作品的獨立開發者與創作者。',
  36: 'AI 時代的個人資料隱私與開源透明，讓我更堅持守護安全。',
  37: '想念住在遠方的老同學，也想念無憂無慮的夏日午後。',
  38: '在線上社群認識、卻像相識十年一樣契合的創作夥伴。',
  39: '真正重要的東西用眼睛看不見，唯有願意花時間陪伴的星光才算數。',
  40: '拉著兩隻紙鶴穿過雲霧與星海，2026 年我依然溫柔而堅定地前行。',
};
