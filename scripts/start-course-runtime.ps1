param([string]$Root = (Resolve-Path "$PSScriptRoot\.."), [switch]$SkipDeploy)
. "$PSScriptRoot\common.ps1"
Write-Step 'Kiểm tra Docker, Node, npm và Firebase CLI'
Assert-Command docker; Assert-Command node; Assert-Command npm; Assert-Command firebase
if (-not (Test-Path "$Root\secrets-local\course.env")) { throw 'Thiếu secrets-local/course.env. Copy từ course.env.example.' }
if (-not (Test-Path "$Root\secrets-local\firebase-admin.json")) { throw 'Thiếu secrets-local/firebase-admin.json.' }
Write-Step 'Build và chạy Docker backend + Cloudflare Quick Tunnel'
Push-Location $Root
try {
  docker compose up -d --build
  $healthOk = $false
  for ($i = 0; $i -lt 45; $i++) {
    Start-Sleep -Seconds 2
    try { $health = Invoke-RestMethod 'http://localhost:8080/api/health' -TimeoutSec 4; if ($health.ok) { $healthOk = $true; break } } catch {}
  }
  if (-not $healthOk) { docker compose logs course-api; throw 'course-api không healthy.' }
  Write-Step 'Đọc URL HTTPS của Quick Tunnel'
  $tunnelUrl = $null
  for ($i = 0; $i -lt 45; $i++) {
    $logs = docker compose logs tunnel --no-color 2>&1 | Out-String
    $match = [regex]::Match($logs, 'https://[a-z0-9-]+\.trycloudflare\.com')
    if ($match.Success) { $tunnelUrl = $match.Value; break }
    Start-Sleep -Seconds 2
  }
  if (-not $tunnelUrl) { docker compose logs tunnel; throw 'Không lấy được URL Quick Tunnel.' }
  Write-Host "Tunnel: $tunnelUrl" -ForegroundColor Green
  $backendPath = "$Root\input-public\COURSE_BACKEND.json"
  $backend = Get-Content $backendPath -Raw | ConvertFrom-Json
  $backend.publicApiBaseUrl = $tunnelUrl
  $backend | ConvertTo-Json -Depth 8 | Set-Content $backendPath -Encoding utf8
  Write-Step 'Cài dependency, sinh form Bài 13 và chạy kiểm thử'
  npm install
  npm run check
  if (-not $SkipDeploy) {
    Write-Step 'Deploy Hosting + Firestore Rules/Indexes'
    firebase use (Get-Content "$Root\input-public\FIREBASE_PROJECT.json" -Raw | ConvertFrom-Json).projectId
    firebase deploy --only hosting,firestore:rules,firestore:indexes
  }
  Write-Step 'Verify backend public'
  $remote = Invoke-RestMethod "$tunnelUrl/api/health" -TimeoutSec 20
  if (-not $remote.ok) { throw 'Public health check thất bại.' }
  $project = Get-Content "$Root\input-public\FIREBASE_PROJECT.json" -Raw | ConvertFrom-Json
  Write-Host "`nREADY FOR ABS BÀI 13" -ForegroundColor Green
  Write-Host "$($project.hostingUrl)/mua" -ForegroundColor Yellow
  Write-Host 'Giữ Docker và máy đang bật trong khi ABS chấm.' -ForegroundColor Cyan
} finally { Pop-Location }
