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
    Write-Host "Prepared OpenVPN $OPENVPN_VERSION and runtime DLLs at $ovpnDir"
}
finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force }
}
