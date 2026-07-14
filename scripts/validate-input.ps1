param([string]$Root = (Resolve-Path "$PSScriptRoot\.."))
. "$PSScriptRoot\common.ps1"
$required = @(
  'input-public\PROJECT_LOCK.json',
  'input-public\FIREBASE_PROJECT.json',
  'input-public\FIREBASE_WEB_CONFIG.json',
  'input-public\COURSE_BACKEND.json',
  'input-public\CONTENT_PROFILE.json',
  'input-public\PROJECTS.json'
)
foreach ($item in $required) { if (-not (Test-Path "$Root\$item")) { throw "Thiếu $item" } }
Assert-NoSensitiveFiles $Root
Write-Host 'INPUT VALIDATION PASS' -ForegroundColor Green
