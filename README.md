# ML研討會 MLRI — 介紹頁

單頁靜態網站，無建置流程、無外部依賴（字體用系統字體），直接開 `index.html` 就能看。

## 檔案

```
mlri/
├── index.html      # 頁面內容（規則原文在這裡改）
├── style.css       # 樣式
├── script.js       # 選單 / 入場動畫 / 審核彈窗 / 複製邀請連結
├── favicon.svg     # 分頁圖示
└── assets/
    ├── logo.jpg         # 伺服器圖標（1024×1024）
    └── video-cover.jpg  # B 站影片封面（卡片縮圖）
```

## 修改邀請連結

全站共 5 個連結（含審核彈窗內的按鈕）+ 1 個複製按鈕，
搜尋 `discord.gg/dcAKSZcFzu` 全部換掉即可。

## 本機預覽

```bash
cd mlri
python3 -m http.server 8080
# 開 http://localhost:8080
```

## 部署

整個 `mlri/` 資料夾丟上任何靜態托管即可：

- **GitHub Pages**：推到 repo → Settings → Pages → 選 branch root
- **Cloudflare Pages / Netlify / Vercel**：拖曳資料夾上傳
- **自架**：放到 nginx / Apache 的網站根目錄

## 調整

- 加入按鈕會先開「入群審核流程」彈窗（`#reviewModal`），再連到 Discord
- 成員數、建立日期：`index.html` 的 `.stats`
- 規則內容：`#rules` 區塊，卡片照抄格式新增即可（`data-num` 是背景大數字）
- 配色：`style.css` 最上面的 `:root` 變數
- 標籤：跑馬燈與「這裡聊什麼」兩處

## 備註

- 規則文字依 2025-10-24 版本原文照錄，含原文用詞。
- 頁尾已註明「社群自製介紹頁，非 Discord 官方頁面」。
