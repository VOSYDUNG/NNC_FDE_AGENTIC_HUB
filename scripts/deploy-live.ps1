param([switch]$ConfirmProduction, [string]$Root = (Resolve-Path "$PSScriptRoot\.."))
. "$PSScriptRoot\common.ps1"
if (-not $ConfirmProduction) { throw 'Thiếu -ConfirmProduction. Script không deploy live ngoài ý muốn.' }
Push-Location $Root
try {
  & "$PSScriptRoot\validate-input.ps1" -Root $Root
  npm run check
  $project = Read-JsonFile "$Root\input-public\FIREBASE_PROJECT.json"
  Write-Host "PROJECT: $($project.projectId)" -ForegroundColor Yellow
  Write-Host "TARGET: LIVE" -ForegroundColor Yellow
  $answer = Read-Host 'Gõ DEPLOY để xác nhận'
  if ($answer -ne 'DEPLOY') { throw 'Đã hủy.' }
  if ($project.deployFunctions -eq $true) {
    firebase deploy --only hosting,firestore:rules,firestore:indexes,functions --project $project.projectId
  } else {
    firebase deploy --only hosting,firestore:rules,firestore:indexes --project $project.projectId
  }
} finally { Pop-Location }
