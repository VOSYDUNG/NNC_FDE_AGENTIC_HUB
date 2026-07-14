param(
  [Parameter(Mandatory=$true)][string]$SourceFolder,
  [string]$Root = (Resolve-Path "$PSScriptRoot\..")
)
. "$PSScriptRoot\common.ps1"
if (-not (Test-Path $SourceFolder)) { throw "Không tìm thấy thư mục input: $SourceFolder" }
$publicTarget = "$Root\input-public"
$knownFiles = @('FIREBASE_PROJECT.json','FIREBASE_WEB_CONFIG.json','PROJECT_LOCK.json','CONTENT_PROFILE.json','PROJECTS.json')
foreach ($name in $knownFiles) {
  $src = Join-Path $SourceFolder $name
  if (Test-Path $src) {
    Copy-Item $src (Join-Path $publicTarget $name) -Force
    Write-Host "IMPORTED $name" -ForegroundColor Green
  }
}
$assetSource = Join-Path $SourceFolder 'assets'
if (Test-Path $assetSource) {
  New-Item -ItemType Directory -Path "$publicTarget\assets" -Force | Out-Null
  Copy-Item "$assetSource\*" "$publicTarget\assets" -Recurse -Force
  Write-Host 'IMPORTED assets/' -ForegroundColor Green
}
$forbidden = Get-ChildItem $SourceFolder -Recurse -Force -File | Where-Object {
  $_.Name -match 'serviceAccount|firebase-adminsdk|\.pem$|\.key$|^\.env' -or
  (Get-Content $_.FullName -Raw -ErrorAction SilentlyContinue) -match '"private_key"\s*:'
}
if ($forbidden) { throw "Start Pack chứa file private không được import vào public input: $($forbidden.FullName -join ', ')" }
& "$PSScriptRoot\validate-input.ps1" -Root $Root
