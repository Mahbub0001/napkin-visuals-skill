<#
.SYNOPSIS
  Universal global installer for the napkin-visuals AI Agent Skill (Windows PowerShell).
.EXAMPLE
  .\install.ps1
  .\install.ps1 -All
  .\install.ps1 -Agent claude
#>
param(
  [switch]$All,
  [ValidateSet('agents', 'antigravity', 'claude', 'cursor', 'codex', 'opencode', 'gemini', 'copilot')]
  [string]$Agent
)

$ErrorActionPreference = 'Stop'

$SkillName = 'napkin-visuals'
$SkillSrc = Join-Path $PSScriptRoot 'skills\napkin-visuals'

if (-not (Test-Path (Join-Path $SkillSrc 'SKILL.md'))) {
  throw "Skill source not found at $SkillSrc"
}

$HomeDir = $HOME
$AgentMap = @{
  agents      = Join-Path $HomeDir '.agents\skills'
  antigravity = Join-Path $HomeDir '.gemini\config\skills'
  claude      = Join-Path $HomeDir '.claude\skills'
  cursor      = Join-Path $HomeDir '.cursor\skills'
  codex       = Join-Path $HomeDir '.codex\skills'
  opencode    = Join-Path $HomeDir '.config\opencode\skills'
  gemini      = Join-Path $HomeDir '.gemini\skills'
  copilot     = Join-Path $HomeDir '.copilot\skills'
}

function Install-SkillTo {
  param([string]$BaseDir)
  $Dest = Join-Path $BaseDir $SkillName
  New-Item -ItemType Directory -Force -Path $BaseDir | Out-Null
  if (Test-Path $Dest) {
    Remove-Item -Recurse -Force $Dest
  }
  Copy-Item -Recurse -Force -Path $SkillSrc -Destination $Dest
  Write-Host "Installed $SkillName -> $Dest"
}

if ($Agent) {
  Install-SkillTo $AgentMap[$Agent]
} elseif ($All) {
  foreach ($key in $AgentMap.Keys | Sort-Object) {
    Install-SkillTo $AgentMap[$key]
  }
} else {
  # Always install to universal ~/.agents/skills
  Install-SkillTo $AgentMap.agents
  if ((Test-Path (Join-Path $HomeDir '.gemini\config')) -or (Test-Path (Join-Path $HomeDir '.gemini\antigravity'))) {
    Install-SkillTo $AgentMap.antigravity
  }
  if (Test-Path (Join-Path $HomeDir '.gemini\antigravity\skills')) {
    Install-SkillTo (Join-Path $HomeDir '.gemini\antigravity\skills')
  }
  if (Test-Path (Join-Path $HomeDir '.claude')) { Install-SkillTo $AgentMap.claude }
  if (Test-Path (Join-Path $HomeDir '.cursor')) { Install-SkillTo $AgentMap.cursor }
  if (Test-Path (Join-Path $HomeDir '.codex')) { Install-SkillTo $AgentMap.codex }
  if (Test-Path (Join-Path $HomeDir '.config\opencode')) { Install-SkillTo $AgentMap.opencode }
  if (Test-Path (Join-Path $HomeDir '.copilot')) { Install-SkillTo $AgentMap.copilot }
}

Write-Host ""
Write-Host "Done! Next time you ask your agent to draw a diagram, flowchart, or chart,"
Write-Host "it will guide you through setting your Napkin AI API token globally."
