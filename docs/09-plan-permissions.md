# Plan 模式與權限模式

## Plan 模式(plan,只規劃不動手)

**指令怎麼下(範例)**
```
啟動時直接進 plan 模式:
claude --permission-mode plan

工作階段中切換:按 Shift+Tab 循環到 plan(狀態列會顯示 plan mode)

只讓單一個 prompt 走 plan 模式(其餘維持原模式):
在輸入框前面加 /plan,例如:
/plan 幫我看看這個 repo 的資料存取層要怎麼重構

設成某專案的預設(.claude/settings.json):
{
  "permissions": {
    "defaultMode": "plan"
  }
}
```

**使用情境大綱**
讓 Claude 先研究、讀檔、跑唯讀指令並提出計畫,但不准動原始碼。適合在動手改之前先摸清整個 codebase。

**使用情境範例**
你接手一支沒人維護的 SSIS lineage 工具,想先搞懂三個入口腳本怎麼串、psd1 BOM 陷阱在哪,但還不想讓它改任何檔案。開 claude --permission-mode plan,它會讀檔、跑唯讀指令、產出一份「我打算怎麼改」的計畫給你看;你滿意才核准,核准後它才退出 plan 模式開始動手。中途想重新規劃,再按 Shift+Tab 切回 plan,或下個 prompt 前綴 /plan。

---

## 核准計畫並選擇接續模式(Review and approve a plan)

**指令怎麼下(範例)**
```
在 plan 模式下,Claude 提出計畫後會問你怎麼接續,可選:
- Approve and start in auto mode(核准並進 auto 模式)
- Approve and accept edits(核准並進 acceptEdits 模式)
- Approve and review each edit manually(核准並逐筆人工審核 = default)
- Keep planning with feedback(給回饋繼續規劃)

核准前想手動改計畫內容:按 Ctrl+G 用預設文字編輯器打開計畫直接編輯。
```

**使用情境大綱**
計畫談妥後,用核准面板一鍵決定接下來 Claude 用哪種權限模式開始改。核准會自動退出 plan 模式。

**使用情境範例**
Claude 規劃好「改三個檔、加一個 server profile」的方案。改動不大且你信任方向,就選 Approve and accept edits 讓它一路改完你事後用 git diff 審。若是動到生產相關設定,改選 Approve and review each edit manually 逐筆把關。若計畫裡某個檔名寫錯,先按 Ctrl+G 開編輯器改掉計畫再核准。

---

## default 模式(預設,逐次詢問)

**指令怎麼下(範例)**
```
預設就是 default,不需特別指定。明確指定:
claude --permission-mode default

工作階段中:按 Shift+Tab 循環回到 default。

設為預設(settings.json):
{
  "permissions": {
    "defaultMode": "default"
  }
}
```

**使用情境大綱**
標準模式:唯讀動作(讀檔、Grep)不問,但要編輯檔案或執行 shell 指令時每次都先停下來問你。

**使用情境範例**
在生產 DB Server 上做查問題的工作,你的原則是「預設只查」。用 default 模式,Claude 想跑任何會改東西的指令都會先跳權限提示,你才有機會擋下不該在生產跑的東西。確認過的 Bash 指令選「Yes, don't ask again」會記住(per 專案 per 指令),之後同指令就不再問。

---

## acceptEdits 模式(自動接受檔案編輯)

**指令怎麼下(範例)**
```
啟動時:
claude --permission-mode acceptEdits

工作階段中:從 default 按一次 Shift+Tab 進入(狀態列顯示 ⏵⏵ accept edits on)。

設為某專案預設(.claude/settings.json):
{
  "permissions": {
    "defaultMode": "acceptEdits"
  }
}
```

**使用情境大綱**
工作目錄(及 additionalDirectories)內的建檔/改檔不再逐筆問,連常見檔案系統指令(mkdir、touch、rm、rmdir、mv、cp、sed)也自動放行;範圍外路徑、protected paths、其他 Bash 指令仍會問。

**使用情境範例**
你在本機改一支 PowerShell 報表腳本,要反覆試跑、調整、產生幾個暫存檔。用 acceptEdits 讓 Claude 連續改完不被每次提示打斷,你最後用 git diff 一次審所有變更。注意 .git、.claude、.npmrc 等 protected paths 在這個模式下還是會跳提示,不會被自動放行。Windows 啟用 PowerShell 工具時,Set-Content、Add-Content、Remove-Item 等在範圍內路徑也會自動放行。

---

## bypassPermissions 模式(略過所有權限檢查,危險)

**指令怎麼下(範例)**
```
啟動時(兩種等價):
claude --permission-mode bypassPermissions
claude --dangerously-skip-permissions

只把它加進 Shift+Tab 循環但不馬上啟用(可先用別的模式起手,之後再切過去):
claude --permission-mode plan --allow-dangerously-skip-permissions

注意:無法從一個沒帶上述旗標啟動的工作階段中途進入,必須重啟帶旗標。管理員可在 managed settings 設 permissions.disableBypassPermissionsMode = "disable" 全面封鎖。
```

**使用情境大綱**
停用權限提示與安全檢查,工具呼叫直接執行。只該用在容器、VM、無網路 dev container 等隔離環境,絕不要在能傷到主機的環境用。

**使用情境範例**
你在一個無對外網路、可丟棄的 Docker dev container 裡跑一個大型批次重構,確定就算搞砸也只會弄壞容器。這時才用 claude --dangerously-skip-permissions 讓它不被任何提示打斷。即便如此,顯式 ask 規則仍會強制提示,rm -rf / 與 rm -rf ~ 這類針對根目錄/家目錄的刪除仍會跳安全提示;Linux/macOS 下以 root 或 sudo 執行會直接拒絕啟動。提醒:此模式對 prompt injection 毫無防護,想要少提示又有安全檢查請改用 auto 模式。

---

## auto 模式(背景安全分類器,大幅減少提示)

**指令怎麼下(範例)**
```
啟動時(需 v2.1.83+,且帳號符合條件):
claude --permission-mode auto

工作階段中:符合條件時 auto 會出現在 Shift+Tab 循環(排在 plan 之後),第一次切過去會跳 opt-in 提示。

設為預設只能放使用者層 ~/.claude/settings.json(專案層會被忽略):
{
  "permissions": {
    "defaultMode": "auto"
  }
}

在 Bedrock/Vertex/Foundry 上要先開:在 ~/.claude/settings.json 的 env 區塊設
{
  "env": { "CLAUDE_CODE_ENABLE_AUTO_MODE": "1" }
}

查看內建分類器規則:claude auto-mode defaults
```

**使用情境大綱**
讓 Claude 不停下來問例行權限,改由獨立分類器模型在每個動作執行前審查,擋掉超出你要求、碰未知基礎設施或疑似被惡意內容驅使的動作。屬研究預覽,非安全保證。

**使用情境範例**
你要 Claude 跑一個長任務:讀程式、裝 lock 檔裡宣告的相依套件、改本機檔、推到它自己開的分支。用 auto 模式它一路做不打斷你,但若它想 curl | bash、強推 main、git reset --hard 丟掉未提交變更,分類器會擋下。你可以在對話裡直接講「先不要 push,等我 review」,分類器會把這句當成封鎖訊號,直到你之後解除。連續被擋 3 次或累計 20 次,auto 會暫停回到逐次提示。

---

## dontAsk 模式(只允許預先核准的工具,全自動拒絕)

**指令怎麼下(範例)**
```
只能用旗標啟動(永遠不出現在 Shift+Tab 循環):
claude --permission-mode dontAsk

搭配預先核准清單(settings.json),只有 allow 命中的與唯讀 Bash 才能跑:
{
  "permissions": {
    "allow": [
      "Bash(npm test)",
      "Read"
    ]
  }
}
```

**使用情境大綱**
凡是原本會跳提示的工具呼叫一律自動拒絕,只有命中 permissions.allow 規則的動作與唯讀 Bash 指令能執行,連顯式 ask 規則也被拒而非提示。完全非互動,適合鎖死的 CI 或受限環境。

**使用情境範例**
你在 CI pipeline 跑 claude -p 做自動檢查,要它能讀檔、跑 npm test,但絕不准它做任何你沒事先列進 allow 的事,也不要它停下來等人(因為沒人會回應)。用 --permission-mode dontAsk 搭配精確的 allow 清單,把 Claude 能做的事完全預先定死,任何未列入的動作直接被拒,流程不會卡住。

---

## Shift+Tab 循環切換權限模式

**指令怎麼下(範例)**
```
在 CLI 工作階段中按 Shift+Tab,依序循環:
default → acceptEdits → plan → (回到 default)

選用模式會插在 plan 之後:bypassPermissions 在前、auto 在最後(兩者都啟用時,往 auto 的路上會先經過 bypassPermissions)。
目前模式顯示在狀態列。dontAsk 永遠不在循環裡。
```

**使用情境大綱**
工作階段進行中用鍵盤快速切換權限模式,不必重開 Claude,也不是用對話叫 Claude 改(模式由這個控制項設定,不是請 Claude 改)。

**使用情境範例**
你先用 plan 模式讓 Claude 規劃,看完計畫想自己逐筆審改動,就按 Shift+Tab 切回 default;改到一半發現一堆瑣碎編輯很煩,再按 Shift+Tab 進 acceptEdits 讓它連續改。整段過程都在同一個工作階段內用快捷鍵切,狀態列隨時告訴你現在在哪個模式。

---

## /permissions 指令(檢視與管理權限規則)

**指令怎麼下(範例)**
```
在工作階段中輸入:
/permissions

會列出所有權限規則與其來源 settings.json 檔,並分頁管理:
- Allow:不需人工核准即可使用的工具
- Ask:每次使用都跳提示確認
- Deny:禁止使用
- Recently denied:auto 模式下最近被擋的動作,按 r 可重試並手動核准

規則求值順序固定為 deny → ask → allow,第一個命中決定結果。
```

**使用情境大綱**
用互動式 UI 看清楚目前有哪些 allow/ask/deny 規則、各來自哪個設定檔,並就地調整;也是 auto 模式下查看與重試被擋動作的入口。

**使用情境範例**
你跑 auto 模式時某個部署指令一直被分類器擋。打開 /permissions 切到 Recently denied 分頁看到那筆,按 r 手動核准重試一次。同時你發現專案 settings 裡有條過寬的 Bash allow 規則,順手在 UI 裡確認它來自哪個檔再去收斂。記住:deny 永遠勝過 allow,所以一條 Bash(aws *) 的 deny 會擋掉所有 aws,即使另有更精確的 allow。

---

## defaultMode 設定(設定檔指定預設權限模式)

**指令怎麼下(範例)**
```
在 settings.json 的 permissions 區塊設定:
{
  "permissions": {
    "defaultMode": "acceptEdits"
  }
}

可填:default、acceptEdits、plan、auto、dontAsk、bypassPermissions。
設定檔位置與優先序:
- 使用者層:~/.claude/settings.json
- 專案共用:.claude/settings.json
- 專案本機:.claude/settings.local.json

注意:auto 與 bypassPermissions/dontAsk 在專案/本機層或 Web 雲端工作階段會被忽略(auto 只認使用者層或 managed)。--permission-mode 旗標會覆蓋 defaultMode。
```

**使用情境大綱**
讓某個專案或你個人每次開 Claude 都自動起在指定權限模式,不必每次下旗標或按 Shift+Tab。

**使用情境範例**
你有個探索性質的 repo,習慣每次都先規劃再動手,就在該專案 .claude/settings.json 設 defaultMode 為 plan,之後在這個資料夾開 claude 一律起在 plan 模式。但若想全公司預設用 auto,得放在使用者層 ~/.claude/settings.json(或 managed settings),因為放專案層的 defaultMode: auto 會被刻意忽略,避免某個 repo 自行給自己開 auto。

---

## protected paths(各模式都不自動放行的受保護路徑)

**指令怎麼下(範例)**
```
無需指令:在 default、acceptEdits、plan 模式下,寫入受保護路徑一律跳提示;auto 模式交給分類器;dontAsk 直接拒絕;只有 bypassPermissions 放行。

受保護目錄含:.git、.claude(除 .claude/worktrees)、.vscode、.idea、.husky、.cargo、.devcontainer、.yarn、.mvn
受保護檔含:.gitconfig、.npmrc、.mcp.json、.claude.json、各 shell rc 檔(.bashrc/.zshrc 等)

重點:settings 裡的 permissions.allow(如 Edit(.claude/**))不能預先放行受保護路徑寫入,因為安全檢查在 allow 規則之前執行。
```

**使用情境大綱**
一組防止意外破壞 repo 狀態與 Claude 自身設定的路徑,即使在 acceptEdits 等寬鬆模式也絕不自動放行,只有 bypassPermissions 例外。

**使用情境範例**
你在 acceptEdits 模式讓 Claude 連續改程式,它需要動到 .claude/settings.json 或 .mcp.json 時還是會跳提示,不會被自動放行。會跳提示時,提示裡會多一個選項「Yes, and allow Claude to edit its own settings for this session」,選了之後該工作階段後續對 .claude/ 的寫入就不再每次問。這設計避免某個過寬的 allow 規則害你 .git 或 shell 設定被默默改掉。
