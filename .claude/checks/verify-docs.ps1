# 文件客觀檢查:破折號、code fence 配對、四點格式齊全、README 計數一致
# 通過 exit 0;有問題 exit 2 並把清單寫到 stderr(Stop hook 會據此擋住不讓停)
# 腳本本身出錯時 fail-open(exit 0),避免把使用者卡死
# 注意:## 標題與情境標記的計數會略過 code fence 內的行,避免把範例裡的 ## 誤算成區塊
$ErrorActionPreference = 'Stop'
try {
  $checksDir = $PSScriptRoot
  $repo = (Resolve-Path (Join-Path $checksDir '..\..')).Path
  $docs = Join-Path $repo 'docs'
  $readme = Join-Path $repo 'README.md'
  $fail = @()
  $emdash = ([char]0x2014).ToString() + ([char]0x2014).ToString()
  $sectionCount = @{}

  if (-not (Test-Path $docs)) { exit 0 }
  $mdFiles = Get-ChildItem -Path $docs -Filter *.md -File

  foreach ($f in $mdFiles) {
    $lines = Get-Content -LiteralPath $f.FullName -Encoding UTF8

    $inCode = $false
    $fence = 0; $sections = 0; $cmd = 0; $outline = 0; $example = 0
    $emFound = $false
    foreach ($ln in $lines) {
      if ($ln.Contains($emdash)) { $emFound = $true }
      if ($ln -match '^[\x60]{3}') { $fence++; $inCode = -not $inCode; continue }
      if ($inCode) { continue }
      if ($ln -match '^##\s')       { $sections++ }
      if ($ln -match '指令怎麼下')   { $cmd++ }
      if ($ln -match '使用情境大綱') { $outline++ }
      if ($ln -match '使用情境範例') { $example++ }
    }
    $sectionCount[$f.Name] = $sections

    if ($emFound) { $fail += ($f.Name + ': 含全形雙破折號') }
    if (($fence % 2) -ne 0) { $fail += ($f.Name + ': code fence 不成對 (' + $fence + ' 個)') }
    if ($sections -gt 0 -and ($cmd -lt $sections -or $outline -lt $sections -or $example -lt $sections)) {
      $fail += ($f.Name + ': 四點格式不齊 (## ' + $sections + ' / 指令 ' + $cmd + ' / 大綱 ' + $outline + ' / 範例 ' + $example + ')')
    }
  }

  if (Test-Path $readme) {
    $rl = Get-Content -LiteralPath $readme -Encoding UTF8
    foreach ($name in $sectionCount.Keys) {
      $row = $rl | Where-Object { $_ -match [regex]::Escape('docs/' + $name) } | Select-Object -First 1
      if ($row) {
        $nums = [regex]::Matches($row, '\d+')
        if ($nums.Count -gt 0) {
          $claimed = [int]$nums[$nums.Count - 1].Value
          if ($claimed -ne $sectionCount[$name]) {
            $fail += ('README: ' + $name + ' 計數 ' + $claimed + ' 與實際 ' + $sectionCount[$name] + ' 不符')
          }
        }
      }
    }
  }

  if ($fail.Count -gt 0) {
    [Console]::Error.WriteLine('文件客觀檢查未通過,請修正後再停止:')
    foreach ($x in $fail) { [Console]::Error.WriteLine(' - ' + $x) }
    exit 2
  }
  exit 0
}
catch {
  [Console]::Error.WriteLine('verify-docs 檢查腳本本身出錯,放行(fail-open): ' + $_.Exception.Message)
  exit 0
}
