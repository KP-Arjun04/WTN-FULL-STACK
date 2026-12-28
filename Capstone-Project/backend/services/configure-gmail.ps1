param([string]$Sender, [switch]$FromClipboard)
$ErrorActionPreference='Stop'
if(!$Sender) { $Sender=Read-Host 'Sender Gmail address' }
if($Sender -notmatch '^[A-Za-z0-9._%+-]+@gmail\.com$') { throw 'Enter a Gmail address.' }
$secret=$null
$pointer=[IntPtr]::Zero
try {
  if($FromClipboard) {
    $password=Get-Clipboard -Raw
  } else {
    $secret=Read-Host 'Google App Password (input hidden)' -AsSecureString
    $pointer=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
    $password=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  }
  $password=([string]$password) -replace '[\s\p{Cf}]',''
  if($password -notmatch '^[A-Za-z0-9]{16}$') {
    $invalidCount=([regex]::Matches($password,'[^A-Za-z0-9]')).Count
    throw "Expected 16 letters or digits from Google. Received $($password.Length) characters, including $invalidCount non-letter/digit characters. Copy only the generated password."
  }
  $path=Join-Path $PSScriptRoot '.env.local'
  $lines=if(Test-Path -LiteralPath $path) { [IO.File]::ReadAllLines($path) } else { [IO.File]::ReadAllLines((Join-Path $PSScriptRoot '.env.example')) }
  $settings=[ordered]@{
    APP_MAIL_ENABLED='true'; APP_MAIL_FROM=$Sender; SPRING_MAIL_HOST='smtp.gmail.com'
    SPRING_MAIL_PORT='587'; SPRING_MAIL_USERNAME=$Sender; SPRING_MAIL_PASSWORD=$password
    SMTP_AUTH='true'; SMTP_STARTTLS='true'
  }
  $kept=@($lines | Where-Object {
    $line=$_; $key=($line -split '=',2)[0]; !$settings.Contains($key)
  })
  $updated=@($kept)+@($settings.GetEnumerator() | ForEach-Object { $_.Key+'='+$_.Value })
  [IO.File]::WriteAllLines($path,[string[]]$updated,[Text.UTF8Encoding]::new($false))
  Write-Output 'Gmail SMTP configured locally. Restart the backend to apply the settings.'
} finally {
  if($pointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
  $password=$null
  if($secret) { $secret.Dispose() }
}
