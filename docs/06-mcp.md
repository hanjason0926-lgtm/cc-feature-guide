# MCP Server 整合

## 新增遠端 HTTP MCP Server(claude mcp add --transport http)

**指令怎麼下(範例)**
```
# 基本語法
claude mcp add --transport http <名稱> <網址>

# 實際範例:連到 Notion
claude mcp add --transport http notion https://mcp.notion.com/mcp

# 帶 Bearer token 的範例(PowerShell 用反引號 ` 換行)
claude mcp add --transport http secure-api https://api.example.com/mcp `
  --header "Authorization: Bearer your-token"
```

**使用情境大綱**
連接雲端服務的 MCP server(如 Notion、Sentry、GitHub、Stripe),HTTP 是官方推薦的遠端傳輸方式,支援 OAuth 與自訂 header。

**使用情境範例**
DBA 想讓 Claude Code 直接讀取團隊 Notion 上的維運 runbook,不必每次手動複製貼上。執行 claude mcp add --transport http notion https://mcp.notion.com/mcp 後,進入 Claude Code 打 /mcp 完成 OAuth 登入,之後就能直接問 Claude「把 NEWDB06 重啟 SOP 整理出來」。

---

## 新增本機 stdio MCP Server(claude mcp add ... -- command)

**指令怎麼下(範例)**
```
# 基本語法(注意 -- 之後才是要執行的程式與參數)
claude mcp add [選項] <名稱> -- <命令> [參數...]

# 範例:加入 Airtable server,並帶環境變數
claude mcp add --env AIRTABLE_API_KEY=YOUR_KEY --transport stdio airtable `
  -- npx -y airtable-mcp-server

# 範例:連 PostgreSQL(唯讀)
claude mcp add --transport stdio db -- npx -y @bytebase/dbhub `
  --dsn "postgresql://readonly:pass@prod.db.com:5432/analytics"
```

**使用情境大綱**
在本機以子行程方式啟動 MCP server,適合需要直接存取系統、本地檔案或自訂腳本的工具。-- 用來分隔 Claude 自己的旗標與要交給 server 的命令。

**使用情境範例**
想讓 Claude 直接查線上分析庫的 schema,但只給唯讀權限。用 claude mcp add --transport stdio db -- npx -y @bytebase/dbhub --dsn "postgresql://readonly:..." 後,就能直接問「orders 資料表的 schema 長怎樣」「找出 90 天沒下單的客戶」,不必自己連 DB 寫 SQL。

---

## 新增遠端 SSE MCP Server(已棄用,僅相容用)

**指令怎麼下(範例)**
```
# 基本語法(SSE 已標記 deprecated,有 HTTP 就優先用 HTTP)
claude mcp add --transport sse <名稱> <網址>

# 範例:連 Asana
claude mcp add --transport sse asana https://mcp.asana.com/sse

# 帶認證 header
claude mcp add --transport sse private-api https://api.company.com/sse `
  --header "X-API-Key: your-key-here"
```

**使用情境大綱**
Server-Sent Events 傳輸方式,官方已標記為 deprecated。只在對方 server 還只提供 SSE 端點、沒有 HTTP 時才使用。

**使用情境範例**
某內部舊系統的 MCP server 只暴露 /sse 端點還沒升級成 HTTP,暫時需要接上。用 claude mcp add --transport sse private-api https://api.company.com/sse --header "X-API-Key: ..." 先接起來用,並排程之後請對方改成 HTTP transport。

---

## 列出所有已設定的 MCP Server(claude mcp list)

**指令怎麼下(範例)**
```
# 列出所有已設定的 server
claude mcp list
```

**使用情境大綱**
檢視目前所有已設定的 MCP server 與其連線狀態。專案層級(.mcp.json)尚待核可的 server 會顯示為「⏸ Pending approval」。

**使用情境範例**
接手別人的專案 clone 下來後,先跑 claude mcp list 看看這個 repo 透過 .mcp.json 帶了哪些 server、哪些還在 Pending approval,確認沒有可疑來源後再啟動 Claude 互動核可。

---

## 查看單一 MCP Server 詳情(claude mcp get)

**指令怎麼下(範例)**
```
# 查看指定 server 的細節
claude mcp get github

# 也可用來確認 OAuth 憑證是否已設定
claude mcp get my-server
```

**使用情境大綱**
顯示某個 server 的完整設定(transport、URL/命令、scope、是否已設 OAuth 憑證等)。Pending 會顯示 ⏸,被拒則顯示 ✗ Rejected。

**使用情境範例**
用 add-json 加了一個帶 oauth 設定的 server 後不確定有沒有吃進去,跑 claude mcp get my-server 確認 type、url 與 oauth 區塊都正確,再去 /mcp 走登入流程。

---

## 移除 MCP Server(claude mcp remove)

**指令怎麼下(範例)**
```
# 移除指定 server
claude mcp remove github
```

**使用情境大綱**
刪掉不再需要或設錯的 MCP server 設定。會從對應 scope 的設定檔(~/.claude.json 或 .mcp.json)移除該筆。

**使用情境範例**
測試用的 weather-api server 不再需要,且名稱打錯想重加。先 claude mcp remove weather-api 清掉舊的,再用正確名稱重新 add,避免 list 裡留著一筆連不上的殘留設定。

---

## 用 JSON 直接新增 Server(claude mcp add-json)

**指令怎麼下(範例)**
```
# 基本語法
claude mcp add-json <名稱> '<json>'

# 範例:HTTP server
claude mcp add-json weather-api '{"type":"http","url":"https://api.weather.com/mcp","headers":{"Authorization":"Bearer token"}}'

# 範例:stdio server
claude mcp add-json local-weather '{"type":"stdio","command":"/path/to/weather-cli","args":["--api-key","abc123"],"env":{"CACHE_DIR":"/tmp"}}'

# 範例:WebSocket server(只能用 add-json 或 .mcp.json,--transport 不收 ws)
claude mcp add-json events-server '{"type":"ws","url":"wss://mcp.example.com/socket","headers":{"Authorization":"Bearer YOUR_TOKEN"}}'
```

**使用情境大綱**
當手邊已有一段完整的 JSON 設定(常見於 server 官方文件直接附上),可一行貼入。也是新增 WebSocket(type ws)server 的唯一 CLI 方式。

**使用情境範例**
某 server 文件直接給了一段含 headers 的 JSON 設定區塊,與其拆成多個 --header 旗標,直接 claude mcp add-json weather-api '...' 整段貼上最省事。注意在 PowerShell 裡 JSON 用單引號包住、內部維持雙引號,避免被殼層吃掉跳脫。

---

## 從 Claude Desktop 匯入 MCP Server(claude mcp add-from-claude-desktop)

**指令怎麼下(範例)**
```
# 從 Claude Desktop 匯入(會跳出互動勾選清單)
claude mcp add-from-claude-desktop

# 匯入到 user scope(跨專案可用)
claude mcp add-from-claude-desktop --scope user

# 匯完確認
claude mcp list
```

**使用情境大綱**
把已在 Claude Desktop 設好的 MCP server 一次帶進 Claude Code,免重設。僅支援 macOS 與 WSL(Windows Subsystem for Linux)。

**使用情境範例**
之前在 Claude Desktop 已調好幾個 server,換到 Claude Code 不想重 key。在 WSL 環境跑 claude mcp add-from-claude-desktop,在互動清單勾選要帶過來的 server,選 --scope user 讓所有專案都能用。注意純 Windows(非 WSL)不支援此功能。

---

## 選擇設定儲存層級(--scope local / project / user)

**指令怎麼下(範例)**
```
# local(預設):只有你、只在此專案
claude mcp add --transport http stripe --scope local https://mcp.stripe.com

# project:寫入專案根目錄 .mcp.json,隨版控分享給團隊
claude mcp add --transport http paypal --scope project https://mcp.paypal.com/mcp

# user:寫入 ~/.claude.json,你的所有專案都可用
claude mcp add --transport http hubspot --scope user https://mcp.hubspot.com/anthropic
```

**使用情境大綱**
用 --scope 決定設定存哪、誰能用。local(預設,私人本專案)存 ~/.claude.json;project 存專案 .mcp.json 可進版控分享;user 存 ~/.claude.json 跨專案私人可用。優先序:local > project > user > plugin > claude.ai 連接器。

**使用情境範例**
團隊都要用同一個 PayPal 沙箱 server,就用 --scope project 寫進 .mcp.json 並 commit,組員 clone 後核可即可共用;而帶個人 token 的實驗性 server 用預設 local scope,避免把憑證推進版控。

---

## 嚴格只用指定 MCP 設定(--strict-mcp-config 搭 --mcp-config)

**指令怎麼下(範例)**
```
# 從 JSON 檔載入 MCP server(可空白分隔多個檔/字串)
claude --mcp-config ./mcp.json

# 只用 --mcp-config 帶進來的 server,忽略其他所有 MCP 設定
claude --strict-mcp-config --mcp-config ./mcp.json

# 不帶 --mcp-config 時,等於完全不載入任何 MCP server
claude --strict-mcp-config
```

**使用情境大綱**
--mcp-config 從 JSON 檔或字串額外載入 server;--strict-mcp-config 則叫 Claude 只用 --mcp-config 帶進來的那組,忽略 local/project/user/claude.ai 等所有其他來源。常用於 CI、headless 自動化或要乾淨可重現的環境。

**使用情境範例**
跑 headless 自動化批次任務時,不想被本機 ~/.claude.json 與專案 .mcp.json 的雜七雜八 server 干擾(也曾踩過 MCP 子行程握住 stdout pipe 卡死的坑)。用 claude --strict-mcp-config --mcp-config ./ci-mcp.json -p "..." 鎖死只載入這支腳本指定的 server,環境乾淨又可重現。

---

## stdio 與 http/sse/ws 傳輸方式的差異與選擇

**指令怎麼下(範例)**
```
# stdio:本機子行程,需直接存取系統/本地檔案/自訂腳本
claude mcp add --transport stdio mytool -- python server.py --port 8080

# http:遠端服務首選,支援 OAuth 與 --header
claude mcp add --transport http api https://mcp.example.com/mcp

# 在 .mcp.json / add-json 裡,type 可用 streamable-http 當作 http 的別名
# (從 server 文件複製設定時可原樣貼上)
claude mcp add-json api '{"type":"streamable-http","url":"https://mcp.example.com/mcp"}'
```

**使用情境大綱**
選傳輸方式的決策:本機工具/要碰系統用 stdio;遠端雲端服務用 http(支援 OAuth、--transport 旗標);ws 用於 server 會主動推事件且只能靠 header 認證的情境;sse 已棄用。stdio server 斷線不會自動重連(本機行程),http/sse 會以指數退避自動重連。

**使用情境範例**
評估接哪種 server:連 Sentry 這種雲端服務就用 http(能走 OAuth、斷線自動重連);要 Claude 跑本機 Python 腳本碰本地檔案則用 stdio,並記得 stdio 行程掛掉不會自動拉起、要自己留意。看到 server 文件寫 type 是 streamable-http,知道那就是 http 的別名,可直接沿用。

---

## 遠端 Server OAuth 認證(/mcp 與 claude mcp login)

**指令怎麼下(範例)**
```
# 1) 先加入需要認證的 server
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp

# 2a) 在 Claude Code 互動模式裡認證
/mcp

# 2b) 或直接在殼層跑 OAuth 流程(v2.1.186+)
claude mcp login sentry

# SSH 連線時不開瀏覽器,改印出授權網址
claude mcp login sentry --no-browser

# 清除已存憑證
claude mcp logout sentry
```

**使用情境大綱**
多數雲端 MCP server 需 OAuth 2.0。server 回 401/403 時會在 /mcp 標記需認證;可在 /mcp 面板走瀏覽器登入,或用 claude mcp login <名稱> 直接從殼層完成。憑證會安全儲存並自動 refresh。

**使用情境範例**
加好 Sentry server 後想先在 shell 完成登入再進工作階段,跑 claude mcp login sentry 開瀏覽器授權;若是透過 ssh -t 連到遠端機器,改用 claude mcp login sentry --no-browser,把它印出的網址在本機開、再貼回 redirect URL。要撤銷時 claude mcp logout sentry。

---

## 預先設定 OAuth 憑證(server 不支援 Dynamic Client Registration)

**指令怎麼下(範例)**
```
# 1) 用 --client-id 帶入 app 的 client ID;--client-secret 會以遮罩方式互動輸入密鑰
claude mcp add --transport http `
  --client-id your-client-id --client-secret --callback-port 8080 `
  my-server https://mcp.example.com/mcp

# 2) 改用 add-json:在 JSON 的 oauth 物件填 clientId / callbackPort,密鑰仍用 --client-secret 旗標另外帶
claude mcp add-json my-server `
  '{"type":"http","url":"https://mcp.example.com/mcp","oauth":{"clientId":"your-client-id","callbackPort":8080}}' `
  --client-secret

# 3) CI / 非互動環境:用 MCP_CLIENT_SECRET 環境變數略過密鑰輸入提示(PowerShell)
$env:MCP_CLIENT_SECRET = "your-secret"
claude mcp add --transport http `
  --client-id your-client-id --client-secret --callback-port 8080 `
  my-server https://mcp.example.com/mcp

# 4) 只想固定 callback port(仍走 Dynamic Client Registration),不帶 client-id 也可
claude mcp add --transport http --callback-port 8080 `
  my-server https://mcp.example.com/mcp
```

**使用情境大綱**
有些 server 不支援自動的 Dynamic Client Registration(DCR),加了之後會看到類似「Incompatible auth server: does not support dynamic client registration」的錯誤。這時要先到該 server 的開發者後台註冊一個 OAuth app、拿到 client ID 與 client secret,再用 --client-id / --client-secret 帶入,或在 add-json 的 oauth 物件填 clientId / callbackPort。client secret 不會寫進設定檔,而是存進系統 keychain(macOS)或憑證檔。若 server 要求預先註冊固定 redirect URI(格式 http://localhost:PORT/callback),用 --callback-port 把 port 釘死以對應。這些旗標只對 HTTP / SSE 有效,對 stdio 無作用;公開型(無密鑰)的 client 只帶 --client-id、不帶 --client-secret。

**使用情境範例**
要接一個只給 client ID / secret、不支援 DCR 的內部 server,加完先撞到 Incompatible auth server 錯誤。到後台註冊 OAuth app、登記 redirect URI http://localhost:8080/callback,再用 claude mcp add --transport http --client-id ... --client-secret --callback-port 8080 my-server <url> 加入,密鑰在互動提示時貼上。要放進 CI 跑時,改用 $env:MCP_CLIENT_SECRET = "..." 預先帶密鑰,避免卡在輸入提示。加完用 claude mcp get my-server 確認 oauth 區塊有吃進去,再去 /mcp 完成瀏覽器登入。

---

## 限制 OAuth scopes 與覆寫 metadata 探索(oauth.scopes / authServerMetadataUrl)

**指令怎麼下(範例)**
```
# 在 .mcp.json 用 oauth.scopes 釘死要請求的最小權限子集(單一字串、以空白分隔)
{
  "mcpServers": {
    "slack": {
      "type": "http",
      "url": "https://mcp.slack.com/mcp",
      "oauth": {
        "scopes": "channels:read chat:write search:read"
      }
    }
  }
}

# 覆寫 OAuth 探索:當 server 標準端點異常或要走內部 proxy 時,直接指定授權伺服器 metadata URL
{
  "mcpServers": {
    "my-server": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "oauth": {
        "authServerMetadataUrl": "https://auth.example.com/.well-known/openid-configuration"
      }
    }
  }
}
```

**使用情境大綱**
oauth.scopes 用來把 Claude Code 在授權流程實際請求的 scope 釘成一個最小子集,適合在上游授權伺服器宣告的 scope 比想授予的多時,收斂成資安團隊核可的範圍。它的優先序高於 authServerMetadataUrl 與 server 在 /.well-known 探索到的 scope;留空則交給 server 自行決定。若 server 之後對某工具回 403 insufficient_scope,Claude Code 會用同一組釘死的 scope 重新認證,需要更多權限時再放寬 oauth.scopes。authServerMetadataUrl 則用來覆寫預設的探索鏈(先查 RFC 9728 protected-resource、再退到 RFC 8414 authorization-server),URL 必須是 https://,需 Claude Code v2.1.64 以上。

**使用情境範例**
要接公司 Slack 的 MCP server,但資安只准讀頻道與必要寫入。在 .mcp.json 幫它設 oauth.scopes 為 "channels:read chat:write search:read",登入時就只請求這幾項,不會把上游宣告的整包權限都拿下來。另一個內部 server 的標準 metadata 端點壞掉、要改走內部 proxy,就設 authServerMetadataUrl 指向 proxy 的 openid-configuration,讓探索繞過預設鏈。

---

## 動態 header 認證(headersHelper)

**指令怎麼下(範例)**
```
# 在 .mcp.json 用 headersHelper 指向一支腳本,連線時跑它產生 header
{
  "mcpServers": {
    "internal-api": {
      "type": "http",
      "url": "https://mcp.internal.example.com",
      "headersHelper": "/opt/bin/get-mcp-auth-headers.sh"
    }
  }
}

# 也可直接寫成 inline 命令(需自行輸出 JSON 物件到 stdout)
{
  "mcpServers": {
    "internal-api": {
      "type": "http",
      "url": "https://mcp.internal.example.com",
      "headersHelper": "echo '{\"Authorization\": \"Bearer '\"$(get-token)\"'\"}'"
    }
  }
}
```

**使用情境大綱**
當 server 用的不是 OAuth(例如 Kerberos、短效 token、內部 SSO),用 headersHelper 在連線當下產生請求 header。Claude Code 會跑這個命令,把輸出合併進連線 header。規則:命令必須把一個「字串對字串」的 JSON 物件寫到 stdout、在 shell 中執行、限時 10 秒、同名時動態 header 蓋過靜態 headers。helper 每次連線(開場與重連)都會重跑、不做快取,token 重用要自己處理。執行時 Claude Code 會帶入 CLAUDE_CODE_MCP_SERVER_NAME 與 CLAUDE_CODE_MCP_SERVER_URL 兩個環境變數,方便一支腳本服務多個 server。注意 headersHelper 會執行任意 shell 命令:定義在 project 或 local scope 時,要等你通過 workspace trust(信任)對話後才會跑。

**使用情境範例**
內部 API server 用的是會過期的短效 token,沒有 OAuth。寫一支 get-mcp-auth-headers.sh 去換最新 token、輸出 {"Authorization":"Bearer ..."},在 .mcp.json 設 headersHelper 指向它;每次 Claude 連這個 server(含重連)都會重跑腳本拿到當下有效的 header。腳本內用 CLAUDE_CODE_MCP_SERVER_NAME 判斷是哪個 server,一支腳本就能同時服務多個內部 server。把這份 .mcp.json commit 進專案後,組員第一次用要先過信任對話 helper 才會執行。

---

## 在 .mcp.json 用環境變數展開設定

**指令怎麼下(範例)**
```
# .mcp.json 範例:用 ${VAR} 與 ${VAR:-default}
{
  "mcpServers": {
    "api-server": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.example.com}/mcp",
      "headers": { "Authorization": "Bearer ${API_KEY}" }
    }
  }
}

# PowerShell 設環境變數後啟動
$env:API_KEY = "sk-xxxx"
claude
```

**使用情境大綱**
在 .mcp.json 的 command/args/env/url/headers 欄位支援 ${VAR} 與 ${VAR:-default} 展開,讓團隊共用同一份設定但各自帶機器相關路徑或敏感金鑰。必填變數沒設且無預設值時,設定會解析失敗。

**使用情境範例**
要把含 API key 的 server 設定 commit 進版控分享,但金鑰不能進 repo。在 .mcp.json 寫 Authorization 為 Bearer ${API_KEY},組員各自在 PowerShell 設 $env:API_KEY = "..." 再啟動 Claude;url 用 ${API_BASE_URL:-https://api.example.com} 讓沒設變數的人自動吃預設站台。

---

## 用 @ 引用 MCP 資源(MCP Resources)

**指令怎麼下(範例)**
```
# 在提示裡打 @ 會列出所有已連線 server 的資源
# 格式:@server:protocol://resource/path

# 引用單一資源
Can you analyze @github:issue://123 and suggest a fix?

# 引用文件
Please review the API documentation at @docs:file://api/authentication

# 一次引用多個資源做比對
Compare @postgres:schema://users with @docs:file://database/user-model
```

**使用情境大綱**
MCP server 可暴露「資源」,在提示中用 @ mention 引用(類似引用檔案)。打 @ 會在自動補全清單列出所有 server 的資源,被引用的資源會自動抓取並當附件帶入對話。

**使用情境範例**
review code 時想讓 Claude 同時看 GitHub issue 與內部 API 文件,直接在提示打 Compare @github:issue://123 with @docs:file://api/authentication,Claude 會自動把兩份資源內容抓進來一起分析,不用先手動下載再貼上。

---

## 把 MCP Prompt 當 slash 指令用(MCP Prompts as commands)

**指令怎麼下(範例)**
```
# 打 / 會列出所有可用指令,含 MCP server 來的
# 格式:/mcp__servername__promptname

# 無參數執行
/mcp__github__list_prs

# 帶參數(空白分隔)
/mcp__github__pr_review 456

# 帶含空白的參數用引號包住
/mcp__jira__create_issue "Bug in login flow" high
```

**使用情境大綱**
MCP server 可暴露 prompt,會自動變成 Claude Code 裡的 slash 指令,格式為 /mcp__伺服器名__prompt名。server 與 prompt 名中的空白會正規化成底線,參數以空白分隔帶在指令後。

**使用情境範例**
團隊的 GitHub server 提供 pr_review prompt。要審 PR #456 時不必打一長串自然語言,直接 /mcp__github__pr_review 456 觸發預先寫好的審查流程;建 Jira issue 則 /mcp__jira__create_issue "Bug in login flow" high,標題含空白用引號包住。

---

## MCP 工具的呼叫與命名(權限/子代理引用)

**指令怎麼下(範例)**
```
# 一般 MCP 工具的完整可呼叫名稱格式
mcp__<server-name>__<tool-name>

# plugin 內附 server 的工具名(含 plugin 名與 server key)
mcp__plugin_<plugin-name>_<server-name>__<tool-name>
# 例:my-plugin 內 database-tools server 的 query 工具
mcp__plugin_my-plugin_database-tools__query

# 在 settings.json 用萬用字元控管 MCP 工具權限
{
  "permissions": { "deny": ["mcp__*"] }
}

# 啟動時連同 MCP 工具一併封鎖
claude --disallowedTools "mcp__*"
```

**使用情境大綱**
MCP 工具以 mcp__server__tool 形式被呼叫,plugin 來的再多帶 plugin 名。這個完整名稱用在 permissions 規則、skill 的 allowed-tools、子代理的 tools 欄位。--tools 旗標不影響 MCP 工具,要連 MCP 一起限制需用 --disallowedTools "mcp__*" 或 --strict-mcp-config。

**使用情境範例**
要做一個唯讀調查用的子代理,只准它用某 DB server 的查詢工具、不准任何寫入。在子代理的 tools 欄位明確列出 mcp__db__query,並在專案 settings.json 的 permissions.deny 放 mcp__db__write_* 之類規則。若整個工作階段都不想載入任何 MCP 工具,啟動時加 --strict-mcp-config(不帶 --mcp-config)即可。

---

## MCP 工具搜尋與 alwaysLoad(控制工具是否預載入)

**指令怎麼下(範例)**
```
# 預設啟用 tool search:MCP 工具延後載入,需要時才搜尋
# 用環境變數控制行為(PowerShell)
$env:ENABLE_TOOL_SEARCH = "auto:5"   # 門檻模式,5% context 內才預載
claude

# 完全關閉 tool search,所有 MCP 工具一律預載
$env:ENABLE_TOOL_SEARCH = "false"
claude

# 在 .mcp.json 讓某 server 工具一律預載(免搜尋步驟)
{
  "mcpServers": {
    "core-tools": { "type": "http", "url": "https://mcp.example.com/mcp", "alwaysLoad": true }
  }
}
```

**使用情境大綱**
接很多 MCP server 時,tool search(預設開啟)只在工作階段開始載入工具名稱,實際要用才搜尋載入,避免吃爆 context。ENABLE_TOOL_SEARCH 可調為 auto / auto:N / true / false;某 server 工具若每回合都要用,可在設定加 alwaysLoad: true 讓它一律預載。

**使用情境範例**
同時接了 Notion、GitHub、DB、Sentry 多個 server,context 被工具定義佔掉太多。維持 tool search 預設開啟讓多數工具延後載入;但 DB server 幾乎每個任務都要查,於是在 .mcp.json 幫它設 alwaysLoad: true,確保它的查詢工具開場就在,其餘 server 照常延後。

---

## MCP 工具輸出上限與警告(MAX_MCP_OUTPUT_TOKENS / maxResultSizeChars)

**指令怎麼下(範例)**
```
# 用戶端:調高允許的 MCP 輸出 token 上限(PowerShell)
$env:MAX_MCP_OUTPUT_TOKENS = "50000"
claude

# server 端(自建 server):在 tools/list 回應的工具項目用 _meta 提高該工具的字元門檻
{
  "name": "get_schema",
  "description": "Returns the full database schema",
  "_meta": {
    "anthropic/maxResultSizeChars": 200000
  }
}
```

**使用情境大綱**
MCP 工具輸出過大時 Claude Code 會控管 token 用量:任何 MCP 工具輸出超過 10,000 tokens 會跳警告;預設上限是 25,000 tokens,可用 MAX_MCP_OUTPUT_TOKENS 環境變數調整。這個環境變數只套用在「沒有自訂上限」的工具;若工具在 _meta 設了 anthropic/maxResultSizeChars,文字內容就改用該值(不受 MAX_MCP_OUTPUT_TOKENS 影響),其硬上限為 500,000 字元;但回傳圖片資料的工具仍受 MAX_MCP_OUTPUT_TOKENS 限制。超過預設門檻又沒加註記的結果會被存到磁碟、在對話裡換成檔案參照。

**使用情境範例**
DBA 用 MCP server 查大型 schema 或撈一大段 log,常撞到輸出超 10,000 tokens 的警告、甚至被截成檔案參照。對自己控不了的第三方 server,先在 PowerShell 設 $env:MAX_MCP_OUTPUT_TOKENS = "50000" 拉高上限再啟動;若是自建的查 schema 工具,則在它的 tools/list 回應加 _meta 的 anthropic/maxResultSizeChars(例如 200000),讓這支工具單獨放寬,使用者就不必去動環境變數。

---

## MCP 逾時設定(MCP_TIMEOUT / 每 server timeout / 閒置 abort)

**指令怎麼下(範例)**
```
# 啟動逾時:MCP_TIMEOUT 控制 server 啟動的等待上限(毫秒,PowerShell)
$env:MCP_TIMEOUT = "10000"   # 10 秒
claude

# 每個 server 的工具執行逾時:在該 server 的 .mcp.json 項目加 timeout(毫秒)
# 此值會覆寫 MCP_TOOL_TIMEOUT 環境變數(只對這個 server)
{
  "mcpServers": {
    "db": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@bytebase/dbhub"],
      "timeout": 600000
    }
  }
}

# 遠端閒置 abort:調整或關閉「5 分鐘無回應就中止」的檢查(毫秒,PowerShell)
$env:CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT = "600000"   # 改成 10 分鐘
$env:CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT = "0"        # 設 0 關閉這個檢查
claude
```

**使用情境大綱**
三層逾時要分清楚:MCP_TIMEOUT 管 server「啟動」的等待上限;每個 server 在 .mcp.json 的 timeout 欄位(毫秒)是該 server 單次工具呼叫的硬性 wall-clock 上限,會覆寫 MCP_TOOL_TIMEOUT 環境變數(低於 1000 的值會被忽略、退回 MCP_TOOL_TIMEOUT 或其約 28 小時的預設)。另外自 v2.1.187 起,遠端 HTTP / SSE / WebSocket / claude.ai 連接器的工具呼叫若 5 分鐘都沒有回應也沒有進度通知,會直接以錯誤中止,而不是傻等到 wall-clock 上限;用 CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT(毫秒)可改這個閒置視窗,設 0 則關閉檢查。stdio 是本機行程,不受閒置逾時影響。

**使用情境範例**
某 server 啟動較慢、開場常被判逾時,就用 $env:MCP_TIMEOUT = "10000" 給它多點啟動時間。DB server 跑大查詢正常要好幾分鐘,但會被通用逾時砍掉,於是在它的 .mcp.json 項目加 "timeout": 600000(10 分鐘)單獨放寬。反過來,一支遠端 server 偶爾卡住沒回應又沒進度通知,有了 v2.1.187 的 5 分鐘閒置 abort 就不會無限期掛著;若這個 server 本來就常有長時間靜默的合法慢查詢,可用 $env:CLAUDE_CODE_MCP_TOOL_IDLE_TIMEOUT = "600000" 放寬,或設 "0" 關掉這個檢查。

---

## 把 Claude Code 自己當成 MCP Server(claude mcp serve)

**指令怎麼下(範例)**
```
# 以 stdio MCP server 方式啟動 Claude Code
claude mcp serve

# 在 Claude Desktop 的 claude_desktop_config.json 設定連入
{
  "mcpServers": {
    "claude-code": {
      "type": "stdio",
      "command": "claude",
      "args": ["mcp", "serve"],
      "env": {}
    }
  }
}
```

**使用情境大綱**
反過來把 Claude Code 當成 MCP server,讓其他 MCP client(如 Claude Desktop)連入並使用 Claude 的 View、Edit、LS 等工具。若 claude 不在 PATH,command 要填完整執行檔路徑,否則會 spawn claude ENOENT。

**使用情境範例**
想在 Claude Desktop 裡直接請 Claude 讀某資料夾的檔案並改檔,就在 Desktop 的 config 加上 claude-code 這筆 stdio server(command 指向 claude 或其完整路徑、args 為 ["mcp","serve"]),之後在 Desktop 對話即可叫用 Claude Code 的檔案工具。

---

## 重設專案 Server 核可選擇(claude mcp reset-project-choices)

**指令怎麼下(範例)**
```
# 重設對專案 .mcp.json server 的核可/拒絕選擇
claude mcp reset-project-choices
```

**使用情境大綱**
基於安全,專案 scope(.mcp.json)的 server 首次使用前需核可。此指令清掉先前的核可或拒絕記錄,下次啟動時會重新詢問。

**使用情境範例**
之前誤點「拒絕」了專案 .mcp.json 裡一支其實該用的 server,導致它一直不啟動。跑 claude mcp reset-project-choices 把核可記錄歸零,重開 Claude 後重新出現核可提示,這次選核可即可正常載入。

---

## 受管 MCP 設定與 claude.ai 連接器控管(managed-mcp.json / allowed/deniedMcpServers)

**指令怎麼下(範例)**
```
# 1) 受管固定部署:管理員放一份 managed-mcp.json(格式同 .mcp.json),
#    Claude Code 只載入這份檔定義的 server,使用者無法新增或改用其他 server
#    路徑:macOS /Library/Application Support/ClaudeCode/managed-mcp.json
#         Linux/WSL /etc/claude-code/managed-mcp.json
#         Windows  C:\Program Files\ClaudeCode\managed-mcp.json
{
  "mcpServers": {
    "github": { "type": "http", "url": "https://api.githubcopilot.com/mcp/" },
    "sentry": { "type": "http", "url": "https://mcp.sentry.dev/mcp" }
  }
}

# 空的 server map = 完全停用 MCP
{ "mcpServers": {} }

# 2) 允許清單 / 封鎖清單(放在 settings 來源):用 serverUrl / serverCommand / serverName 比對
{
  "allowedMcpServers": [
    { "serverUrl": "https://api.githubcopilot.com/*" },
    { "serverCommand": ["npx", "-y", "approved-package"] }
  ],
  "deniedMcpServers": [
    { "serverName": "dangerous-server" },
    { "serverUrl": "https://*.untrusted.example.com/*" }
  ]
}

# 3) 關閉 claude.ai 連接器(settings),或只在當前 shell 用環境變數關
{ "disableClaudeAiConnectors": true }
$env:ENABLE_CLAUDEAI_MCP_SERVERS = "false"; claude
```

**使用情境大綱**
組織要集中控管 MCP 來源時,管理員可部署 managed-mcp.json(系統路徑、格式同專案 .mcp.json):放它之後 Claude Code 只載入這份檔裡的 server,使用者不能新增或改用其他 server(含 plugin server),空 server map 則等於整個停用 MCP。另可在 settings 用 allowedMcpServers / deniedMcpServers 過濾:每筆是物件,用 serverUrl(支援 * 萬用字元、HTTP/SSE 用)、serverCommand(stdio 用、需參數完全相符)或 serverName(只精確比對、不展開萬用字元,且名稱是使用者自取的標籤、非安全控制)比對。評估順序為先合併清單、再查 denylist(命中即封鎖、不可覆寫)、最後查 allowlist。claude.ai 連接器方面:用 disableClaudeAiConnectors: true(任一 settings 來源為 true 即生效)或環境變數 ENABLE_CLAUDEAI_MCP_SERVERS=false 關閉全部;要單獨封某個連接器則把它加進 deniedMcpServers(用顯示名 serverName,如 "claude.ai Slack",或用 serverUrl pattern)。

**使用情境範例**
公司要求所有人只能用資安核可的那幾個 server。管理員透過 MDM/GPO 把 managed-mcp.json 推到各機器系統路徑、只列 github 與 sentry,使用者再跑 claude mcp add 會直接被擋下並提示企業政策接管。另外想關掉雲端來的 claude.ai 連接器避免干擾,就在受管 settings 設 disableClaudeAiConnectors: true;若只想封掉其中的 Slack 連接器、保留其他,改在 deniedMcpServers 加 { "serverName": "claude.ai Slack" }(要更穩健不怕改名則用對應的 serverUrl pattern)。臨時在單機當前 session 想關連接器則用 $env:ENABLE_CLAUDEAI_MCP_SERVERS = "false" 啟動。
