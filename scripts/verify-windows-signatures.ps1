# The Windows signing gate (Adapted for Self-Signed & CA Certificates).
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true, Position = 0, ValueFromRemainingArguments = $true)]
  [string[]]$Path,
  [string]$ExpectedSubject = $env:WINDOWS_CERT_SUBJECT,
  [string]$GithubOutput = $env:GITHUB_OUTPUT
)

$ErrorActionPreference = "Stop"
$signable = @(".exe", ".dll", ".msi", ".sys", ".cat", ".ps1")

function Resolve-Targets {
  param([string[]]$Inputs)
  $files = New-Object System.Collections.Generic.List[string]
  foreach ($item in $Inputs) {
    # 使用 -Path 支持通配符（如 *），不再用 -LiteralPath
    if (-not (Test-Path -Path $item)) { throw "There is nothing to check at $item." }
    $resolvedItems = Get-Item -Path $item
    foreach ($resolved in $resolvedItems) {
      if ($resolved.PSIsContainer) {
        Get-ChildItem -LiteralPath $resolved.FullName -File -Recurse |
          Where-Object { $signable -contains $_.Extension.ToLowerInvariant() } |
          ForEach-Object { $files.Add($_.FullName) }
      }
      elseif ($signable -contains $resolved.Extension.ToLowerInvariant()) {
        $files.Add($resolved.FullName)
      }
      else {
        Write-Host "SKIP     $($resolved.FullName) (not an Authenticode-signable file)"
      }
    }
  }
  return $files
}

function Test-Signature {
  param([string]$File)

  $problems = New-Object System.Collections.Generic.List[string]
  $signature = Get-AuthenticodeSignature -LiteralPath $File

  if ($signature.Status -ne "Valid") {
    $detail = if ($signature.StatusMessage) { $signature.StatusMessage } else { "no detail reported" }
    $problems.Add("signature status is $($signature.Status): $detail")
  }
  if (-not $signature.SignerCertificate) {
    $problems.Add("the file carries no signing certificate")
    return [pscustomobject]@{ File = $File; Problems = $problems; Subject = ""; Thumbprint = "" }
  }

  $certificate = $signature.SignerCertificate
  $subject = $certificate.Subject
  $thumbprint = $certificate.Thumbprint

  if (-not $signature.TimeStamperCertificate) {
    $problems.Add("the signature is not RFC 3161 timestamped")
  }

  $digest = $certificate.SignatureAlgorithm.FriendlyName
  if ($digest -and $digest -match "md5|sha1") {
    $problems.Add("the signature algorithm is $digest, which is not acceptable for release")
  }

  if ($ExpectedSubject -and $subject.Trim() -ne $ExpectedSubject.Trim()) {
    $problems.Add("signed by `"$subject`" but this release must be signed by `"$ExpectedSubject`"")
  }

  return [pscustomobject]@{
    File       = $File
    Problems   = $problems
    Subject    = $subject
    Thumbprint = $thumbprint
    Algorithm  = $digest
    NotAfter   = $certificate.NotAfter
    TimeStamp  = $signature.TimeStamperCertificate
  }
}

$targets = Resolve-Targets -Inputs $Path
if ($targets.Count -eq 0) { throw "No signable files were found in: $($Path -join ', ')" }

Write-Host "Windows signing gate - $($targets.Count) file(s)"
if ($ExpectedSubject) { Write-Host "Required publisher: $ExpectedSubject" }
else { Write-Host "Required publisher: (not pinned - WINDOWS_CERT_SUBJECT is unset)" }
Write-Host ""

$failed = New-Object System.Collections.Generic.List[object]
$subjects = New-Object System.Collections.Generic.HashSet[string]
foreach ($file in $targets) {
  $result = Test-Signature -File $file
  if ($result.Problems.Count -eq 0) {
    $subjects.Add($result.Subject) | Out-Null
    Write-Host "PASS     $file"
    Write-Host "         subject    $($result.Subject)"
    Write-Host "         thumbprint $($result.Thumbprint)"
    Write-Host "         algorithm  $($result.Algorithm)   expires $($result.NotAfter.ToString('yyyy-MM-dd'))"
  }
  else {
    $failed.Add($result)
    Write-Host "FAIL     $file"
    foreach ($problem in $result.Problems) { Write-Host "         - $problem" }
  }
}

Write-Host ""
if ($failed.Count -gt 0) {
  Write-Host "RELEASE BLOCKED - $($failed.Count) of $($targets.Count) file(s) are not acceptably signed:"
  foreach ($result in $failed) {
    Write-Host "  $($result.File)"
    foreach ($problem in $result.Problems) { Write-Host "    - $problem" }
  }
  if ($GithubOutput) { "signed=false" | Add-Content -LiteralPath $GithubOutput }
  exit 1
}

Write-Host "All $($targets.Count) file(s) are signed, timestamped, and trusted."
if ($GithubOutput) {
  "signed=true" | Add-Content -LiteralPath $GithubOutput
  if ($subjects.Count -eq 1) {
    "publisher=$($subjects | Select-Object -First 1)" | Add-Content -LiteralPath $GithubOutput
  }
}
exit 0
