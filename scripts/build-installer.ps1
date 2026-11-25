$ErrorActionPreference = "Stop"

$rootDir = Split-Path -Parent $PSScriptRoot
Set-Location $rootDir

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "🚀 MediSecureLabs Windows Executable & Installer Build" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. version.json 읽기
$versionJson = Get-Content (Join-Path $rootDir "version.json") -Raw | ConvertFrom-Json
$version = $versionJson.version
Write-Host "[1/4] 빌드 버전 확인: v$version" -ForegroundColor Green

# 2. C# 런처 컴파일 (MediSecureLabs.exe)
Write-Host "[2/4] C# 네이티브 런처 컴파일 중 (MediSecureLabs.exe)..." -ForegroundColor Yellow
$cscPath = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if (-not (Test-Path $cscPath)) {
    Write-Error "csc.exe를 찾을 수 없습니다: $cscPath"
    exit 1
}

& $cscPath /target:winexe /out:MediSecureLabs.exe /r:System.Windows.Forms.dll /r:System.Drawing.dll src-launcher\Launcher.cs
if ($LASTEXITCODE -ne 0) {
    Write-Error "MediSecureLabs.exe 컴파일 실패"
    exit 1
}
Write-Host "   ✅ MediSecureLabs.exe 생성 완료" -ForegroundColor Green

# 3. Inno Setup 컴파일러 (ISCC.exe) 확인
Write-Host "[3/4] Inno Setup 7 컴파일러 확인 중..." -ForegroundColor Yellow
$isccPath = "C:\Program Files\Inno Setup 7\ISCC.exe"
if (-not (Test-Path $isccPath)) {
    Write-Error "Inno Setup 7 ISCC.exe를 찾을 수 없습니다: $isccPath"
    exit 1
}

# 4. Inno Setup 인스톨러 빌드
Write-Host "[4/4] Inno Setup 패키징 실행 중 (MediSecureLabs_Setup_v$version.exe)..." -ForegroundColor Yellow
if (-not (Test-Path "dist-installer")) {
    New-Item -ItemType Directory -Path "dist-installer" | Out-Null
}

& $isccPath installer.iss
if ($LASTEXITCODE -ne 0) {
    Write-Error "Inno Setup 패키징 실패"
    exit 1
}

$installerOutput = Join-Path $rootDir "dist-installer\MediSecureLabs_Setup_v$version.exe"
if (Test-Path $installerOutput) {
    $item = Get-Item $installerOutput
    Write-Host "`n==========================================================" -ForegroundColor Cyan
    Write-Host "✨ Windows 설치 실행 파일(Installer) 생성 완료!" -ForegroundColor Green
    Write-Host "   파일명: $($item.Name)" -ForegroundColor White
    Write-Host "   위치: $($item.FullName)" -ForegroundColor White
    Write-Host "   크기: $([math]::Round($item.Length / 1KB, 2)) KB" -ForegroundColor White
    Write-Host "==========================================================" -ForegroundColor Cyan
} else {
    Write-Error "설치 파일이 생성되지 않았습니다."
    exit 1
}
