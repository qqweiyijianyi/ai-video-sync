param(
  [Parameter(Mandatory = $true)][string]$WorldMp4,
  [Parameter(Mandatory = $true)][string]$HudMov,
  [Parameter(Mandatory = $true)][string]$OutMp4,
  [Parameter(Mandatory = $false)][string]$AudioWav = "",
  [Parameter(Mandatory = $false)][ValidateSet("9x16", "16x9")][string]$Aspect = "9x16",
  [Parameter(Mandatory = $false)][switch]$Preview480p
)

$ErrorActionPreference = "Stop"
$outParent = Split-Path -Parent $OutMp4
if ($outParent -and -not (Test-Path $outParent)) { New-Item -ItemType Directory -Force -Path $outParent | Out-Null }

if ($Aspect -eq "16x9") {
  # Pure clean Light-Fisheye 16:9 (2400x1350 -> k1=0.20, k2=0.04 -> crop 2048x1152 -> 1920x1080)
  $fc = "[0:v]lenscorrection=cx=0.5:cy=0.5:k1=0.20:k2=0.04:i=bilinear,crop=2048:1152:(iw-2048)/2:(ih-1152)/2,scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p[w];[1:v]setsar=1[h];[w][h]overlay=0:0:shortest=1:format=auto,format=yuv420p[vout]"
} elseif ($Preview480p) {
  # Fast 480p 9:16 preview (480x854)
  $fc = "[0:v]lenscorrection=cx=0.5:cy=0.5:k1=0.22:k2=0.04:i=bilinear,crop=456:810:(iw-456)/2:(ih-810)/2,scale=480:854:flags=lanczos,setsar=1,format=yuv420p[w];[1:v]scale=480:854:flags=lanczos,setsar=1[h];[w][h]overlay=0:0:shortest=1:format=auto,format=yuv420p[vout]"
} else {
  # Pure clean Light-Fisheye 9:16 (1350x2400 -> k1=0.22, k2=0.04 -> crop 1140x2026 -> 1080x1920)
  $fc = "[0:v]lenscorrection=cx=0.5:cy=0.5:k1=0.22:k2=0.04:i=bilinear,crop=1140:2026:(iw-1140)/2:(ih-2026)/2,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p[w];[1:v]setsar=1[h];[w][h]overlay=0:0:shortest=1:format=auto,format=yuv420p[vout]"
}

$args = @(
  "-y", "-hide_banner", "-loglevel", "error",
  "-i", $WorldMp4,
  "-i", $HudMov
)
if ($AudioWav -ne "" -and (Test-Path $AudioWav)) {
  $args += @("-i", $AudioWav, "-filter_complex", $fc, "-map", "[vout]", "-map", "2:a:0", "-c:a", "aac", "-b:a", "192k", "-shortest")
} else {
  $args += @("-filter_complex", $fc, "-map", "[vout]", "-an")
}

$cqVal = if ($Preview480p) { "21" } else { "16" }
$args += @(
  "-c:v", "h264_nvenc", "-preset", "p4", "-tune", "hq", "-rc", "vbr", "-cq", $cqVal, "-b:v", "0",
  "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
  "-movflags", "+faststart", $OutMp4
)

& ffmpeg @args
if ($LASTEXITCODE -ne 0) { throw "FFmpeg failed with exit code $LASTEXITCODE" }
Write-Host "[OK] Pure Light-Fisheye (no color overlays) exported: $OutMp4" -ForegroundColor Green
