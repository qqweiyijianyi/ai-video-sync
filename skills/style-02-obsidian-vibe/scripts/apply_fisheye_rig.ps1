<#
.SYNOPSIS
  Style 02 v2.0 一键 14mm 光学鱼眼 + 边缘色散 + 径向微虚化 + 无畸变 HUD 叠层封装脚本
.DESCRIPTION
  将 Remotion 渲染的 1.25x 过采样纯画面母片（3:4 为 1350x1800，16:9 为 2400x1350）
  经由 FFmpeg 正桶形鱼眼畸变（k1 > 0）、边缘红青色散、径向 f/1.4 外缘柔化与暗角处理后，
  叠加独立透明通道无畸变字幕层（ProRes 4444 .mov）并混入规范响度音频，输出 BT.709 成片。
.EXAMPLE
  .\apply_fisheye_rig.ps1 -WorldMp4 world_1350x1800.mp4 -HudMov hud_alpha.mov -AudioWav mix.wav -OutMp4 final.mp4 -FisheyeStartFrame 124 -Aspect 3x4
#>
param(
  [Parameter(Mandatory = $true)][string]$WorldMp4,
  [Parameter(Mandatory = $false)][string]$HudMov = "",
  [Parameter(Mandatory = $false)][string]$AudioWav = "",
  [Parameter(Mandatory = $true)][string]$OutMp4,
  [Parameter(Mandatory = $false)][int]$FisheyeStartFrame = 124,
  [Parameter(Mandatory = $false)][ValidateSet("3x4", "9x16", "16x9")][string]$Aspect = "3x4",
  [Parameter(Mandatory = $false)][switch]$LightFisheye,
  [Parameter(Mandatory = $false)][int]$Fps = 30,
  [Parameter(Mandatory = $false)][double]$DurationSeconds = 0,
  [Parameter(Mandatory = $false)][int]$Crf = 16,
  [Parameter(Mandatory = $false)][switch]$Software
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $WorldMp4)) { throw "WorldMp4 不存在: $WorldMp4" }
$outParent = Split-Path -Parent $OutMp4
if ($outParent -and -not (Test-Path $outParent)) { New-Item -ItemType Directory -Force -Path $outParent | Out-Null }

# 按画幅与模式锁定经过实测校准的 14mm 正桶形鱼眼与过采样裁切参数
# -LightFisheye 专为实操网页/软件截图设计：保留广角弧度同时中心 68% 锐利区零模糊、文字清晰可读
if ($Aspect -eq "3x4") {
  $outW = 1080; $outH = 1440
  $cropW = 1140; $cropH = 1520
  if ($LightFisheye) {
    $k1 = "0.28"; $k2 = "0.06"; $blurSigma = "1.9"; $sharpRad = "0.68"; $fadeSpan = "0.50"; $vigAngle = "PI/5.0"; $grain = "2"
  } else {
    $k1 = "0.38"; $k2 = "0.09"; $blurSigma = "2.4"; $sharpRad = "0.62"; $fadeSpan = "0.55"; $vigAngle = "PI/4.6"; $grain = "3"
  }
  $rW = 1086; $rH = 1448; $rX = 3; $rY = 4
  $bW = 1074; $bH = 1432; $bX = 3; $bY = 4
} elseif ($Aspect -eq "9x16") {
  $outW = 1080; $outH = 1920
  $cropW = 1140; $cropH = 2026
  if ($LightFisheye) {
    $k1 = "0.22"; $k2 = "0.04"; $blurSigma = "1.7"; $sharpRad = "0.70"; $fadeSpan = "0.48"; $vigAngle = "PI/5.2"; $grain = "2"
  } else {
    $k1 = "0.30"; $k2 = "0.06"; $blurSigma = "2.2"; $sharpRad = "0.64"; $fadeSpan = "0.52"; $vigAngle = "PI/4.8"; $grain = "3"
  }
  $rW = 1086; $rH = 1930; $rX = 3; $rY = 5
  $bW = 1074; $bH = 1910; $bX = 3; $bY = 5
} else {
  $outW = 1920; $outH = 1080
  $cropW = 2048; $cropH = 1152
  if ($LightFisheye) {
    $k1 = "0.20"; $k2 = "0.04"; $blurSigma = "1.8"; $sharpRad = "0.70"; $fadeSpan = "0.48"; $vigAngle = "PI/5.2"; $grain = "2"
  } else {
    $k1 = "0.26"; $k2 = "0.05"; $blurSigma = "2.2"; $sharpRad = "0.64"; $fadeSpan = "0.52"; $vigAngle = "PI/4.8"; $grain = "3"
  }
  $rW = 1930; $rH = 1086; $rX = 5; $rY = 3
  $bW = 1910; $bH = 1074; $bX = 5; $bY = 3
}

$halfW = [int]($outW / 2)
$halfH = [int]($outH / 2)

# 动态组装输入索引
$inArgs = @("-y", "-hide_banner", "-loglevel", "error", "-i", $WorldMp4)
$nextIdx = 1

$hasHud = ($HudMov -ne "" -and (Test-Path $HudMov))
$hudIdx = -1
if ($hasHud) { $inArgs += @("-i", $HudMov); $hudIdx = $nextIdx; $nextIdx++ }

$hasAudio = ($AudioWav -ne "" -and (Test-Path $AudioWav))
$audIdx = -1
if ($hasAudio) { $inArgs += @("-i", $AudioWav); $audIdx = $nextIdx; $nextIdx++ }

# 单帧径向 f/1.4 边缘柔化遮罩（仅运算 1 帧并循环，几乎零开销）
$maskSrc = "color=c=black:s=${outW}x${outH}:r=${Fps}:d=0.04,format=gray,geq=lum='255*clip((hypot((X-${halfW})/${halfW},(Y-${halfH})/${halfH})-${sharpRad})/${fadeSpan},0,1)'"
$inArgs += @("-f", "lavfi", "-i", $maskSrc)
$maskIdx = $nextIdx

# 组装滤镜链：强制 setsar=1 防止 RGB 色散微缩导致 concat SAR 不匹配报错
$fcParts = @()
if ($FisheyeStartFrame -gt 0) {
  $fcParts += "[0:v]trim=start_frame=0:end_frame=${FisheyeStartFrame},setpts=PTS-STARTPTS,scale=${outW}:${outH}:flags=lanczos,setsar=1,format=rgb24[act1]"
  $fcParts += "[0:v]trim=start_frame=${FisheyeStartFrame},setpts=PTS-STARTPTS,lenscorrection=cx=0.5:cy=0.5:k1=${k1}:k2=${k2}:i=bilinear,crop=${cropW}:${cropH}:(iw-${cropW})/2:(ih-${cropH})/2,scale=${outW}:${outH}:flags=lanczos,setsar=1,format=rgb24[fish]"
} elseif ($Aspect -eq "9x16") {
  $outW = 1080; $outH = 1920
  $cropW = 1140; $cropH = 2026
  if ($LightFisheye) {
    $k1 = "0.22"; $k2 = "0.04"; $blurSigma = "1.7"; $sharpRad = "0.70"; $fadeSpan = "0.48"; $vigAngle = "PI/5.2"; $grain = "2"
  } else {
    $k1 = "0.30"; $k2 = "0.06"; $blurSigma = "2.2"; $sharpRad = "0.64"; $fadeSpan = "0.52"; $vigAngle = "PI/4.8"; $grain = "3"
  }
  $rW = 1086; $rH = 1930; $rX = 3; $rY = 5
  $bW = 1074; $bH = 1910; $bX = 3; $bY = 5
} else {
  $fcParts += "[0:v]lenscorrection=cx=0.5:cy=0.5:k1=${k1}:k2=${k2}:i=bilinear,crop=${cropW}:${cropH}:(iw-${cropW})/2:(ih-${cropH})/2,scale=${outW}:${outH}:flags=lanczos,setsar=1,format=rgb24[fish]"
}

# 边缘红青色散 + 径向 f/1.4 外缘柔化 + 暗角 + 微胶片颗粒
$fcParts += "[fish]split=3[r][g][b]"
$fcParts += "[r]scale=${rW}:${rH}:flags=lanczos,crop=${outW}:${outH}:${rX}:${rY},setsar=1,lutrgb=g=0:b=0[rc]"
$fcParts += "[g]lutrgb=r=0:b=0[gc]"
$fcParts += "[b]scale=${bW}:${bH}:flags=lanczos,pad=${outW}:${outH}:${bX}:${bY}:black,setsar=1,lutrgb=r=0:g=0[bc]"
$fcParts += "[rc][gc]blend=all_mode=addition[rg]"
$fcParts += "[rg][bc]blend=all_mode=addition[ca]"
$fcParts += "[ca]split=2[sharp][toblur]"
$fcParts += "[toblur]gblur=sigma=${blurSigma}[soft]"
$fcParts += "[${maskIdx}:v]loop=-1:size=1:start=0,setpts=N/${Fps}/TB[mask]"
$fcParts += "[soft][mask]alphamerge[soft_a]"
$fcParts += "[sharp][soft_a]overlay=0:0:shortest=1,vignette=${vigAngle},noise=alls=${grain}:allf=t,setsar=1,format=rgb24[act2]"

if ($FisheyeStartFrame -gt 0) {
  $fcParts += "[act1][act2]concat=n=2:v=1:a=0[world]"
} elseif ($Aspect -eq "9x16") {
  $outW = 1080; $outH = 1920
  $cropW = 1140; $cropH = 2026
  if ($LightFisheye) {
    $k1 = "0.22"; $k2 = "0.04"; $blurSigma = "1.7"; $sharpRad = "0.70"; $fadeSpan = "0.48"; $vigAngle = "PI/5.2"; $grain = "2"
  } else {
    $k1 = "0.30"; $k2 = "0.06"; $blurSigma = "2.2"; $sharpRad = "0.64"; $fadeSpan = "0.52"; $vigAngle = "PI/4.8"; $grain = "3"
  }
  $rW = 1086; $rH = 1930; $rX = 3; $rY = 5
  $bW = 1074; $bH = 1910; $bX = 3; $bY = 5
} else {
  $fcParts += "[act2]copy[world]"
}

if ($hasHud) {
  $fcParts += "[world][${hudIdx}:v]overlay=0:0:shortest=1:format=auto,format=yuv420p[vout]"
} elseif ($Aspect -eq "9x16") {
  $outW = 1080; $outH = 1920
  $cropW = 1140; $cropH = 2026
  if ($LightFisheye) {
    $k1 = "0.22"; $k2 = "0.04"; $blurSigma = "1.7"; $sharpRad = "0.70"; $fadeSpan = "0.48"; $vigAngle = "PI/5.2"; $grain = "2"
  } else {
    $k1 = "0.30"; $k2 = "0.06"; $blurSigma = "2.2"; $sharpRad = "0.64"; $fadeSpan = "0.52"; $vigAngle = "PI/4.8"; $grain = "3"
  }
  $rW = 1086; $rH = 1930; $rX = 3; $rY = 5
  $bW = 1074; $bH = 1910; $bX = 3; $bY = 5
} else {
  $fcParts += "[world]format=yuv420p[vout]"
}

$mapArgs = @("-map", "[vout]")
if ($hasAudio) {
  $audChain = "[${audIdx}:a]aecho=0.8:0.74:58|125:0.24|0.14,loudnorm=I=-16:TP=-1.5:LRA=9"
  if ($DurationSeconds -gt 0) {
    $fadeStart = [math]::Max(0, $DurationSeconds - 0.15)
    $audChain += ",atrim=0:${DurationSeconds},afade=t=out:st=${fadeStart}:d=0.15"
  }
  $fcParts += "${audChain}[aout]"
  $mapArgs += @("-map", "[aout]", "-c:a", "aac", "-b:a", "256k", "-ar", "48000")
}

$filterComplex = ($fcParts -join ";")
if ($Software) {
  $vEncArgs = @("-c:v", "libx264", "-preset", "slow", "-crf", "$Crf")
} elseif ($Aspect -eq "9x16") {
  $outW = 1080; $outH = 1920
  $cropW = 1140; $cropH = 2026
  if ($LightFisheye) {
    $k1 = "0.22"; $k2 = "0.04"; $blurSigma = "1.7"; $sharpRad = "0.70"; $fadeSpan = "0.48"; $vigAngle = "PI/5.2"; $grain = "2"
  } else {
    $k1 = "0.30"; $k2 = "0.06"; $blurSigma = "2.2"; $sharpRad = "0.64"; $fadeSpan = "0.52"; $vigAngle = "PI/4.8"; $grain = "3"
  }
  $rW = 1086; $rH = 1930; $rX = 3; $rY = 5
  $bW = 1074; $bH = 1910; $bX = 3; $bY = 5
} else {
  $vEncArgs = @("-c:v", "h264_nvenc", "-preset", "p6", "-tune", "hq", "-rc", "vbr", "-cq", "$Crf", "-b:v", "0", "-profile:v", "high")
}
$ffArgs = $inArgs + @("-filter_complex", $filterComplex) + $mapArgs + $vEncArgs + @(
  "-pix_fmt", "yuv420p",
  "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
  "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0",
  "-movflags", "+faststart", "-shortest", $OutMp4
)

& ffmpeg @ffArgs
if ($LASTEXITCODE -ne 0) { throw "FFmpeg 14mm 鱼眼合成失败 (exit $LASTEXITCODE)" }

Write-Host "`n[OK] 14mm 鱼眼成片封装完成: $OutMp4" -ForegroundColor Green
& ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,color_space,sample_rate,channels -of compact=p=0 $OutMp4
