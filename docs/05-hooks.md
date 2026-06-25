# Hooks 事件掛勾

## PreToolUse 事件(工具執行前掛勾)

**指令怎麼下(範例)**
```
// .claude/settings.json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/check.ps1\""
          }
        ]
      }
    ]
  }
}

# PreToolUse 可用 exit 2 阻擋工具(stderr 回饋給 Claude),但官方建議用 exit 0 + JSON 做更細控制
# 要擋工具就 exit 0 並印出 JSON,permissionDecision 設 deny:
# {"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"理由"}}
# 同樣方式可回 allow / ask / defer(詳見後面 permissionDecision 區塊)
```

**使用情境大綱**
在工具(Bash、Edit、Write 等)真正執行前先攔截檢查。PreToolUse 可用 exit 2 阻擋(stderr 回饋給 Claude),但官方建議改用 exit 0 印出 JSON、以 permissionDecision 決定 allow/deny/ask/defer 做更細控制,是擋危險操作最關鍵的事件。

**使用情境範例**
DBA 怕 Claude 在生產機亂下 Bash。設一個 PreToolUse + matcher "Bash" 的掛勾,腳本解析 tool_input.command,看到含 DROP TABLE 或 rm -rf 就 exit 0 並印出 permissionDecision deny 擋下,Claude 收到理由後改用唯讀查詢。要注意掛勾並非硬性強制(設計上 fail open,例如指令無法解析時掛勾仍會放行),不保證百分百硬擋;真要鎖死不可繞過的規則,請改用權限系統(permissions)而非只靠掛勾。

---

## PreToolUse 的 permissionDecision defer 與 updatedInput(放行前改寫輸入)

**指令怎麼下(範例)**
```
# 掛勾 exit 0 印出 JSON,permissionDecision 可有四個值:

# allow / deny / ask(同前)
# defer:不強制決定,交回給後續權限流程與使用者照常處理
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"defer"}}

# updatedInput:放行的同時改寫工具輸入,Claude 會用改過的輸入執行
{"hookSpecificOutput":{
  "hookEventName":"PreToolUse",
  "permissionDecision":"allow",
  "updatedInput":{"command":"npm run lint"}
}}

# defer 與 deny/allow/ask 的差別:defer 等於「我不下定論」,
# 不像 deny 直接擋、也不像 allow 直接放,而是回到正常權限判斷
```

**使用情境大綱**
permissionDecision 除了 allow/deny/ask,還有第四個值 defer(掛勾不做決定、交回正常權限流程)。另外可用 updatedInput 在放行前直接改寫工具輸入,把 Claude 要跑的指令或參數換成你要的版本。

**使用情境範例**
Claude 想跑 npm test,但你的專案實際指令是 npm run lint。設 PreToolUse 掛勾,判斷後回 permissionDecision allow 並帶 updatedInput 把 command 改成 npm run lint,Claude 就會用修正後的指令執行。若某些情況你不想由掛勾代為決定,回 defer 讓它走回原本的權限詢問流程即可。

---

## PostToolUse 事件(工具完成後掛勾,常用於自動格式化)

**指令怎麼下(範例)**
```
// .claude/settings.json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write"
          }
        ]
      }
    ]
  }
}

# matcher 用 "Edit|Write" 只在改檔後觸發
# PostToolUse 無法擋(工具已執行),但可回饋:
# exit 2 或 {"decision":"block","reason":"..."} 把訊息丟回 Claude
```

**使用情境大綱**
工具成功執行後才觸發,最典型用途是每次改檔後自動跑格式化或 lint,讓風格一致不靠 Claude 自覺。

**使用情境範例**
團隊規定 TypeScript 一律過 Prettier。設 PostToolUse + matcher "Edit|Write",每當 Claude 改完檔就用 jq 取出 file_path 丟給 prettier --write。Claude 不必記得格式化,改完即自動套用;若想做檢查回饋也可讓腳本 exit 2 把 lint 錯誤丟回讓它修。

---

## Stop 事件(Claude 回應結束時掛勾,常用於完成通知)

**指令怎麼下(範例)**
```
// ~/.claude/settings.json(Windows + PowerShell 完成提示音/通知)
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); [System.Windows.Forms.MessageBox]::Show('Claude 已完成', 'Claude Code')\""
          }
        ]
      }
    ]
  }
}

# Stop 無 matcher,每次 Claude 結束回應都觸發(使用者中斷不算)
# 也可 exit 2 / {"decision":"block","reason":"還有事沒做"} 逼 Claude 繼續
# 注意若每次都擋會造成無限迴圈,腳本要自行設好停止條件避免一直逼 Claude 繼續
```

**使用情境大綱**
Claude 每次跑完一輪回應就觸發,最常拿來做「完成通知」,也能用來檢查任務是否真的完成、沒做完就逼它繼續。

**使用情境範例**
你開了長任務切去做別的事。設一個 Stop 掛勾,跑完就用 PowerShell 跳 MessageBox 提醒你回來看。進階一點可改用 type prompt 的 Stop 掛勾,讓小模型判斷待辦是否全部完成,回頂層 {"decision":"block","reason":"還有測試沒跑"} 時 Claude 會自動繼續工作。

---

## SubagentStop 事件(子代理結束時掛勾)

**指令怎麼下(範例)**
```
// .claude/settings.json
{
  "hooks": {
    "SubagentStop": [
      {
        "matcher": "Explore",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/on-subagent-done.ps1\""
          }
        ]
      }
    ]
  }
}

# matcher 可填 agent 類型:general-purpose / Explore / Plan / 自訂代理名
# 同樣可 exit 2 阻止子代理停止(continue),逼它繼續做完
```

**使用情境大綱**
當一個子代理(subagent)完成工作時觸發,可依代理類型分流處理,用來收尾或驗證子代理產出。

**使用情境範例**
你用 Explore 子代理去掃整個 repo 找某段邏輯。設 SubagentStop + matcher "Explore",子代理一回來就跑腳本把它的發現彙整寫進日誌;若驗證發現掃得不完整,腳本 exit 2 把理由丟回去,讓子代理再補一輪。

---

## Notification 事件(通知時掛勾,常用於需要輸入時提醒)

**指令怎麼下(範例)**
```
// ~/.claude/settings.json(Windows + PowerShell)
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); [System.Windows.Forms.MessageBox]::Show('Claude Code needs your attention', 'Claude Code')\""
          }
        ]
      }
    ]
  }
}

# matcher 空字串 = 所有通知;可改成特定類型:
# permission_prompt(要你批准工具)/ idle_prompt(做完等你下一個指令)
# auth_success / elicitation_dialog 等
```

**使用情境大綱**
Claude Code 發出通知時觸發(例如要你批准權限、或閒置等你輸入),最常用來在你切走終端機時跳桌面提醒。

**使用情境範例**
你常開著 Claude Code 卻去忙別的視窗,結果它卡在等你按權限。設 Notification 掛勾(matcher 留空或設 permission_prompt),一有通知就用 PowerShell 跳 MessageBox,讓你不必盯著終端機也知道該回去操作。

---

## UserPromptSubmit 事件(送出提詞前掛勾,可注入情境或攔截)

**指令怎麼下(範例)**
```
// .claude/settings.json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"Write-Output ('目前分支: ' + (git rev-parse --abbrev-ref HEAD))\""
          }
        ]
      }
    ]
  }
}

# UserPromptSubmit 無 matcher,每次送出提詞都觸發
# exit 0 時 stdout 會被加進 Claude 的 context
# exit 2 會擋下並清掉這次提詞;或用 additionalContext 注入文字
# 注意此事件 timeout 較短(30 秒)
```

**使用情境大綱**
你按 Enter 送出提詞、但在 Claude 處理之前觸發,可把額外情境塞進 context,或直接攔截不合規的提詞。

**使用情境範例**
你希望每次發問時 Claude 都自動知道目前 git 分支與最近 commit。設 UserPromptSubmit 掛勾,印出 git 分支與 git log --oneline -5,這些 stdout 會自動併入 context;也可反過來用腳本偵測提詞含敏感字串時 exit 2 直接擋掉。

---

## SessionStart 事件(工作階段開始/壓縮後注入情境)

**指令怎麼下(範例)**
```
// .claude/settings.json(壓縮後重新注入專案慣例)
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"Write-Output '提醒: 生產 DB 預設只查、改設定要先講並事後關回'\""
          }
        ]
      }
    ]
  }
}

# matcher 可填:startup / resume / clear / compact
# stdout 會加進 context
# 此事件可寫入 $CLAUDE_ENV_FILE 持久化環境變數給後續 Bash 用
```

**使用情境大綱**
工作階段開始或被壓縮(compact)後觸發,可在每次開場或壓縮後重新注入專案重要規則,避免 context 被壓縮後遺失關鍵資訊。

**使用情境範例**
長對話被自動壓縮後,Claude 常忘記「生產機只能唯讀查」的規矩。設 SessionStart + matcher "compact",每次壓縮後就印出這條規則重新注入 context。也可用同事件搭 startup matcher,開場就把當前 sprint、慣用工具(用 sqlcmd -E)塞進去。

---

## SessionEnd 事件(工作階段結束時清理)

**指令怎麼下(範例)**
```
// ~/.claude/settings.json
{
  "hooks": {
    "SessionEnd": [
      {
        "matcher": "clear",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"Remove-Item -Path $env:TEMP\\claude-scratch-*.txt -Force -ErrorAction SilentlyContinue\""
          }
        ]
      }
    ]
  }
}

# matcher 可填結束原因:clear / resume / logout /
# prompt_input_exit / bypass_permissions_disabled / other
# 此事件無法阻擋(exit 2 只會顯示 stderr)
```

**使用情境大綱**
工作階段終止時觸發,可依結束原因做清理收尾,例如刪暫存檔、關背景程序。

**使用情境範例**
你在 session 中產生一堆暫存檔在 %TEMP%。設 SessionEnd + matcher "clear",每次跑 /clear 就用 PowerShell 把 claude-scratch-*.txt 清掉,避免暫存檔越積越多。

---

## PreCompact / PostCompact 事件(壓縮前後掛勾)

**指令怎麼下(範例)**
```
// .claude/settings.json
{
  "hooks": {
    "PreCompact": [
      {
        "matcher": "auto",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"Copy-Item $env:CLAUDE_PROJECT_DIR\\notes.md $env:TEMP\\notes-backup.md\""
          }
        ]
      }
    ]
  }
}

# matcher 可填:manual(手動 /compact)/ auto(自動壓縮)
# PreCompact 可阻擋壓縮(exit 2);PostCompact 不可擋
```

**使用情境大綱**
在 context 壓縮之前(PreCompact,可擋)或完成之後(PostCompact)觸發,用來備份即將被摘要掉的內容或事後重整。

**使用情境範例**
你擔心自動壓縮會把重要筆記摘要掉。設 PreCompact + matcher "auto",壓縮前先把目前的筆記檔備份一份到 %TEMP%,真的遺失細節時還能翻回原文比對。

---

## 其他事件概覽(Setup / PostToolUseFailure / PostToolBatch / PermissionRequest / PermissionDenied / SubagentStart)

**指令怎麼下(範例)**
```
// .claude/settings.json(用 PostToolUseFailure 記錄失敗工具呼叫)
{
  "hooks": {
    "PostToolUseFailure": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/log-failure.ps1\""
          }
        ]
      }
    ]
  }
}

# Setup:只在 print 模式(-p)搭配 --init-only / --init / --maintenance 才觸發
#   正常啟動不會跑;matcher 為 init / maintenance,用來一次性裝相依套件
# PostToolUseFailure:工具呼叫「失敗」後觸發(工具已執行,無法擋),適合清理/記錄
# PostToolBatch:一整批平行工具呼叫都結束、下一次 model call 之前觸發
#   可擋(decision block 或 exit 2),會在下一輪模型呼叫前中止代理迴圈
# PermissionRequest:permission-only 事件,只用 JSON decision 控制(PreToolUse 則 exit 2 或 JSON 兩種皆可)
# PermissionDenied:工具被自動分類器拒絕後觸發(無法擋),回 {"retry":true} 可讓模型重試
# SubagentStart:子代理被建立時觸發(無法擋),matcher 可填 general-purpose / Explore / Plan / 自訂代理名
```

**使用情境大綱**
除了常用事件,還有一組覆蓋特殊時機的事件:Setup(init/maintenance 一次性設定)、PostToolUseFailure(工具失敗後)、PostToolBatch(整批工具跑完、下一次模型呼叫前,可擋)、PermissionRequest(權限請求,permission-only)、PermissionDenied(被拒後可建議重試)、SubagentStart(子代理啟動)。

**使用情境範例**
你想在 Bash 工具失敗時自動記錄上下文方便事後追。設 PostToolUseFailure + matcher "Bash",一失敗就跑腳本把指令與錯誤寫進日誌。若想在 Claude 一次平行跑多個工具後、進下一輪推理前做收口檢查,則用 PostToolBatch 並在不合格時回 decision block 中止迴圈;子代理一被開出來就想記一筆,用 SubagentStart 即可。

---

## CwdChanged / FileChanged 事件(目錄切換 / 檔案變動時觸發)

**指令怎麼下(範例)**
```
// .claude/settings.json(切目錄就重載 direnv;監看 .env 變動)
{
  "hooks": {
    "CwdChanged": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"& direnv export powershell | Out-File -Append $env:CLAUDE_ENV_FILE\""
          }
        ]
      }
    ],
    "FileChanged": [
      {
        "matcher": ".env|.envrc",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/reload-env.ps1\""
          }
        ]
      }
    ]
  }
}

# CwdChanged:工作目錄改變(例如 cd)時觸發,無 matcher,常配合 direnv
#   可寫入 $CLAUDE_ENV_FILE 把環境變數帶給後續 Bash
# FileChanged:session 期間監看磁碟上指定檔案,有變動就觸發
#   matcher 填要監看的「實際檔名」(如 .env|.envrc),不走一般 matcher 規則
#   要監看的路徑需在 SessionStart 掛勾輸出的 watchPaths(絕對路徑陣列)宣告
```

**使用情境大綱**
CwdChanged 在工作目錄改變時觸發(無 matcher),適合切目錄就重載環境;FileChanged 則監看磁碟上指定檔案的變動,matcher 填實際檔名、且要監看的路徑需透過 SessionStart 輸出的 watchPaths 宣告,用來在設定檔變動時做重載之類的副作用。

**使用情境範例**
你的專案靠 .env 控制設定,改了之後想讓 Claude 後續的 Bash 立刻吃到新值。先在 SessionStart 掛勾輸出 watchPaths 把 .env 的絕對路徑列進去,再設 FileChanged + matcher ".env|.envrc",檔案一變就跑 reload-env.ps1 重新載入;搭配 CwdChanged 在每次 cd 切目錄時用 direnv export 寫進 $CLAUDE_ENV_FILE,目錄與檔案兩種變動都能即時反映到環境。

---

## matcher 過濾(工具名/事件子類型)

**指令怎麼下(範例)**
```
// matcher 規則範例
// 全部符合(可省略或用 "")
{ "matcher": "*" }
// 精確或用 | 列舉多個工具
{ "matcher": "Edit|Write" }
// 其他字元一律當 JavaScript regex
{ "matcher": "mcp__github__.*" }
{ "matcher": "^Notebook" }

// MCP 工具命名:mcp__<server>__<tool>
// mcp__memory__create_entities  單一工具
// mcp__memory__.*               該 server 全部工具
// mcp__.*__write.*              任一 server 的 write 類工具
```

**使用情境大綱**
matcher 決定掛勾何時觸發:工具事件用工具名,其他事件用各自的子類型(如 SessionStart 的 startup/compact);純名稱用精確比對,含特殊字元則當 regex。

**使用情境範例**
你只想監看 GitHub MCP 的呼叫。在 PreToolUse 設 matcher "mcp__github__.*"(regex),只要 Claude 動到 GitHub MCP 任一工具就觸發記錄;若改 "Edit|Write" 則只在改檔時觸發,跑 Bash、Read 都不會。matcher 大小寫敏感,沒觸發時先用 /hooks 確認名稱對不對。

---

## if 欄位(依工具名+參數細部過濾)

**指令怎麼下(範例)**
```
// .claude/settings.json(只在 git 指令時才跑掛勾)
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "if": "Bash(git *)",
            "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/check-git-policy.ps1\""
          }
        ]
      }
    ]
  }
}

# if 用權限規則語法,如 Bash(git *)、Edit(*.ts)
# 只在工具類事件評估:PreToolUse / PostToolUse / PostToolUseFailure
#   / PermissionRequest / PermissionDenied;其他事件設了 if 的掛勾不會跑
# 比 matcher 更細:matcher 只看工具名,if 連參數一起看
# 注意 if 是 best-effort:指令無法解析時會 fail open 照跑,要硬擋請用權限系統
```

**使用情境大綱**
在 matcher(只比工具名)之上再依「工具名+參數」過濾,符合條件才真的啟動掛勾程序,適合把掛勾收斂到特定指令樣式。

**使用情境範例**
你只想對 git 指令做政策檢查,不想每次跑任意 Bash 都觸發掛勾拖慢速度。在 PreToolUse matcher "Bash" 之下加 if "Bash(git *)",這樣只有 git push、git commit 之類才會喚起檢查腳本,npm test 這種就不會。

---

## type command 的 exec form 與 shell form

**指令怎麼下(範例)**
```
// shell form(沒有 args,會用 sh -c / PowerShell 跑,可用管線)
{
  "type": "command",
  "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write"
}

// exec form(有 args,直接 spawn 不經 shell,免去引號地獄)
{
  "type": "command",
  "command": "node",
  "args": ["${CLAUDE_PROJECT_DIR}/scripts/check.js", "--fix"]
}

# exec form 適合含路徑佔位、特殊字元、安全敏感參數
# shell form 適合需要管線、重導、glob 的情況
```

**使用情境大綱**
command 掛勾有兩種寫法:有 args 走 exec form 直接 spawn(免 shell 引號問題),沒 args 走 shell form(可用管線/重導/glob)。

**使用情境範例**
你的檢查腳本路徑含空白或特殊字元,shell form 一直被引號搞爛。改用 exec form,command 填 "node"、args 填 ["${CLAUDE_PROJECT_DIR}/scripts/check.js", "--fix"],路徑佔位被原樣傳入不經 shell tokenization,徹底避開 Windows 路徑與引號地獄。

---

## 路徑佔位環境變數($CLAUDE_PROJECT_DIR 等)

**指令怎麼下(範例)**
```
// 在掛勾 command 內引用專案根目錄
{
  "type": "command",
  "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/protect-files.ps1\""
}

# 可用佔位:
# ${CLAUDE_PROJECT_DIR} / $CLAUDE_PROJECT_DIR  專案根目錄
# ${CLAUDE_PLUGIN_ROOT}   外掛安裝目錄
# ${CLAUDE_PLUGIN_DATA}   外掛持久資料目錄
# 用這些可避免相對路徑造成 command not found
```

**使用情境大綱**
在掛勾指令裡用內建路徑佔位(最常用 $CLAUDE_PROJECT_DIR)引用專案根目錄,確保不論 cwd 在哪都找得到腳本。

**使用情境範例**
你的掛勾腳本放在 .claude/hooks 底下,但 Claude 切過目錄後相對路徑就找不到腳本、噴 command not found。把 command 改成 "$CLAUDE_PROJECT_DIR/.claude/hooks/protect-files.ps1",不管當下工作目錄在哪都能正確定位腳本。

---

## $CLAUDE_ENV_FILE(持久化環境變數給後續 Bash)

**指令怎麼下(範例)**
```
// SessionStart / CwdChanged / FileChanged 內可寫 CLAUDE_ENV_FILE
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -Command \"Add-Content $env:CLAUDE_ENV_FILE 'export NODE_ENV=production'\""
          }
        ]
      }
    ]
  }
}

# 寫進 $CLAUDE_ENV_FILE 的 export 會成為後續每個 Bash 指令的前置
# 支援事件:SessionStart / Setup / CwdChanged / FileChanged
```

**使用情境大綱**
在 SessionStart、CwdChanged、FileChanged 等事件把環境變數寫進 $CLAUDE_ENV_FILE,Claude Code 會在每個後續 Bash 指令前載入,解決 Claude 的 Bash 不會自動吃 direnv 之類變數的問題。

**使用情境範例**
你的專案靠 direnv 依目錄載入不同環境變數,但 Claude 的 Bash 工具不會自動套用。設 SessionStart 與 CwdChanged 兩個掛勾都把 direnv export 的結果寫進 $CLAUDE_ENV_FILE,Claude 一進專案、每次 cd 切目錄都會重新載入對應的環境變數。

---

## type prompt / agent(以模型判斷的掛勾)

**指令怎麼下(範例)**
```
// Stop 事件用小模型判斷任務是否完成
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "prompt",
            "prompt": "Check if all tasks are complete. If not, block and explain what remains."
          }
        ]
      }
    ]
  }
}

// agent 型:可讀檔、跑指令做多輪驗證(實驗性)
{
  "type": "agent",
  "prompt": "Verify that all unit tests pass. Run the test suite. $ARGUMENTS",
  "timeout": 120
}

# prompt 預設用較快的小模型,可用 model 欄位指定模型;要阻擋就回頂層 {"decision":"block","reason":"..."}
# agent 可動用工具(Read/Grep/Glob)、預設 timeout 60 秒,屬實驗性功能可能變動
```

**使用情境大綱**
不想寫死規則、需要判斷力時,用 type prompt(單輪小模型判斷)或 type agent(可讀檔跑指令的多輪驗證)代替 shell 腳本。

**使用情境範例**
你希望 Claude 不要還沒跑測試就說做完了。設 Stop 事件用 type agent 掛勾,prompt 要它實際跑測試套件確認全綠;沒過就回頂層 {"decision":"block","reason":"3 個測試失敗"},Claude 收到後會繼續修而不會提早停。單純看 hook 輸入就能判斷的情況則用較省的 type prompt。

---

## type http(把事件 POST 到外部端點)

**指令怎麼下(範例)**
```
// .claude/settings.json
{
  "hooks": {
    "PostToolUse": [
      {
        "hooks": [
          {
            "type": "http",
            "url": "http://localhost:8080/hooks/tool-use",
            "headers": { "Authorization": "Bearer $MY_TOKEN" },
            "allowedEnvVars": ["MY_TOKEN"]
          }
        ]
      }
    ]
  }
}

# 端點收到的 POST body = 命令掛勾在 stdin 收到的同一份 JSON
# 回傳用相同 JSON 輸出格式;要擋工具須回 2xx 並帶 hookSpecificOutput
# header 只有列在 allowedEnvVars 的 $VAR 才會被代換
```

**使用情境大綱**
用 HTTP 端點處理掛勾邏輯,把事件 JSON POST 給 web 服務、雲函式或共用稽核服務,適合跨團隊集中處理。

**使用情境範例**
團隊想集中記錄所有人 Claude Code 的工具使用以利稽核。設 PostToolUse 的 type http 掛勾,把每次工具事件 POST 到內部 logging 服務,Authorization 用 allowedEnvVars 帶 token,所有成員的工具呼叫都進同一個稽核流。

---

## type mcp_tool(直接呼叫指定 MCP server 的 tool)

**指令怎麼下(範例)**
```
// .claude/settings.json(改檔前先叫 MCP server 做安全掃描)
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "mcp_tool",
            "server": "my_server",
            "tool": "security_scan",
            "input": { "file_path": "${tool_input.file_path}" }
          }
        ]
      }
    ]
  }
}

# server(必填):已連線的 MCP server 名稱,掛勾不會幫你觸發 OAuth 或連線
# tool(必填):要呼叫該 server 上的哪個 tool
# input(選填):傳給 tool 的參數,字串值支援 ${...} 代換,
#   例如 "${tool_input.file_path}" 會帶入這次工具輸入的檔案路徑
# tool 回傳的文字若是合法 JSON 輸出就當決策處理,否則當純文字顯示
# server 沒連線或 tool 回 isError 時:產生非阻擋性錯誤,流程照常繼續
```

**使用情境大綱**
type mcp_tool 讓掛勾直接呼叫某個已連線 MCP server 上的 tool(例如 security_scan),並可用 ${tool_input.file_path} 之類的代換把當下工具輸入帶進去,等於把判斷邏輯交給 MCP 工具而不用自己寫 shell 腳本。

**使用情境範例**
你有一個內部 MCP server 提供 security_scan 工具。設 PreToolUse + matcher "Edit|Write" 的 type mcp_tool 掛勾,server 填 my_server、tool 填 security_scan,input 帶 "${tool_input.file_path}",這樣 Claude 每次要改檔前都先讓 security_scan 掃過該檔;掃描結果若回合法 JSON 即被當成 allow/deny 決策,server 沒連線時也只是非阻擋錯誤、不會卡住整個流程。

---

## async / asyncRewake(背景跑不阻塞 / exit 2 喚醒 Claude)

**指令怎麼下(範例)**
```
// .claude/settings.json(背景跑長檢查,有問題再喚醒 Claude)
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "powershell.exe -File \"$CLAUDE_PROJECT_DIR/.claude/hooks/long-check.ps1\"",
            "async": true,
            "asyncRewake": true
          }
        ]
      }
    ]
  }
}

# async = true:掛勾丟到背景跑,不阻塞 Claude 當下的流程
# asyncRewake = true:背景跑、且當掛勾 exit 2 時喚醒 Claude
#   此時掛勾的 stderr(若空則用 stdout)會以 system reminder 丟給 Claude
# 適合慢速檢查:平常不擋路,只有真的發現問題才回頭打斷 Claude
```

**使用情境大綱**
command 掛勾可加 async 讓它背景執行不阻塞 Claude;再加 asyncRewake 則在背景掛勾 exit 2 時把它的輸出當 system reminder 喚醒 Claude,適合跑得慢、又不想每次都卡住流程的檢查。

**使用情境範例**
你有一支完整測試或安全掃描要跑好幾十秒,放同步掛勾每次改檔都要等很煩。改成 async true + asyncRewake true 丟背景跑,平常 Claude 照常繼續工作;一旦背景檢查發現問題 exit 2,它的 stderr 就會以 system reminder 喚醒 Claude,讓它即時回頭修。

---

## 結構化 JSON 輸出(decision / continue / additionalContext 等)

**指令怎麼下(範例)**
```
# 掛勾 exit 0 並印 JSON 到 stdout 做精細控制

# PreToolUse:用 permissionDecision
{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"請改用 rg"}}

# PostToolUse / Stop / UserPromptSubmit:用頂層 decision
{"decision":"block","reason":"還有事沒做完"}

# 通用欄位
{"continue":false,"stopReason":"停止原因","suppressOutput":true,"systemMessage":"給使用者的提醒"}

# UserPromptSubmit 注入 context 用 additionalContext
{"hookSpecificOutput":{"hookEventName":"UserPromptSubmit","additionalContext":"補充情境"}}

# 注意:exit 2 與 JSON 不可混用,exit 2 時 JSON 會被忽略
```

**使用情境大綱**
exit code 只能擋或放行,要更細控制就 exit 0 印 JSON:PreToolUse 用 permissionDecision(allow/deny/ask),其他事件多用頂層 decision block,還有 continue、suppressOutput、systemMessage 等通用欄位。

**使用情境範例**
你想讓掛勾在擋下 grep 時順便教 Claude 改用 rg。PreToolUse 腳本 exit 0 並印 {"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny","permissionDecisionReason":"請改用 rg 較快"}},Claude 收到理由後自動改指令。若只想隱藏掛勾的 stdout 不洗版,加 suppressOutput true 即可。

---

## /hooks 選單與 disableAllHooks(檢視與停用)

**指令怎麼下(範例)**
```
# 在 Claude Code 對話框輸入(唯讀檢視所有掛勾)
/hooks

# 一次停用全部掛勾(managed policy 掛勾除外)
// settings.json
{
  "disableAllHooks": true
}

# 除錯:啟動時寫 debug log
claude --debug-file C:\temp\claude.log
# 或對話中輸入 /debug 開啟並取得 log 路徑
```

**使用情境大綱**
用 /hooks 唯讀瀏覽目前所有掛勾(依事件分組、含來源),用 disableAllHooks 一次關掉所有掛勾,搭配 --debug-file 排查掛勾沒觸發的問題。

**使用情境範例**
你改了 settings.json 但格式化掛勾沒反應。先打 /hooks 確認它有出現在 PostToolUse 底下、matcher 對不對(大小寫敏感);若懷疑是腳本錯誤,用 claude --debug-file C:\temp\claude.log 啟動,從 log 看掛勾的 exit code 與 stderr。臨時想全部關掉測試時,把 disableAllHooks 設 true 即可。
