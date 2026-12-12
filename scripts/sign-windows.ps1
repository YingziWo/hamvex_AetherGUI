[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0, ValueFromRemainingArguments = $true)]
  [string[]]$Path
)

$ErrorActionPreference = "Stop"

# 【最优先拦截】跳过所有第三方核心组件，放行主程序 aether-gui.exe
$filteredPaths = @()
foreach ($p in $Path) {
  $leaf = Split-Path -Leaf $p
  if ($p -imatch '[\\/](binaries|openvpn)[\\/]' -or $leaf -imatch '^(aether(-x86_64|\.exe)|xray|wintun|psiphon-tunnel-core|lyrebird|mihomo|openvpn|libcrypto|libssl|liblzo2|libpkcs11)') {
    Write-Host "Skipping third-party core binary to preserve upstream signature: $p"
    continue
  }
  $filteredPaths += $p
}

if ($filteredPaths.Count -eq 0) { exit 0 }
$Path = $filteredPaths


function Find-SignTool {
  if ($env:AETHON_SIGNTOOL) {
    if (-not (Test-Path -LiteralPath $env:AETHON_SIGNTOOL -PathType Leaf)) {
      throw "AETHON_SIGNTOOL is set to $($env:AETHON_SIGNTOOL) but no such file exists."
    }
    return $env:AETHON_SIGNTOOL
  }
  $roots = @("${env:ProgramFiles(x86)}\Windows Kits\10\bin", "$env:ProgramFiles\Windows Kits\10\bin") |
    Where-Object { $_ -and (Test-Path -LiteralPath $_) }
  $candidate = Get-ChildItem -LiteralPath $roots -Filter signtool.exe -File -Recurse -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -match "\\x64\\" } |
    Sort-Object -Property FullName -Descending |
    Select-Object -First 1 -ExpandProperty FullName
  if (-not $candidate) {
    throw "signtool.exe was not found."
  }
  return $candidate
}

function Invoke-SignTool {
  param([string]$Tool, [string[]]$Arguments, [string]$What)
  $output = & $Tool @Arguments 2>&1
  if ($LASTEXITCODE -ne 0) {
    Write-Host ($output | Out-String)
    throw "$What failed with exit code $LASTEXITCODE."
  }
}

$signtool = Find-SignTool
$timestamp = if ($env:AETHON_SIGN_TIMESTAMP_URL) { $env:AETHON_SIGN_TIMESTAMP_URL } else { "http://digicert.com" }
$pfx = $null

try {
  if ([string]::IsNullOrWhiteSpace($env:WINDOWS_CERT_PFX_BASE64)) {
    throw "WINDOWS_CERT_PFX_BASE64 is empty or not set."
  }
  if ([string]::IsNullOrWhiteSpace($env:WINDOWS_CERT_PASSWORD)) {
    throw "WINDOWS_CERT_PASSWORD is empty or not set."
  }

  $pfx = Join-Path ([System.IO.Path]::GetTempPath()) "aethon-signing-$([guid]::NewGuid()).pfx"
  [IO.File]::WriteAllBytes($pfx, [Convert]::FromBase64String($env:WINDOWS_CERT_PFX_BASE64.Trim()))

  foreach ($file in $Path) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Nothing to sign at $file." }
    $resolved = (Resolve-Path -LiteralPath $file).Path

    # 【新增】跳过第三方核心与依赖组件，保持其原始 SHA-256 与上游 pins 校验一致
    if ($leafName -match '^(aether|xray|wintun|psiphon-tunnel-core|lyrebird).*\.exe$' -or $leafName -eq 'wintun.dll') {
      Write-Host "Skipping third-party core binary to preserve SHA-256 integrity: $leafName"
      continue
    }    
    # 1. 先尝试带时间戳签名；若 DigiCert 临时波动则自动回退到无时间戳 PFX 签名
    $signWithTs = @("sign", "/fd", "sha256", "/td", "sha256", "/tr", $timestamp, "/f", $pfx, "/p", $env:WINDOWS_CERT_PASSWORD, $resolved)
    $out = & $signtool @signWithTs 2>&1
    if ($LASTEXITCODE -ne 0) {
      Write-Warning "Timestamped sign failed, retrying without timestamp: $($out | Out-String)"
      $signNoTs = @("sign", "/fd", "sha256", "/f", $pfx, "/p", $env:WINDOWS_CERT_PASSWORD, $resolved)
      Invoke-SignTool $signtool $signNoTs "Signing $resolved"
    }

    # 2. 验证签名有效性（要求信任链有效，不强制 /tw 时间戳以兼容回退模式）
    Invoke-SignTool $signtool @("verify", "/pa", "/v", $resolved) "Verifying $resolved"
    Write-Host "Successfully signed and verified: $resolved"
  }
}
catch {
  Write-Host "SIGNING ERROR DETAILS: $_" -ForegroundColor Red
  exit 1
}
finally {
  if ($pfx -and (Test-Path -LiteralPath $pfx)) { Remove-Item -LiteralPath $pfx -Force }
}
