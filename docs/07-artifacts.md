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

## 五大用法:可以拿 Artifact 做什麼(What you can build)

**指令怎麼下(範例)**
```
# Artifact 是單一 HTML 頁,凡是 HTML/CSS/內嵌 JS 能表達的都做得到。最常見五種用法:

# 1. Walk through a change:把 diff 或設計變更渲染成頁面,在相關行旁邊加註解,依嚴重度上色。
做一個 artifact 把這個 PR 走過一遍,diff 加上邊註,並依嚴重度為各項發現上色。

# 2. Compare alternatives:同一頁並排多個變體,直接互相比較(版面、文案、API 形狀、實作計畫皆可)。
做一個 artifact,給設定面板四個明顯不同的版面,變化密度與分組,排成格狀並在每個下面加一行取捨說明。

# 3. Tune with interactive controls:綁 sliders/toggles/輸入欄到要調整的參數,即時試值。
做一個 artifact,給緩動曲線、時長、延遲各一個 slider,讓我在這個 transition 上試值,並隨我拖動即時播放動畫。

# 4. Bring the result back to your session:加 export 控制項,把頁面上互動的結果貼回終端機交回給 Claude。
做一個 triage 看板 artifact,每個未解 issue 是一張可拖曳卡片,跨 Now/Next/Later/Cut 欄;加一個「Copy as prompt」按鈕,把最終排序給我貼回這裡。

# 5. Track work in progress:長任務跑的同時讓 Claude 持續更新進度清單,有連結的人就能跟上。
把這份遷移計畫變成 artifact 清單,完成一項就打勾,跳過的就加註記。
```

**使用情境大綱**
Artifact 是單一 HTML 頁,凡 HTML、CSS、內嵌 JavaScript 能表達的都在範圍內。最常見的五種用法:走查變更(Walk through a change,diff 加邊註並依嚴重度上色)、比較備選方案(Compare alternatives,同頁並排多個變體)、互動控制項調參(Tune with interactive controls,sliders/toggles 即時試值)、把結果帶回 session(Bring the result back,加 export 或 Copy as prompt 按鈕把結果貼回終端機)、追蹤進度(Track work in progress,進度清單邊跑邊更新)。

**使用情境範例**
你要請 reviewer 看一個大 PR,純文字 diff 很難讀。你用第一種「Walk through a change」做出帶邊註、依嚴重度上色的 diff 頁;審到一半想比較兩種重構方向,改用「Compare alternatives」把兩個版本並排;接著要微調一段動畫,用「Tune with interactive controls」拉 slider 即時看效果;調定後按頁面上的「Copy as prompt」把參數貼回終端機交給 Claude 套用(Bring the result back);整個遷移過程則用「Track work in progress」清單讓團隊隨時跟上。

---

## 組織管理:admin 開關、RBAC 與保留政策

**指令怎麼下(範例)**
```
# 這些都在 claude.ai admin 後台操作,不是終端機指令:

# 1. 全組織開關 Artifacts:
#    Settings > Claude Code > Capabilities,使用 Artifacts toggle 開或關。

# 2. Enterprise RBAC(以角色細分權限):
#    Settings > Roles,編輯角色,在 Claude Code 群組下設定 Artifacts 權限。

# 3. 保留政策(自動刪除期限):
#    Settings > Data & privacy controls,
#    可分別為「仍屬作者私有」與「已分享」的 artifact 設定不同刪除期限。
```

**使用情境大綱**
Team 與 Enterprise 方案的 admin 從 claude.ai admin 後台管理 artifacts。在 Settings > Claude Code > Capabilities 用 Artifacts toggle 控制全組織開關;Enterprise 啟用 RBAC 時,可在 Settings > Roles 編輯角色、於 Claude Code 群組下指派 Artifacts 權限,把功能限縮到特定角色;在 Settings > Data & privacy controls 設定保留政策,private 與 shared 兩種狀態可各自設定自動刪除期限。

**使用情境範例**
你是組織 admin,想先讓設計與工程兩個角色試用 artifacts。你到 Settings > Claude Code > Capabilities 打開 Artifacts toggle,再到 Settings > Roles 只給這兩個角色 Artifacts 權限;考量合規,你到 Settings > Data & privacy controls 設定私有 artifact 30 天、已分享 artifact 90 天自動刪除,讓資料不會無限期留存。

---

## 企業網路設定:防火牆 allowlist 加入檢視器網域

**指令怎麼下(範例)**
```
# 若組織限制對外連線,需把檢視器沙箱網域加入 allowlist:
*.claudeusercontent.com
claude.ai

# 完整清單見官方 Network access requirements。
```

**使用情境大綱**
claude.ai 上的檢視器是從沙箱來源 *.claudeusercontent.com 載入每個 artifact。若你的組織限制對外網路存取,必須把這個網域連同 claude.ai 一起加入 allowlist,否則同事打開分享連結會看不到內容。

**使用情境範例**
同事回報點開你分享的 artifact 連結是一片空白。你查出公司 proxy 只放行 claude.ai,沒放行檢視器沙箱網域。把 *.claudeusercontent.com 加進 allowlist 後,artifact 就能正常在瀏覽器渲染。

---

## 稽核與合規:audit log 事件與 Compliance API

**指令怎麼下(範例)**
```
# 1. 稽核:發佈、分享、刪除 artifact 都會記在組織 audit log,事件型別為:
#    claude_artifact_*
#    (與 claude.ai 對話中建立的 artifact 同一事件家族)

# 2. Compliance API 三個端點(列出 / 取特定版本 / 刪除):
GET    /v1/compliance/code/artifacts
GET    /v1/compliance/code/artifacts/{artifact_id}/versions/{version_id}
DELETE /v1/compliance/code/artifacts/{artifact_id}
```

**使用情境大綱**
artifact 的發佈、分享、刪除動作都會以 claude_artifact_* 事件型別記入組織的 audit log,便於稽核追蹤。需要程式化管理時,Compliance API 提供三個端點:列出組織的 artifacts、取得某一版本的內容、以及刪除某個 artifact。

**使用情境範例**
法遵團隊要求盤點所有 artifact 並清掉含敏感資料者。你先看 audit log 的 claude_artifact_* 事件確認發佈與分享紀錄,再用 Compliance API 的 GET /v1/compliance/code/artifacts 列出全部、用 GET .../versions/... 調出可疑版本內容核對,最後對需清除者呼叫 DELETE /v1/compliance/code/artifacts/{artifact_id} 移除。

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
# - 介面:Claude Code CLI,或 Claude 桌面版 1.13576.0 以上;Agent SDK / GitHub Action / MCP server 預設關閉,且設定 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC 時也會關閉
```

**使用情境大綱**
當 Claude 回說無法發佈、或只寫了本機 HTML 檔卻沒給連結,代表某項可用性條件未滿足。逐一核對方案、驗證方式、模型供應商、組織政策與執行介面。介面方面要注意:桌面版需 1.13576.0 以上才支援;另外若環境設了 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC,artifacts 也會一併關閉。Artifacts 目前仍為 beta 功能。

**使用情境範例**
你請 Claude 做 artifact,結果它只在專案裡寫了一個 .html 檔卻沒有 claude.ai 連結。你對照清單發現自己這個 session 是用 API key 跑的,於是改用 /login 登入 claude.ai(且確認是 Team 方案、走 Anthropic API),再試一次就能正常發佈。另一次失敗是因為桌面版版本太舊,升級到 1.13576.0 以上後恢復;還有一次是 CI 環境設了 CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC,把該變數拿掉才能發佈。
