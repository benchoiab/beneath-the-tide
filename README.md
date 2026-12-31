# 潮痕以下

《潮痕以下》係一個廣東話密室解謎遊戲。鯨灣邨清拆前一晚，聲音修復員何映雯返到報訊室，追查一場風災入面被剪走嘅四十七秒。

三個房間可以喺今夜同沉夜之間對讀。逐個查看場景物件，用隨身物件操作裝置，喺手記重看證據。遊戲有分層提示、自動存檔同三個結局，睇完結局可以倒返去交檔前再揀。

## 開始玩

喺 Mac 下載同解壓縮呢個私人倉庫後，可以用 Safari 打開 `Game/index.html`。如要喺 iPhone 或 iPad 玩，請用下面嘅 Wi-Fi 方式。

第一章「報訊室」採用四面牆第一身視角。撳場景物件行近，左右掃或者撳兩邊記號轉身，撳向下記號退後。抹玻璃、扭回帶柄都可以單點完成。左上角手記可以翻查線索、短暫顯示觸點、逐層開提示。右上角可以關聲。到「第一章完」嗰幕，再揀「繼續落樓」就會接返原版沉梯間同覆寫室。

進度會留喺遊玩嗰部裝置嘅瀏覽器。要繼續上次嘅調查，請用同一部裝置、同一個瀏覽器同原本嘅網址。

### 喺同一個 Wi-Fi 用 Safari 試玩開發版

1. 喺已安裝 Node.js 嘅 Mac 上，用終端機喺遊戲資料夾執行 `node serve.mjs --lan`。
2. 讓 iPhone 或 iPad 同呢部 Mac 連同一個 Wi-Fi，然後用 Safari 開終端機顯示嘅區域網絡連結。
3. Mac 同終端機開住期間可以繼續玩。瀏覽器存檔跟裝置同連結嘅主機位址保存。

只喺本機試玩時，執行 `node serve.mjs`，再用 Safari 開終端機顯示嘅本機網址。

### 更新試玩版

遊戲原始檔喺 `Game/`。執行 `node --test tests/office.test.mjs` 檢查存檔轉換、解鎖次序同結局，再執行 `node package-safari.mjs` 更新單檔離線版同 `SafariSite/dist`。打包只會更新本機檔案。生成嘅 `潮痕以下-報訊室.html` 可以喺 Mac 用 Safari 離線開啟。

### 裝成 App

用 Xcode 開 [TideArchive.xcodeproj](TideArchive.xcodeproj)，揀 `TideArchive` scheme，再揀 iPhone 或 iPad Simulator 按 Run。裝落實機時，喺 **Signing & Capabilities** 揀自己嘅 Apple Developer Team，再揀已連接嘅裝置按 Run。

App 支援 iOS 16.4 同 iPadOS 16.4 起嘅直向及橫向遊玩。遊戲內容隨 App 安裝，離線可玩。

## 創作同素材

故事、角色同謎題以虛構嘅鯨灣邨為背景。場景用 ImageGen 製作，雨聲同機械音效由 Sound 製作。
