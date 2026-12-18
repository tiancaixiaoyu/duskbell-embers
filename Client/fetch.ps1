$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
foreach ($version in @('45.8.2','42.3.0','38.7.2')) {
  $archive = "electron-v$version-win32-x64.zip"
  $remote = "https://github.com/electron/electron/releases/download/v$version"
  curl.exe --fail -sSL --retry 1 --max-time 30 "$remote/SHASUMS256.txt" -o "tools/SHA-$version.txt"
  if ($LASTEXITCODE) {continue}
  $entry = Get-Content -LiteralPath "tools/SHA-$version.txt" | Where-Object {($_ -split '\s+')[-1].TrimStart('*') -eq $archive}
  if (!$entry) {continue}
  $expected=($entry -split '\s+')[0]
  if (!(Test-Path -LiteralPath "tools/$archive") -or (Get-FileHash -LiteralPath "tools/$archive").Hash -ne $expected) {
    curl.exe --fail -sSL --retry 2 --max-time 210 "$remote/$archive" -o "tools/$archive"
    if ($LASTEXITCODE) {continue}
  }
  if ((Get-FileHash -LiteralPath "tools/$archive").Hash -ne $expected) {throw 'Checksum mismatch'}
  Set-Content -LiteralPath 'tools/runtime.txt' -Value "$archive" -Encoding ascii
  Write-Output "$archive SHA256 verified $expected"
  return
}
throw 'No verified runtime was available'
