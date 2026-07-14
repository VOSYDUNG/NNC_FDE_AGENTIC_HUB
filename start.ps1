param(
  [ValidateSet('Import','Prepare','Setup','Emulator','Preview','Live','Verify','CourseRuntime','StopRuntime','VerifyBai13')][string]$Mode = 'Setup',
  [switch]$ConfirmProduction,
  [switch]$SkipDeploy,
  [string]$Channel = 'bai13-review',
  [string]$Url = '',
  [string]$InputFolder = ''
)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
switch ($Mode) {
  'Import' { if ([string]::IsNullOrWhiteSpace($InputFolder)) { throw 'Mode Import cần -InputFolder.' }; & "$root\scripts\import-input.ps1" -Root $root -SourceFolder $InputFolder }
  'Prepare' { & "$root\scripts\prepare-input.ps1" -Root $root }
  'Setup' { & "$root\scripts\setup.ps1" -Root $root }
  'Emulator' { & "$root\scripts\run-emulators.ps1" -Root $root }
  'Preview' { & "$root\scripts\deploy-preview.ps1" -Root $root -Channel $Channel }
  'Live' { & "$root\scripts\deploy-live.ps1" -Root $root -ConfirmProduction:$ConfirmProduction }
  'Verify' { & "$root\scripts\verify-deployment.ps1" -Root $root -Url $Url }
  'CourseRuntime' { & "$root\scripts\start-course-runtime.ps1" -Root $root -SkipDeploy:$SkipDeploy }
  'StopRuntime' { & "$root\scripts\stop-course-runtime.ps1" -Root $root }
  'VerifyBai13' { & "$root\scripts\verify-bai13.ps1" -Root $root }
}
