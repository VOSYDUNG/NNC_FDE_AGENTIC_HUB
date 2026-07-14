Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
function Write-Step([string]$Message) { Write-Host "`n==> $Message" -ForegroundColor Cyan }
function Assert-Command([string]$Name) { if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) { throw "Thiếu lệnh '$Name'." } }
function Read-JsonFile([string]$Path) { if (-not (Test-Path $Path)) { throw "Thiếu file: $Path" }; return Get-Content $Path -Raw | ConvertFrom-Json }
function Assert-NoSensitiveFiles([string]$Root) {
  $patterns = @('serviceAccount*.json','*firebase-adminsdk*.json','*.pem','*.key','.env','.env.local','course.env','firebase-admin.json')
  foreach ($p in $patterns) {
    $found = Get-ChildItem -Path $Root -Recurse -Force -File -Filter $p -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch 'node_modules' -and $_.Name -notlike '*.example*' }
    if ($found) { throw "Phát hiện file nhạy cảm trong repository: $($found.FullName -join ', ')" }
  }
}
