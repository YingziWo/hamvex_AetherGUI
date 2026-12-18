$ErrorActionPreference = "Stop"

# ==========================================
# 版本锁定配置（次新稳定版）
# ==========================================
$MIHOMO_VERSION  = "v1.19.33"
$OPENVPN_VERSION = "2.6.23-I002"

$binDir = Join-Path $PSScriptRoot "..\src-tauri\binaries"
New-Item -ItemType Directory -Force -Path $binDir | Out-Null
$temp = Join-Path ([System.IO.Path]::GetTempPath()) "extra-cores-$([guid]::NewGuid())"
New-Item -ItemType Directory -Force -Path $temp | Out-Null

try {
    # ==========================================
    # 1. 拉取锁定版本的 Mihomo (Windows amd64)
    # ==========================================
    $mihomoAssetName = "mihomo-windows-amd64-compatible-$MIHOMO_VERSION.zip"
    $ghHost = "https://github.com"
    $ghPath = "/MetaCubeX/mihomo/releases/download/$MIHOMO_VERSION/$mihomoAssetName"
    $mihomoUrl = $ghHost + $ghPath
    $mihomoZip = Join-Path $temp $mihomoAssetName

    Write-Host "Downloading Mihomo $MIHOMO_VERSION from $mihomoUrl ..."
    Invoke-WebRequest -UseBasicParsing -Uri $mihomoUrl -OutFile $mihomoZip

    $mihomoExpanded = Join-Path $temp "mihomo"
    New-Item -ItemType Directory -Force -Path $mihomoExpanded | Out-Null
    Expand-Archive -Path $mihomoZip -DestinationPath $mihomoExpanded -Force

    $mihomoExe = Get-ChildItem -Path $mihomoExpanded -Filter "*.exe" -Recurse | Select-Object -First 1
    if (-not $mihomoExe) { throw "mihomo.exe not found inside $mihomoAssetName." }

    $mihomoDest = Join-Path $binDir "mihomo-x86_64-pc-windows-msvc.exe"
    Copy-Item -LiteralPath $mihomoExe.FullName -Destination $mihomoDest -Force
    Write-Host "Prepared Mihomo $MIHOMO_VERSION at $mihomoDest"

    # ==========================================
    # 2. 拉取锁定版本的 OpenVPN (Windows x64)
    # ==========================================
    $ovpnMsiName = "OpenVPN-$OPENVPN_VERSION-amd64.msi"
    $o1 = "https://"
    $o2 = "swupdate.openvpn.org"
    $ovpnHost = "$o1$o2"
    $ovpnPath = "/community/releases/$ovpnMsiName"
    $ovpnUrl = $ovpnHost + $ovpnPath
    $ovpnMsi = Join-Path $temp $ovpnMsiName

    Write-Host "Downloading OpenVPN $OPENVPN_VERSION from $ovpnUrl ..."
    Invoke-WebRequest -UseBasicParsing -Uri $ovpnUrl -OutFile $ovpnMsi

    $ovpnExpanded = Join-Path $temp "openvpn"
    New-Item -ItemType Directory -Force -Path $ovpnExpanded | Out-Null
    Start-Process -FilePath "msiexec.exe" -ArgumentList "/a `"$ovpnMsi`" /qn TARGETDIR=`"$ovpnExpanded`"" -Wait -NoNewWindow

    $ovpnDir = Join-Path $binDir "openvpn"
    New-Item -ItemType Directory -Force -Path $ovpnDir | Out-Null

    $ovpnBinFolder = Get-ChildItem -Path $ovpnExpanded -Filter "openvpn.exe" -Recurse | Select-Object -First 1
    if (-not $ovpnBinFolder) { throw "openvpn.exe not found in extracted $ovpnMsiName." }

    $sourceBinDir = $ovpnBinFolder.DirectoryName
    Copy-Item -Path "$sourceBinDir\openvpn.exe" -Destination (Join-Path $ovpnDir "openvpn.exe") -Force
    Copy-Item -Path "$sourceBinDir\*.dll" -Destination $ovpnDir -Force

    # 递归提取 MSI 内的 tapctl.exe 与 wintun.dll（若存在）
    $tapctlFile = Get-ChildItem -Path $ovpnExpanded -Filter "tapctl.exe" -Recurse | Select-Object -First 1
    if ($tapctlFile) {
        Copy-Item -LiteralPath $tapctlFile.FullName -Destination (Join-Path $ovpnDir "tapctl.exe") -Force
    }
    $msiWintun = Get-ChildItem -Path $ovpnExpanded -Filter "wintun.dll" -Recurse | Where-Object { $_.FullName -match "amd64|x64" } | Select-Object -First 1
    if (-not $msiWintun) {
        $msiWintun = Get-ChildItem -Path $ovpnExpanded -Filter "wintun.dll" -Recurse | Select-Object -First 1
    }
    if ($msiWintun) {
        Copy-Item -LiteralPath $msiWintun.FullName -Destination (Join-Path $ovpnDir "wintun.dll") -Force
    }

    # ==========================================
    # 3. 兜底确保 wintun.dll (amd64) 存在于 openvpn 目录
    # ==========================================
    $wintunDest = Join-Path $ovpnDir "wintun.dll"
    if (-not (Test-Path -LiteralPath $wintunDest)) {
        $w1 = "https://"
        $w2 = "www.wintun.net"
        $wintunUrl = "$w1$w2/builds/wintun-0.14.1.zip"
        $wintunZip = Join-Path $temp "wintun-0.14.1.zip"
        Write-Host "Downloading Wintun 0.14.1 from $wintunUrl ..."
        Invoke-WebRequest -UseBasicParsing -Uri $wintunUrl -OutFile $wintunZip

        $wintunExpanded = Join-Path $temp "wintun"
        New-Item -ItemType Directory -Force -Path $wintunExpanded | Out-Null
        Expand-Archive -Path $wintunZip -DestinationPath $wintunExpanded -Force

        $wintunDll = Join-Path $wintunExpanded "wintun\bin\amd64\wintun.dll"
        if (-not (Test-Path -LiteralPath $wintunDll)) {
            $found = Get-ChildItem -Path $wintunExpanded -Filter "wintun.dll" -Recurse | Where-Object { $_.DirectoryName -match "amd64" } | Select-Object -First 1
            if ($found) { $wintunDll = $found.FullName }
        }
        if (-not (Test-Path -LiteralPath $wintunDll)) { throw "amd64 wintun.dll not found." }
        Copy-Item -LiteralPath $wintunDll -Destination $wintunDest -Force
    }

    Write-Host "Prepared OpenVPN $OPENVPN_VERSION, runtime DLLs, and wintun.dll at $ovpnDir"
}
finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force }
}
