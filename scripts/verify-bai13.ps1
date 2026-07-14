param([string]$Root = (Resolve-Path "$PSScriptRoot\.."))
$backend = Get-Content "$Root\input-public\COURSE_BACKEND.json" -Raw | ConvertFrom-Json
$project = Get-Content "$Root\input-public\FIREBASE_PROJECT.json" -Raw | ConvertFrom-Json
Write-Host '1. Backend health'
Invoke-RestMethod "$($backend.publicApiBaseUrl)/api/health" | ConvertTo-Json
Write-Host '2. Kiểm tra HTML form đã build'
$html = Get-Content "$Root\app\dist\mua.html" -Raw
$checks = @('<form','method="POST"','name="ho_ten"','name="email"','name="dien_thoai"','type="submit"','>Đăng ký<')
foreach ($item in $checks) { if ($html -notlike "*$item*") { throw "Thiếu contract: $item" } }
Write-Host 'FORM CONTRACT PASS' -ForegroundColor Green
Write-Host "Nộp URL: $($project.hostingUrl)/mua" -ForegroundColor Yellow
