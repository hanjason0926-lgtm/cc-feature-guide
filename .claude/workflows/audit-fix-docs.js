export const meta = {
  name: 'audit-fix-docs',
  description: '自走式文件審查與修正:審→逐項對照官方驗證→修→再審,迴圈到一輪零確認問題或達上限',
  whenToUse: '想一次自動把 cc-feature-guide 的 14 篇文件審查並修到收斂,中途不必逐輪確認',
  phases: [
    { title: 'Audit' },
    { title: 'Verify' },
    { title: 'Fix' },
  ],
}

// 可調:Workflow({name:'audit-fix-docs', args:{maxRounds:3}})
const MAX = (args && args.maxRounds) ? args.maxRounds : 4
const DIR = 'D:/git_project/cc-feature-guide/docs'

const EXEMPT = `免查清單(這些是本 build 功能或本機 skill,公開 docs 查不到屬正常,檔內多已加註,不要當錯誤):ultracode、/effort ultracode、claude-code-guide 自動觸發、Explore/Plan 自然語言自動觸發、import anthropic 自動觸發 /claude-api、本機 skill 形式的斜線指令(如 /update-config、/keybindings-help、/fewer-permission-prompts)。另:/routines 是 /schedule 的官方別名(commands 頁有列),不要當杜撰。`

const STYLE = `繁體中文;禁止兩個全形破折號;shell 範例用 PowerShell;新增/改寫沿用既有四點格式(## 標題→指令範例→使用情境大綱→使用情境範例),區塊用 --- 分隔;不刪原本正確內容;不要編造精確版本號或數字。`

const FILES = [
  { file: '01-slash-commands.md', title: '內建斜線指令', urls: ['https://code.claude.com/docs/en/commands'] },
  { file: '02-subagents.md', title: '子代理與 Agent 類型', urls: ['https://code.claude.com/docs/en/sub-agents'] },
  { file: '03-agent-teams.md', title: 'Agent Teams', urls: ['https://code.claude.com/docs/en/agent-teams'] },
  { file: '04-skills.md', title: 'Skills 技能', urls: ['https://code.claude.com/docs/en/skills'] },
  { file: '05-hooks.md', title: 'Hooks 事件掛勾', urls: ['https://code.claude.com/docs/en/hooks'] },
  { file: '06-mcp.md', title: 'MCP Server 整合', urls: ['https://code.claude.com/docs/en/mcp'] },
  { file: '07-artifacts.md', title: 'Artifacts', urls: ['https://code.claude.com/docs/en/artifacts'] },
  { file: '08-memory.md', title: '記憶與 CLAUDE.md', urls: ['https://code.claude.com/docs/en/memory'] },
  { file: '09-plan-permissions.md', title: 'Plan 與權限模式', urls: ['https://code.claude.com/docs/en/permission-modes', 'https://code.claude.com/docs/en/permissions'] },
  { file: '10-background-loop-schedule.md', title: '背景/Loop/排程', urls: ['https://code.claude.com/docs/en/scheduled-tasks', 'https://code.claude.com/docs/en/agent-view', 'https://code.claude.com/docs/en/goal'] },
  { file: '11-workflows.md', title: 'Workflow 編排', urls: ['https://code.claude.com/docs/en/workflows'] },
  { file: '12-config-statusline.md', title: '設定/狀態列/快捷鍵', urls: ['https://code.claude.com/docs/en/statusline', 'https://code.claude.com/docs/en/settings', 'https://code.claude.com/docs/en/keybindings'] },
  { file: '13-cli-ide.md', title: 'CLI 旗標與 IDE', urls: ['https://code.claude.com/docs/en/cli-reference', 'https://code.claude.com/docs/en/interactive-mode'] },
  { file: '14-text-triggers.md', title: '非斜線觸發', urls: ['https://code.claude.com/docs/en/model-config', 'https://code.claude.com/docs/en/interactive-mode'] },
]

const AUDIT_SCHEMA = {
  type: 'object',
  properties: {
    file: { type: 'string' },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['high', 'medium', 'low'] },
          where: { type: 'string' },
          problem: { type: 'string' },
          fix: { type: 'string' },
          official_basis: { type: 'string', description: '官方原文或 URL;查不到寫「官方查無」' },
        },
        required: ['severity', 'where', 'problem', 'fix', 'official_basis'],
      },
    },
  },
  required: ['file', 'issues'],
}

const VERDICT_SCHEMA = {
  type: 'object',
  properties: {
    confirmed: { type: 'boolean', description: '是否為真實、與官方相左且需修的問題' },
    official_quote: { type: 'string', description: '支持判定的官方原文;無則寫「官方查無」' },
    reason: { type: 'string' },
  },
  required: ['confirmed', 'official_quote', 'reason'],
}

const FIX_SCHEMA = {
  type: 'object',
  properties: {
    file: { type: 'string' },
    applied: { type: 'array', items: { type: 'string' } },
    skipped: { type: 'array', items: { type: 'string' } },
  },
  required: ['file', 'applied', 'skipped'],
}

const urlsOf = (name) => (FILES.find(f => f.file === name) || {}).urls || []

let round = 0
let cleanStreak = 0
const history = []

while (round < MAX && cleanStreak < 1) {
  round++

  // ---- Audit (claude-code-guide,只讀+查文件) ----
  const audits = await parallel(FILES.map(f => () => agent(
    `審查 Claude Code 功能文件,只回報真實問題。
檔案(Read):${DIR}/${f.file}(主題:${f.title})
官方對照(WebFetch;301 抓重導後 URL;不足用 WebSearch):${f.urls.join(' 、 ')}
規則:每個正確性問題都要在 official_basis 附官方原文或 URL;只是「覺得不對但查不到」就寫「官方查無」並把 severity 設 low。檢查正確性、四點格式破損、重複區塊、兩個全形破折號。
${EXEMPT}
只回報,不要改檔。沒問題就回 issues:[]。`,
    { label: `audit:${f.file}`, phase: 'Audit', schema: AUDIT_SCHEMA, agentType: 'claude-code-guide', effort: 'high' }
  )))

  const issues = audits.filter(Boolean).flatMap(a => (a.issues || []).map(i => ({ ...i, file: a.file })))
  if (issues.length === 0) {
    cleanStreak++
    history.push({ round, found: 0, confirmed: 0, fixed: 0 })
    log(`第 ${round} 輪:審查零發現,clean`)
    continue
  }

  // ---- Verify(對抗式:每項獨立再查官方,過濾誤判)----
  const verified = await parallel(issues.map(it => () => agent(
    `獨立查證下面這個對某 Claude Code 文件的指控是否成立,別預設它對。
檔案:${it.file};位置:${it.where}
指控:${it.problem}
建議修法:${it.fix}
對方附的依據:${it.official_basis}
請自己 WebFetch 官方文件(${urlsOf(it.file).join(' 、 ')})查證:若官方明確支持此為錯誤,confirmed=true 並在 official_quote 附官方原文;若官方查無、或這其實符合官方、或屬免查清單項目,confirmed=false。
${EXEMPT}`,
    { label: `verify:${it.file}`, phase: 'Verify', schema: VERDICT_SCHEMA, agentType: 'claude-code-guide', effort: 'high' }
  ).then(v => ({ ...it, v })).catch(() => null)))

  const confirmed = verified.filter(Boolean).filter(x => x.v && x.v.confirmed === true)
  if (confirmed.length === 0) {
    cleanStreak++
    history.push({ round, found: issues.length, confirmed: 0, fixed: 0 })
    log(`第 ${round} 輪:${issues.length} 項指控經查證全為誤判,clean`)
    continue
  }
  cleanStreak = 0

  // ---- Fix(每檔一個有寫入權限的 agent,套用已確認問題)----
  const byFile = {}
  for (const c of confirmed) (byFile[c.file] = byFile[c.file] || []).push(c)
  const fixes = await parallel(Object.keys(byFile).map(name => () => {
    const items = byFile[name].map((c, n) =>
      `(${n + 1}) 位置:${c.where}\n    問題:${c.problem}\n    修法:${c.fix}\n    官方依據:${c.v.official_quote}`
    ).join('\n')
    return agent(
      `修正一個既有的繁體中文 Claude Code 文件,只處理下面這些「已對照官方查證確認」的問題,用 Read 讀檔、Edit 改檔:
檔案:${DIR}/${name}
官方對照:${urlsOf(name).join(' 、 ')}
要修的項目:
${items}
${STYLE}
改完用 Grep 確認沒有兩個全形破折號。回報 applied / skipped。`,
      { label: `fix:${name}`, phase: 'Fix', schema: FIX_SCHEMA, effort: 'high' }
    )
  }))

  const fixedCount = fixes.filter(Boolean).reduce((s, r) => s + (r.applied ? r.applied.length : 0), 0)
  history.push({ round, found: issues.length, confirmed: confirmed.length, fixed: fixedCount })
  log(`第 ${round} 輪:確認 ${confirmed.length} 項、修了 ${fixedCount} 項,涵蓋 ${Object.keys(byFile).length} 檔;下一輪再驗`)
}

return {
  rounds: round,
  converged: cleanStreak >= 1,
  note: cleanStreak >= 1 ? '已收斂(一輪零確認問題)' : `達上限 ${MAX} 輪仍有確認問題,請看 history`,
  history,
}
