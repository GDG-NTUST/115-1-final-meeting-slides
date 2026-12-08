# GDG on Campus NTUST · 115-1 期末社員大會簡報

用 [open-slide](https://open-slide.dev) 做的簡報。每一頁都是 React 元件，主簡報在
`slides/gdg-season-recap-115-1/`。

## 1. 第一次使用：安裝環境

只需要一次。

1. 安裝 **Node.js 20.19 以上**（建議直接裝 LTS 版）：https://nodejs.org
   裝好後打開終端機（Windows 用 PowerShell），輸入下面的指令。有印出版本號就代表成功：
   ```bash
   node -v
   ```
2. 下載這個 repo：
   ```bash
   git clone https://github.com/GDG-NTUST/115-1-final-meeting-slides.git
   cd 115-1-final-meeting-slides
   ```
   沒有裝 git 的話，也可以在 GitHub 頁面按 **Code → Download ZIP**，解壓縮後進到資料夾裡。
3. 安裝套件：
   ```bash
   npm install
   ```

## 2. 打開簡報

```bash
npm run dev
```

看到 `http://localhost:5173` 之後，用瀏覽器打開：

> http://localhost:5173/s/gdg-season-recap-115-1

- 右上角按 **Present**，或按 `F` 進入全螢幕播放。
- `→`／空白鍵：下一頁；`←`：上一頁；`Esc`：離開播放。
- 終端機打字、頭像飛入、揭曉、彩帶等動畫，只有在播放畫面才會跑。左邊的縮圖顯示的是動畫跑完後的畫面。
- 抽獎頁要用**滑鼠點**「抽一位！」按鈕。按空白鍵會直接翻到下一頁。
- 要關掉的話，回到終端機按 `Ctrl + C`。

> ⚠️ 現場播放需要網路：字型、回饋表單的 QR code 和即時回饋資料都是從網路抓的。

## 3. 接上回饋表單（活動前設定）

打開 `slides/gdg-season-recap-115-1/index.tsx`，最上面有一個 **⚙️ 設定** 區塊：

| 設定 | 要填什麼 |
| --- | --- |
| `FORM_URL` | 回饋表單的填寫網址（QR code 會自動用這個網址產生） |
| `RESULTS_CSV_URL` | **不寫在 index.tsx 裡**。在 `slides/gdg-season-recap-115-1/` 建立 `results.local.ts`，內容一行：`export default '<發布成 CSV 的網址>';`（回應試算表 →「檔案 > 共用 > 發布到網路」→ 選回應工作表、格式選 **CSV**）。這個檔已加進 `.gitignore`，不會被 push。 |
| `COL` | 表單題目標題的關鍵字（最喜歡的課程／講師／助教、想上的課、姓名），只要題目標題「包含」這些字就對得上 |

沒填網址的時候會顯示 **DEMO** 假資料。填好之後右上角會變成紅色 **LIVE**，每 10 秒自動更新一次。

> 🔒 這個網址等同公開所有回應（含 Email），所以只放在播放那台電腦的 `results.local.ts`。沒有設定時，結果頁會顯示 DEMO 假資料。活動結束後記得到試算表裡取消「發布到網路」。

## 4. 部署成網站（選用）

不想在播放的電腦上裝 Node.js 的話，可以把 repo 接到 Netlify 或 Vercel。專案裡已經放好 `netlify.toml` 和 `vercel.json`，接上去後會自動執行 `npm run build`，產生一個網址，用任何瀏覽器打開就能播。

如果想在本機先跑一次建置版看看：

```bash
npm run build     # 產生 dist/
npm run preview   # 在本機預覽建置好的版本
```

## 5. 修改簡報

- 所有頁面都在 `slides/gdg-season-recap-115-1/index.tsx`。圖片、吉祥物放在同一層的 `assets/`。
- `npm run dev` 開著的時候存檔，瀏覽器會自動更新。
- 每頁的講者備註寫在檔案最下面的 `notes`，在播放的講者畫面看得到。
- 也可以在這個資料夾裡用 Claude Code 直接請它改。`CLAUDE.md` 和 `.claude/skills/` 已經寫好給 AI 看的規則。
