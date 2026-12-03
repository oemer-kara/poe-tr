<#
  Check or import the patched tables in Content.ggpk (standalone client) using VisualGGPK2's LibGGPK2.
  Close the game first.

    pwsh tools/ggpk.ps1 -Check    # compare Data/<Table>.datc64 in the GGPK with tools/<Table>_original/_patched
    pwsh tools/ggpk.ps1           # import tools/<Table>_patched.datc64 for every table that has one

  Undo: PoE launcher's file check restores the original files.
#>
param(
  [string]$GgpkPath = 'C:\Program Files (x86)\Grinding Gear Games\Path of Exile\Content.ggpk',
  [switch]$Check
)
$ErrorActionPreference = 'Stop'
$tools = $PSScriptRoot
$lib = Join-Path $tools 'VisualGGPK2'
$env:PATH = "$lib;$env:PATH"  # oo2core_9_win64.dll (Oodle) is loaded from here
Add-Type -Path (Join-Path $lib 'LibBundle.dll')
Add-Type -Path (Join-Path $lib 'LibGGPK2.dll')

if (Get-Process -Name 'PathOfExile*' -ErrorAction SilentlyContinue) { throw 'Path of Exile is running. Close it first.' }

$tables = Get-ChildItem $tools -Filter '*_patched.datc64' | ForEach-Object { $_.Name -replace '_patched\.datc64$', '' }
$sha = [Security.Cryptography.SHA256]::Create()
$hash = { param($bytes) [Convert]::ToHexString($sha.ComputeHash([byte[]]$bytes)) }

$container = [LibGGPK2.GGPKContainer]::new($GgpkPath, $false, $false, $true)
try {
  $stream = $container.fileStream
  $replace = [Collections.Generic.List[Collections.Generic.KeyValuePair[LibGGPK2.Records.IFileRecord, string]]]::new()
  foreach ($t in $tables) {
    $node = $container.FindRecord("data/$($t.ToLower()).datc64", $container.FakeBundles2)
    if (-not $node) { throw "Data/$t.datc64 not found in GGPK" }
    $inGame = & $hash $node.ReadFileContent($stream)
    $orig = & $hash ([IO.File]::ReadAllBytes((Join-Path $tools "${t}_original.datc64")))
    $patchedPath = Join-Path $tools "${t}_patched.datc64"
    $patched = & $hash ([IO.File]::ReadAllBytes($patchedPath))
    # _imported = last build this script put in the game, so a newer build may replace it
    $importedPath = Join-Path $tools "${t}_imported.datc64"
    $imported = if (Test-Path $importedPath) { & $hash ([IO.File]::ReadAllBytes($importedPath)) }
    $state = if ($inGame -eq $patched) { 'already patched' } elseif ($inGame -eq $orig) { 'original' } elseif ($inGame -eq $imported) { 'older patch' } else { 'DIFFERENT (game updated? re-export and re-patch)' }
    Write-Host "$t : $state"
    if ($state -in 'original', 'older patch') { $replace.Add([Collections.Generic.KeyValuePair[LibGGPK2.Records.IFileRecord, string]]::new($node, $patchedPath)) }
    elseif ($state -ne 'already patched' -and -not $Check) { throw "Refusing to import $t over an unknown version." }
  }
  if ($Check -or $replace.Count -eq 0) { return }
  Write-Host "Importing $($replace.Count) file(s)..."
  $container.Replace($replace, [Action]{})  # null callback throws
  foreach ($kv in $replace) {
    $ok = (& $hash $kv.Key.ReadFileContent($stream)) -eq (& $hash ([IO.File]::ReadAllBytes($kv.Value)))
    Write-Host "  $($kv.Key.Name): $(if ($ok) { 'OK' } else { 'MISMATCH' })"
    if ($ok) { Copy-Item $kv.Value ($kv.Value -replace '_patched\.datc64$', '_imported.datc64') -Force }
  }
} finally {
  $container.Dispose()
}
