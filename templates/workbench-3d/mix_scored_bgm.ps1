param(
    [Parameter(Mandatory = $true)]
    [string]$BgmPath,

    [Parameter(Mandatory = $true)]
    [string]$VoicePath,

    [Parameter(Mandatory = $true)]
    [string]$OutPath,

    [double]$StartSec = 16.0,
    [double]$DurationSec = 55.2,
    [double]$GainDb = -5.5
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $BgmPath)) {
    throw "未找到 BGM 文件: $BgmPath"
}
if (-not (Test-Path $VoicePath)) {
    throw "未找到人声文件: $VoicePath"
}

$outDir = Split-Path -Parent $OutPath
if ($outDir -and -not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
}

# 情绪分段音量包络（可根据当期脚本节点自行调整）：
#   0.0 - 2.4s   开场定调铺垫 (0.78)
#   2.4 - 15.05s 痛点解析略收紧 (0.56)
#  15.05 - 28.9s 解决推进抬升 (0.88)
#  28.9 - 33.9s 章节高潮抬升 (1.15)
#  33.9 - 结尾   实操顺畅推进 (0.90) + 末尾 1.2s 顺滑淡出
$volExpr = "if(lt(t,2.4),0.78,if(lt(t,15.05),0.56,if(lt(t,28.9),0.88,if(lt(t,33.9),1.15,0.90))))"
$fadeOutStart = [math]::Max(0.5, [math]::Round($DurationSec - 1.6, 2))
$trimEnd = [math]::Round($DurationSec - 0.4, 2)

$fc = "[0:a]atrim=start=${StartSec}:duration=${DurationSec},asetpts=PTS-STARTPTS,aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,highpass=f=60,equalizer=f=1800:width_type=o:width=1.4:g=-3,volume='${volExpr}':eval=frame,afade=t=in:st=0:d=0.6,afade=t=out:st=${fadeOutStart}:d=1.2[bgm_eq];[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[voice];[bgm_eq][voice]sidechaincompress=threshold=0.035:ratio=5:attack=15:release=260:makeup=1,volume=${GainDb}dB,atrim=0:${trimEnd}[outa]"

& ffmpeg -y -v error -i "$BgmPath" -i "$VoicePath" -filter_complex "$fc" -map "[outa]" -c:a aac -b:a 192k "$OutPath"
if ($LASTEXITCODE -ne 0) {
    throw "FFmpeg 侧链混音失败，退出码: $LASTEXITCODE"
}

Write-Output "已输出情绪闪避配乐: $OutPath"
& ffmpeg -i "$OutPath" -af "volumedetect" -f null - 2>&1 | Select-String "mean_volume|max_volume"
