param (
    [Parameter(Mandatory = $true)]
    [string]$NewVersion
)

$rootDir = Split-Path -Parent $PSScriptRoot
$versionJsonPath = Join-Path $rootDir "version.json"
$packageJsonPath = Join-Path $rootDir "package.json"
$installerIssPath = Join-Path $rootDir "installer.iss"

if (-not (Test-Path $versionJsonPath)) {
    Write-Error "version.json을 찾을 수 없습니다."
    exit 1
}

# 1. version.json 업데이트
$versionData = Get-Content $versionJsonPath -Raw | ConvertFrom-Json
$oldVersion = $versionData.version
$versionData.version = $NewVersion
$versionData.build = [int]$versionData.build + 1
$versionData.releaseDate = (Get-Date -Format "yyyy-MM-dd")

$versionData | ConvertTo-Json -Depth 10 | Set-Content $versionJsonPath -Encoding utf8
Write-Host "✅ version.json: $oldVersion -> $NewVersion"

# 2. package.json 업데이트
if (Test-Path $packageJsonPath) {
    $pkg = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
    $pkg.version = $NewVersion
    $pkg | ConvertTo-Json -Depth 10 | Set-Content $packageJsonPath -Encoding utf8
    Write-Host "✅ package.json: $oldVersion -> $NewVersion"
}

# 3. installer.iss 업데이트
if (Test-Path $installerIssPath) {
    $issContent = Get-Content $installerIssPath -Raw
    $issContent = $issContent -replace '#define MyAppVersion "[^"]+"', "#define MyAppVersion `"$NewVersion`""
    Set-Content $installerIssPath $issContent -Encoding utf8
    Write-Host "✅ installer.iss MyAppVersion -> $NewVersion"
}

Write-Host "✨ 버전 업데이트 완료 ($NewVersion)"
