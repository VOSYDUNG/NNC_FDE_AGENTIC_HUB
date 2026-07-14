param([string]$Root = (Resolve-Path "$PSScriptRoot\.."))
. "$PSScriptRoot\common.ps1"
Push-Location $Root
try {
  npm run build
  firebase emulators:start --only auth,firestore,functions,hosting
} finally { Pop-Location }
