# Připraví video pro web: MP4 (H.264 + AAC), nejvýš 1080p, do 20 MB, a náhledový obrázek.
# Nejjednodušší použití: přetáhni video myší na priprav-video.bat (popis v NAVOD.md).
# Původní video se nemění.
param([string]$Soubor, [string]$Nazev)
$ErrorActionPreference = 'Stop'
$nazvy = 'pro-fotografy', 'co-je-momently', 'photomatch'

if (-not $Soubor -or -not (Test-Path -LiteralPath $Soubor -PathType Leaf)) {
  Write-Host 'Přetáhni video myší na soubor priprav-video.bat.' -ForegroundColor Yellow; exit 1
}

function Find-Tool([string]$jmeno) {
  $c = Get-Command $jmeno -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  $w = Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Links\$jmeno.exe"
  if (Test-Path $w) { return $w }
}
$ffmpeg = Find-Tool 'ffmpeg'; $ffprobe = Find-Tool 'ffprobe'
if (-not $ffmpeg -or -not $ffprobe) {
  Write-Host 'Chybí program ffmpeg. Nainstaluj ho jednou tímto příkazem v PowerShellu a zkus to znovu:' -ForegroundColor Yellow
  Write-Host '  winget install Gyan.FFmpeg'; exit 1
}

if (-not $Nazev) {
  Write-Host 'Které video to je?'
  for ($i = 0; $i -lt 3; $i++) { Write-Host "  $($i + 1) = $($nazvy[$i])" }
  $volba = Read-Host 'Napiš číslo a stiskni Enter'
  if ($volba -match '^[123]$') { $Nazev = $nazvy[[int]$volba - 1] }
}
if ($nazvy -notcontains $Nazev) { Write-Host "Název musí být jeden z: $($nazvy -join ', ')" -ForegroundColor Yellow; exit 1 }

$cil = Join-Path $PSScriptRoot "$Nazev.mp4"
$obrazek = Join-Path $PSScriptRoot "$Nazev.jpg"
$docasny = Join-Path ([IO.Path]::GetTempPath()) "momently-$Nazev-$PID.mp4"
$zdroj = (Resolve-Path -LiteralPath $Soubor).ProviderPath

$sekund = [double]::Parse((& $ffprobe -v error -show_entries format=duration -of 'default=nw=1:nk=1' $zdroj), [Globalization.CultureInfo]::InvariantCulture)
# Datový tok spočítaný z délky, aby se video vešlo do 19 MB (rezerva do 20)
$tok = [int][Math]::Min(8000, [Math]::Floor(19 * 8 * 1024 * 1024 / 1000 / $sekund) - 160)
if ($tok -lt 700) { Write-Host 'Video je na 20 MB moc dlouhé, kvalita by byla špatná. Zkrať ho.' -ForegroundColor Yellow; exit 1 }
$sirka, $vyska = if ($Nazev -eq 'photomatch') { 1080, 1920 } else { 1920, 1080 }

Write-Host 'Zmenšuji video, chvíli to potrvá…'
try {
  # -map_metadata -1: z videa zmizí i místo natočení, které tam telefon ukládá
  & $ffmpeg -hide_banner -loglevel error -stats -y -i $zdroj -map 0:v:0 -map '0:a:0?' -map_metadata -1 `
    -vf "scale='min($sirka,iw)':'min($vyska,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2" `
    -c:v libx264 -preset slow -crf 22 -maxrate "$($tok)k" -bufsize "$($tok)k" -pix_fmt yuv420p `
    -c:a aac -b:a 128k -ac 2 -movflags +faststart $docasny
  if ($LASTEXITCODE -ne 0) { throw 'Video se nepodařilo převést.' }
  $mb = (Get-Item $docasny).Length / 1MB
  if ($mb -gt 20) { throw ('Video má i po zmenšení {0:N1} MB. Zkrať ho.' -f $mb) }
  Move-Item $docasny $cil -Force
} finally { if (Test-Path $docasny) { Remove-Item $docasny } }

if (Test-Path $obrazek) {
  Write-Host "Náhled $Nazev.jpg už existuje, nechávám ho. (Nový vznikne, když ho smažeš a spustíš skript znovu.)"
} else {
  $cas = [Math]::Min(1, $sekund / 2).ToString([Globalization.CultureInfo]::InvariantCulture)
  & $ffmpeg -hide_banner -loglevel error -y -ss $cas -i $cil -frames:v 1 -q:v 3 $obrazek
}

$delka = '{0}:{1:00}' -f [Math]::Floor([Math]::Round($sekund) / 60), ([Math]::Round($sekund) % 60)
Write-Host ''
Write-Host ('Hotovo: {0}.mp4, {1:N1} MB, délka {2}' -f $Nazev, $mb, $delka) -ForegroundColor Green
if (-not (Test-Path (Join-Path $PSScriptRoot "$Nazev.vtt"))) { Write-Host "Ještě chybí titulky: $Nazev.vtt (vzor je v NAVOD.md)" -ForegroundColor Yellow }
Write-Host "Teď v nastaveni.js u '$Nazev' napiš delka: '$delka' a změň zapnuto: false na zapnuto: true."
