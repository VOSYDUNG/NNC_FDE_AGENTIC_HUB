param([string]$Root = (Resolve-Path "$PSScriptRoot\.."))
. "$PSScriptRoot\common.ps1"
& "$PSScriptRoot\validate-input.ps1" -Root $Root
Write-Step 'Kiểm tra Node, npm và Firebase CLI'
Assert-Command node; Assert-Command npm; Assert-Command firebase
$nodeMajor = [int]((node -v).TrimStart('v').Split('.')[0]); if ($nodeMajor -lt 22) { throw 'Cần Node.js 22 trở lên.' }
$project = Read-JsonFile "$Root\input-public\FIREBASE_PROJECT.json"
Write-Step 'Xác minh Firebase CLI đã đăng nhập và có quyền thấy project'
$projectsJson = firebase projects:list --json | ConvertFrom-Json
$visible = @($projectsJson.result) | Where-Object { $_.projectId -eq $project.projectId }
if (-not $visible) { throw "Firebase CLI hiện tại không thấy project '$($project.projectId)'." }
Write-Step 'Sinh runtime config, form Bài 13, .firebaserc và Firestore Rules'
Push-Location $Root
try {
  node tools/generate-runtime-config.mjs
  Write-Step 'Cài dependency'
  npm install
  Write-Step 'Typecheck, test và build'
  npm run check
} finally { Pop-Location }
Write-Host 'SETUP PASS — sẵn sàng chạy CourseRuntime.' -ForegroundColor Green
