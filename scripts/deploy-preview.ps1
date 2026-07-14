param([string]$Channel = 'bai11-review', [string]$Expires = '7d', [string]$Root = (Resolve-Path "$PSScriptRoot\.."))
. "$PSScriptRoot\common.ps1"
Push-Location $Root
try {
  & "$PSScriptRoot\validate-input.ps1" -Root $Root
  npm run check
  $project = Read-JsonFile "$Root\input-public\FIREBASE_PROJECT.json"
  firebase hosting:channel:deploy $Channel --expires $Expires --project $project.projectId
} finally { Pop-Location }
