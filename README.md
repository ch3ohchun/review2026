# Review 2026 · 小王子的星際年度回顧影片生成器

以 Obsidian 執行長 [Steph Ango 的 40 個年度提問](https://stephango.com/40-questions) 為靈感，將你 2026 年的一句話回顧，化作《小王子》風格的星空動畫：小王子拉著兩隻振翅的紙鶴，飛越 40 顆各自擁有微縮地景的小星球，支援**互動式星空投影片**與**一鍵匯出回顧影片**。

## 特色功能

- **40 顆專屬微縮星球（B-601 ～ B-640）**：每道題目對應獨立配色、星環與手繪風格微縮場景（玻璃罩玫瑰、暖光路燈、小火山、燈籠、書本、音符、望遠鏡等）。
- **小王子與兩隻紙鶴飛行動畫**：HTML5 Canvas 2D 即時算圖，呈現飄逸金色圍巾、兩隻折紙鶴與星塵軌跡。
- **星空音樂盒配樂**：以 Web Audio API 本地合成原創 3/4 拍夢幻音樂盒旋律，無版權疑慮、免外部音檔。
- **兩種播放與輸出方式**：
  - 瀏覽器全螢幕互動動畫投影片（支援鍵盤 `←` / `→` / `Space` 控制）。
  - 一鍵本地錄製匯出影片（支援 `16:9` 橫式 1080p 與 `9:16` 直式短影音）。
- **本機自動暫存 ＆ JSON 備份匯入**：所有回答僅保存在你的瀏覽器 `localStorage`，並可隨時匯出／匯入 JSON 備份。

## 資安與隱私設計

本專案專為公開開源與靜態部署設計，堅持 **Zero-Backend / Zero-Tracking**：

1. **100% 瀏覽器本地運算**：無任何後端伺服器、無資料庫、無第三方分析或追蹤腳本，使用者的 40 題個人回答與生成影片絕不離開使用者的裝置。
2. **嚴格 HTTP 安全標頭（Cloudflare Pages `public/_headers`）**：
   - `Content-Security-Policy` 鎖定 `connect-src 'none'`、`object-src 'none'`、`frame-ancestors 'none'`、`form-action 'none'`。
   - 啟用 `Strict-Transport-Security`、`X-Frame-Options: DENY`、`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer` 與 `Permissions-Policy`。
3. **防禦式輸入處理**：完全不使用 `dangerouslySetInnerHTML`；所有使用者文字皆經 React 文字節點與 Canvas `fillText` 安全渲染；JSON 匯入具備檔案大小上限（512KB）與嚴格欄位型別／長度驗證。
4. **最小化依賴**：僅使用 `react`、`react-dom`、`lucide-react`，無多餘套件與環境變數密鑰。

## 本地開發

```bash
npm install
npm run dev
```

建置靜態產物：

```bash
npm run build
```

產物位於 `dist/`，可直接部署至 Cloudflare Pages。

## 部署至 Cloudflare Pages（並綁定自訂網域）

1. 登入 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 選擇公開 Repository：`ch3ohchun/review2026`。
3. 填入建置設定：
   - **Framework preset**：`Vite`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - （不需設定任何 Environment Variables）
4. 部署完成後，在專案頁面的 **Custom domains** 點擊 **Set up a custom domain**，輸入你的網域（例如 `review2026.yourdomain.com`），Cloudflare 會自動建立 DNS 記錄並簽發 SSL 憑證。
5. `public/_headers` 會隨建置自動複製到 `dist/_headers`，Cloudflare Pages 將自動套用所有資安標頭。

## 授權

MIT License
