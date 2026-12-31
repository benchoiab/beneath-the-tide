# 潮痕以下

**[直接玩《潮痕以下》六章完整版](https://benchoiab.github.io/beneath-the-tide/)**

**[Play in English](https://benchoiab.github.io/beneath-the-tide/)** · Choose **English** on the title screen or in the notebook. Choose **廣東話** to switch back. The language changes without restarting a puzzle. Turn the safe wheels, connect wires and adjust pressure by touching the objects in the room. Follow the worn clock slip, the occupancy notice and the torn seating plan. Drag or tap to play. Open Notes for sketches, hints and the full story.

封面同左上角手記都可以撳 **English** 或 **廣東話**。六章都可以直接喺場景解謎。對照報時同交更簿，扭櫃門滾輪、駁舊線、撳信箱燈、轉水泵手輪。遇到殘缺嘅圖，留意邊一半仲睇得清。撥分針、穿鞋帶、掛衫同倒水都可以拖動，亦可以逐下撳。機關解啱就會自動打開。◈ 翻睇線索圖，▶ 重播節奏，? 開提示。想追故事可以隨時喺手記翻睇章頭同完整線索。

《潮痕以下》係一個廣東話同英文密室解謎遊戲。鯨灣邨清拆前一晚，聲音修復員何映雯返到報訊室，追查一場風災入面被剪走嘅四十七秒。

六章由報訊室一路行到水底，再返到最初嘅窗前。每一章有自己嘅場景同線索，部分物件會喺之後嘅章節再出現。可以回頭搵遺漏嘅房間。遊戲有三個結局，睇完可以返到交檔前再揀。

| 章節 | 位置 |
| --- | --- |
| 一・潮痕以下 | 報訊室、沉梯間、覆寫室 |
| 二・第十八人 | 鯨灣邨乙座 |
| 三・沒有出口的三樓 | 走廊、電話角、迴旋梯 |
| 四・母親的房間 | 一九九九年嘅屋企 |
| 五・退潮之前 | 沉落水底嘅鯨灣邨 |
| 六・誰在數數 | 最初嘅報訊室 |

## 開始玩

用 iPhone、iPad 或 Mac 嘅 Safari 開 [GitHub Pages 公開版](https://benchoiab.github.io/beneath-the-tide/)，撳「推門入去」就可以玩。唔使登入、安裝 App 或者開住部 Mac。想喺 Mac 離線玩，可以下載同解壓縮呢個倉庫，再用 Safari 打開 `Game/index.html`。

第一章「報訊室」採用四面牆第一身視角。撳場景物件行近，左右掃或者撳兩邊記號轉身，撳向下記號退後。抹玻璃、扭回帶柄都可以單點完成。左上角手記可以翻查線索、短暫顯示觸點、逐層開提示。右上角可以關聲。離開報訊室之後繼續左右掃。喺細屏幕，左右掃亦會帶你睇同一幅場景兩邊。手記嘅「章節同地點」可以重訪已開嘅章節，已解開嘅機關會保持原樣。

之前已經睇過短版結局嘅存檔會接去第一章尾聲。進度會留喺遊玩嗰部裝置嘅瀏覽器。公開版同私人版嘅存檔各自獨立。要繼續上次嘅調查，請用同一部裝置、同一個瀏覽器同原本嘅網址。

### 喺同一個 Wi-Fi 用 Safari 試玩開發版

1. 喺已安裝 Node.js 嘅 Mac 上，用終端機喺遊戲資料夾執行 `node serve.mjs --lan`。
2. 讓 iPhone 或 iPad 同呢部 Mac 連同一個 Wi-Fi，然後用 Safari 開終端機顯示嘅區域網絡連結。
3. Mac 同終端機開住期間可以繼續玩。瀏覽器存檔跟裝置同連結嘅主機位址保存。

只喺本機試玩時，執行 `node serve.mjs`，再用 Safari 開終端機顯示嘅本機網址。

### 更新試玩版

GitHub Pages 由 `gh-pages` 分支根目錄發佈。更新公開版時，將 `main` 分支入面 `Game/` 嘅內容同步到 `gh-pages` 根目錄，保留 `.nojekyll`。

遊戲原始檔喺 `Game/`。執行 `node --test tests/*.test.mjs` 檢查存檔轉換、解鎖次序同結局，再執行 `node package-safari.mjs` 更新單檔離線版同 `SafariSite/dist`。打包只會更新本機檔案。生成嘅 `潮痕以下-六章完整版.html` 可以喺 Mac 用 Safari 離線開啟。

### 裝成 App

用 Xcode 開 [TideArchive.xcodeproj](TideArchive.xcodeproj)，揀 `TideArchive` scheme，再揀 iPhone 或 iPad Simulator 按 Run。裝落實機時，喺 **Signing & Capabilities** 揀自己嘅 Apple Developer Team，再揀已連接嘅裝置按 Run。

App 支援 iOS 16.4 同 iPadOS 16.4 起嘅直向及橫向遊玩。遊戲內容隨 App 安裝，離線可玩。

## 創作同素材

故事、角色同謎題以虛構嘅鯨灣邨為背景。場景用 ImageGen 製作，雨聲同機械音效由 Sound 製作。

## 字體

封面題字使用 [馬善政毛筆楷書](https://github.com/google/fonts/tree/main/ofl/mashanzheng)，章名、手寫字跡同部分標題使用 [霞鶩文楷繁體](https://github.com/google/fonts/tree/main/ofl/lxgwwenkaitc)。兩款都已按遊戲用字製成 WOFF2 子集，隨遊戲載入，唔需要連接外部字庫。原有版權及 SIL Open Font License 條款見 [馬善政](Game/assets/MaShanZheng-OFL.txt) 同 [霞鶩文楷](Game/assets/WenKai-OFL.txt)。內文優先用裝置上嘅蘋方香港。
