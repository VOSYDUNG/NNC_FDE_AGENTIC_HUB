param([string]$Root = (Resolve-Path "$PSScriptRoot\.."))
Push-Location $Root
try { docker compose down } finally { Pop-Location }
