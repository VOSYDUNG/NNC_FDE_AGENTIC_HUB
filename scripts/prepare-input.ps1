param([string]$Root = (Resolve-Path "$PSScriptRoot\.."))
$copies = @(
  @('FIREBASE_PROJECT.example.json','FIREBASE_PROJECT.json'),
  @('FIREBASE_WEB_CONFIG.example.json','FIREBASE_WEB_CONFIG.json'),
  @('CONTENT_PROFILE.example.json','CONTENT_PROFILE.json'),
  @('PROJECTS.example.json','PROJECTS.json')
)
foreach ($pair in $copies) {
  $src = Join-Path "$Root\input-public" $pair[0]; $dst = Join-Path "$Root\input-public" $pair[1]
  if (-not (Test-Path $dst)) { Copy-Item $src $dst; Write-Host "CREATED $dst" -ForegroundColor Green } else { Write-Host "EXISTS $dst" -ForegroundColor Yellow }
}
Write-Host 'Điền các file vừa tạo, sau đó chạy .\start.ps1 -Mode Setup' -ForegroundColor Cyan
