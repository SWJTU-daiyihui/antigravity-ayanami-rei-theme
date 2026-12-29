param(
  [ValidateSet('5', '7')]
  [string]$Wallpaper = '5',
  [switch]$Mp4,
  [switch]$Restore
)

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$mjs = Join-Path $scriptDir 'apply-liquid-glass.mjs'

$nodeArgs = @($mjs, '--wallpaper', $Wallpaper)
if ($Mp4) { $nodeArgs += '--mp4' }
if ($Restore) { $nodeArgs = @($mjs, '--restore') }

& node @nodeArgs
