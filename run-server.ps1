$ErrorActionPreference = "Stop"
$serverExitCode = 0
$passwordPointer = [IntPtr]::Zero

try {
  $env:FITSYNC_ADMIN_EMAIL = (Read-Host "Admin email").Trim()
  $securePassword = Read-Host "Admin password" -AsSecureString
  $passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
  $env:FITSYNC_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)

  python (Join-Path $PSScriptRoot "server.py") --host 127.0.0.1 --port 8765
  $serverExitCode = $LASTEXITCODE
}
finally {
  if ($passwordPointer -ne [IntPtr]::Zero) {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  }
  $env:FITSYNC_ADMIN_EMAIL = $null
  $env:FITSYNC_ADMIN_PASSWORD = $null
  $securePassword = $null
}

exit $serverExitCode
