# Artifacts 視覺化頁面

## 建立 Artifact(把工作成果發佈成 claude.ai 私有網頁)

**指令怎麼下(範例)**
```
# 直接用自然語言描述你要的視覺輸出,Claude 會把 HTML/Markdown 寫成檔案並發佈
幫我做一個 artifact,把這個 PR 走過一遍,diff 旁邊加上行內註解。

# 另一個例子:儀表板
做一個 artifact 儀表板,呈現上週各服務的部署失敗,並在你調查時持續更新。

# 發佈前 Claude 會要求權限,類似:
# Claude wants to publish "Deploy failures by service" (deploy-failures.html) to a private page on claude.ai
# 選 Yes 即發佈,Claude 會印出網址並自動開啟瀏覽器
```

**使用情境大綱**
當終端機純文字不是最適合呈現的媒介時,把成果發佈成一個 claude.ai 上的互動私有網頁。Claude 可主動發佈,也可由你直接要求。

**使用情境範例**
你剛請 Claude 分析了一個大型 PR,純文字 diff 在終端機裡很難讀。你說「幫我做一個 artifact 把這個 PR 走過一遍,diff 用色彩標記嚴重度並在旁邊加註解」,Claude 寫出一個 review.html 並發佈成私有頁面,瀏覽器自動開啟讓你逐段檢視。

---

## 更新 Artifact(同一網址重新發佈、產生新版本)

**指令怎麼下(範例)**
```
# 在同一個 session 裡,直接請 Claude 修改頁面,會發佈到同一個 URL
在摘要圖表下方加上各地區的細分,然後重新發佈。

# 長時間任務也可讓它一邊跑一邊重新發佈(進度頁)
把這份遷移計畫變成 artifact 清單,完成一項就打勾,跳過的就加註記。
```

**使用情境大綱**
請 Claude 改寫已發佈的頁面;Claude 編輯底層檔案並重新發佈到相同網址,每次發佈成為一個版本,已開啟頁面的人會原地看到更新。

**使用情境範例**
你已經發佈了一個部署失敗儀表板分享給團隊。調查有新進展後你說「在摘要圖表下方加上各地區的細分,然後重新發佈」,頁面在同一網址原地更新,同事不必重開連結就看到新內容,而舊版本仍保留在版本清單中。

---

## 跨 session 更新既有 Artifact(用 URL 指定)

**指令怎麼下(範例)**
```
# 新 session 預設只會建立新 artifact,要更新舊的必須給網址
用今天的數字更新 https://claude.ai/code/artifact/5fbea6f3-...
```

**使用情境大綱**
在不同的 session 想更新先前建立的 artifact 時,必須把該 artifact 的 URL 給 Claude。沒有 URL,新 session 一律會建立一個全新的 artifact,而非更新既有的。

**使用情境範例**
昨天你在另一個 session 建了一個每日數據頁並分享出去。今天開新 session,你貼上那個 artifact 的網址說「用今天的數字更新 https://claude.ai/code/artifact/5fbea6f3-...」,Claude 改寫同一頁而不是另起一個新連結,團隊書籤維持有效。

---

## 分享 Artifact 給組織成員(Share 控制項)

**指令怎麼下(範例)**
```
# 分享動作在頁面右上角的 Share 控制項操作,不是終端機指令:
# 1. 在瀏覽器開啟該 artifact
# 2. 點頁首的 Share
# 3. 指定個別成員或選「組織內所有人」
# 4. Copy link 複製連結貼給同事(例如貼到 Slack)
# 可在版本選單選擇分享哪一個版本,或開啟「Always share latest version」
```

**使用情境大綱**
新 artifact 預設只有自己看得到。用頁首 Share 控制項授權給組織內特定人或全體;分享範圍止於同一組織,組織外無法檢視。

**使用情境範例**
你做好一個設計選項比較頁,想給 PM 看。你在瀏覽器打開頁面,點 Share,選「Everyone at PayEasy」,複製連結貼到 Slack。PM 用同組織帳號登入 claude.ai 就能看到你發佈的版本,頁首也顯示你是作者,但對方只能看不能改。

---

## 重開最近的 Artifact / 控制自動開啟瀏覽器

**指令怎麼下(範例)**
```
# 在終端機按快捷鍵重開最近一次的 artifact:
Ctrl+]

# 關閉發佈新 artifact 時自動開啟瀏覽器(PowerShell 設環境變數):
$env:CLAUDE_CODE_ARTIFACT_AUTO_OPEN = "0"
```

**使用情境大綱**
用 Ctrl+] 從終端機隨時重新開啟最近一次發佈的 artifact;若不想每次發佈都自動跳出瀏覽器,設定 CLAUDE_CODE_ARTIFACT_AUTO_OPEN=0。

**使用情境範例**
你在一個會反覆重新發佈的長任務裡,不想每次都被瀏覽器分頁打斷。發 session 前在 PowerShell 執行 $env:CLAUDE_CODE_ARTIFACT_AUTO_OPEN = "0",之後需要看時再按 Ctrl+] 手動把最新版本叫出來。

---

## 用 artifact-design skill 套用內建設計與你的設計系統

**指令怎麼下(範例)**
```
# Claude 建立 artifact 時會自動套用內建設計 skill,通常不需額外下指令。
# 想讓 artifact 符合自家品牌,把設計 token 寫進 CLAUDE.md 或專案 theme 檔讓 Claude 找得到:

## Design system

- Colors: primary #1a4d8f, accent #f59e0b, surface #f8fafc
- Typography: Inter for body, JetBrains Mono for code
- Spacing: 8px scale, 6px border radius
```

**使用情境大綱**
Claude 建立 artifact 時內建的設計 skill 會自動給頁面合宜的配色、字體與版面,並會先尋找專案中既有的設計系統。把設計 token 記在 CLAUDE.md 或 theme 檔,即可讓 artifact 與產品品牌一致。

**使用情境範例**
你不希望每個 artifact 都長得不一樣。你在專案 CLAUDE.md 加一段 Design system,列出主色、強調色、字體與間距尺度。之後 Claude 產生的任何 artifact 都會優先採用這組 token,頁面風格與公司產品一致;優先序是你的指令 > 專案設計系統 > Claude 自選。

---

## 遵守自包含與 CSP 限制(無外部請求 / 無後端 / 單頁)

**指令怎麼下(範例)**
```
# 這是設計約束而非指令。產生 artifact 時讓 Claude 遵守:
做 artifact 時請完全自包含:CSS 與 JS 內嵌,圖片用 data URI,字型用 @font-face data URI,
不要連任何外部 CDN/字型/圖片,也不要用 fetch/XHR/WebSocket;多段內容用頁內錨點不要用相對連結。
```

**使用情境大綱**
每個 artifact 是一個被嚴格 CSP 包住的自包含靜態頁:擋掉所有外部主機的 script/CSS/字型/圖片與 fetch/XHR/WebSocket,沒有後端、單頁、相對連結不會解析,來源檔須為 .html/.htm/.md,渲染後須 16 MiB 以內。

**使用情境範例**
你請 Claude 做一個帶圖表的儀表板 artifact,它沒有去抓 CDN 上的 Chart.js,而是用內嵌 JS 加 SVG 畫圖、字型用 @font-face data URI 內嵌,圖片轉成 data URI;多個區塊之間用頁內錨點而非分頁。這樣在 *.claudeusercontent.com 沙箱裡才不會因 CSP 被擋而靜默失效。

---

## 降低 Artifact 的 token 成本

**指令怎麼下(範例)**
```
# 在需求裡明確要求精簡,降低輸出 token:
做這個 artifact 時:圖表用 SVG 或純 HTML/CSS,不要嵌入點陣圖;
不需要的互動就拿掉;大型資料集請在頁面上做摘要,不要整包內嵌。
```

**使用情境大綱**
產生 artifact 會像一般回應一樣消耗 output token,且帶樣式的頁面比同內容的純文字更耗 token。內嵌 CSS、互動 JS、尤其是 data URI 圖片是主要來源,可透過偏好向量圖、省略不需要的互動、摘要大型資料來壓低成本。

**使用情境範例**
你要把一份很大的查詢結果做成報表 artifact。為了不爆 token,你交代 Claude「圖表用 SVG 不要嵌點陣圖,大型資料集在頁面上做摘要不要整包內嵌」,最後得到一個輕量、發佈也不會因 16 MiB 上限失敗的頁面。

---

## 指定 Artifact 的標題與瀏覽器分頁圖示(favicon)

**指令怎麼下(範例)**
```
# 標題與 emoji 圖示由 Claude 挑,想要特定的就直接講:
把這個 artifact 的標題設成「Q2 部署失敗分析」,分頁圖示用 📊。
```

**使用情境大綱**
Claude 會自動為 artifact 挑一個標題與一個當作瀏覽器分頁圖示的 emoji,兩者會出現在 claude.ai 的 artifact 收藏庫與分享連結中;想要特定標題或圖示時直接在指令裡指定即可。

**使用情境範例**
你一週會發好幾個 artifact,想在收藏庫裡一眼分辨。建立時你說「標題設成『Q2 部署失敗分析』,分頁圖示用 📊」,之後在 claude.ai/code/artifacts 收藏庫與分享給同事的連結裡都能用這個名稱和圖示快速認出。

---

## 瀏覽 Artifact 收藏庫

**指令怎麼下(範例)**
```
# 在瀏覽器開啟你的 artifact 收藏庫(列出你建立過的每一個):
https://claude.ai/code/artifacts

# 也可從任一 artifact 頁首的作者連結進入
```

**使用情境大綱**
claude.ai/code/artifacts 是你的個人收藏庫,列出你建立過的每一個 artifact,可從這裡找回舊頁面;也能從任何 artifact 頁首的作者連結進入。

**使用情境範例**
兩週前你做過一個遷移檢查清單 artifact,連結找不到了。你打開 claude.ai/code/artifacts 收藏庫,用先前指定的標題與 emoji 一眼認出它,點進去取得網址,再回到 Claude Code 說「更新這個 URL」繼續維護。

---

## 關閉 Artifacts(個人 session 層級)

**指令怎麼下(範例)**
```
# 三選一,只影響你自己的 session。

# 1. settings 檔(settings.json):
#   "disableArtifact": true

# 2. 環境變數(PowerShell):
$env:CLAUDE_CODE_DISABLE_ARTIFACT = "1"

# 3. 權限規則:把 Artifact 加入 permissions.deny
```

**使用情境大綱**
不論組織設定為何,都可在自己的 session 關閉 artifacts:用 settings 的 disableArtifact、環境變數 CLAUDE_CODE_DISABLE_ARTIFACT=1,或在 permissions.deny 加入 Artifact 三種方式之一。

**使用情境範例**
你在處理一個含敏感生產資料的 session,不希望任何東西被發佈到 claude.ai。動工前在 PowerShell 執行 $env:CLAUDE_CODE_DISABLE_ARTIFACT = "1",這個 session 就不會發佈 artifact,Claude 改成寫本機 HTML 檔。

---

## 確認可用性需求(發佈失敗時的排查)

**指令怎麼下(範例)**
```
# 不是指令,而是 artifact 無法發佈時要檢查的條件清單:
# - 方案:Team 或 Enterprise(Team 預設開;Enterprise 需管理員開啟)
# - 驗證:已用 /login 登入 claude.ai(API key / gateway token / 雲端憑證不行)
# - 模型供應商:Anthropic API(Bedrock / Vertex AI / Microsoft Foundry 不支援)
# - 組織政策:未啟用 CMEK / HIPAA / Zero Data Retention
# - 介面:Claude Code CLI 或 Claude 桌面版;Agent SDK / GitHub Action / MCP server 預設關閉
```

**使用情境大綱**
當 Claude 回說無法發佈、或只寫了本機 HTML 檔卻沒給連結,代表某項可用性條件未滿足。逐一核對方案、驗證方式、模型供應商、組織政策與執行介面。

**使用情境範例**
你請 Claude 做 artifact,結果它只在專案裡寫了一個 .html 檔卻沒有 claude.ai 連結。你對照清單發現自己這個 session 是用 API key 跑的,於是改用 /login 登入 claude.ai(且確認是 Team 方案、走 Anthropic API),再試一次就能正常發佈。
