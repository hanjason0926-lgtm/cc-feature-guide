# cc-feature-guide

這個 repo 是一份 **Claude Code 各項功能的使用指南**,把 Claude Code 從斜線指令、子代理、Skills、Hooks、MCP 整合到 CLI 旗標等功能,逐一整理成可查閱的文件。

每個功能文件都用統一的「四點格式」呈現:

1. **功能名稱**:這個功能叫什麼。
2. **指令怎麼下(範例)**:實際要輸入的指令或設定範例。
3. **使用情境大綱**:什麼時候會用到、能解決什麼問題。
4. **使用情境範例**:具體的情境舉例,讓你照著套用。

## 目錄

| 編號 | 文件 | 中文標題 | 功能數 |
|:---:|:---|:---|:---:|
| 01 | [docs/01-slash-commands.md](docs/01-slash-commands.md) | 內建斜線指令 (Slash Commands) | 123 |
| 02 | [docs/02-subagents.md](docs/02-subagents.md) | 子代理與 Agent 類型 (Subagents) | 24 |
| 03 | [docs/03-agent-teams.md](docs/03-agent-teams.md) | Agent Teams 多隊友協作 | 21 |
| 04 | [docs/04-skills.md](docs/04-skills.md) | Skills 技能 | 21 |
| 05 | [docs/05-hooks.md](docs/05-hooks.md) | Hooks 事件掛勾 | 23 |
| 06 | [docs/06-mcp.md](docs/06-mcp.md) | MCP Server 整合 | 25 |
| 07 | [docs/07-artifacts.md](docs/07-artifacts.md) | Artifacts 視覺化頁面 | 17 |
| 08 | [docs/08-memory.md](docs/08-memory.md) | 記憶與 CLAUDE.md | 16 |
| 09 | [docs/09-plan-permissions.md](docs/09-plan-permissions.md) | Plan 模式與權限模式 | 14 |
| 10 | [docs/10-background-loop-schedule.md](docs/10-background-loop-schedule.md) | 背景任務 / Loop / 排程 | 24 |
| 11 | [docs/11-workflows.md](docs/11-workflows.md) | Workflow 多代理編排 | 16 |
| 12 | [docs/12-config-statusline.md](docs/12-config-statusline.md) | 設定 / 狀態列 / 輸出風格 / 快捷鍵 | 20 |
| 13 | [docs/13-cli-ide.md](docs/13-cli-ide.md) | CLI 啟動旗標與 IDE 整合 | 47 |
| 14 | [docs/14-text-triggers.md](docs/14-text-triggers.md) | 非斜線觸發:前綴、關鍵字與快捷鍵 | 32 |

## 怎麼用

想找某個功能怎麼用,就點開上方目錄裡對應的檔案,裡面每項功能都依「功能名稱、指令範例、使用情境大綱、使用情境範例」四點說明。
