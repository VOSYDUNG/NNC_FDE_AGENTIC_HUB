param([string]$Url = '', [string]$Root = (Resolve-Path "$PSScriptRoot\.."))
. "$PSScriptRoot\common.ps1"
$project = Read-JsonFile "$Root\input-public\FIREBASE_PROJECT.json"
if ([string]::IsNullOrWhiteSpace($Url)) { $Url = "https://$($project.projectId).web.app" }
Write-Step "Kiểm tra $Url"
$response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 30
if ($response.StatusCode -ne 200) { throw "HTTP $($response.StatusCode)" }
if ($response.Content -notmatch 'NNC FDE Agentic Hub') { throw 'Nội dung không khớp sản phẩm dự kiến.' }
Write-Host "VERIFY PASS — $Url" -ForegroundColor Green
