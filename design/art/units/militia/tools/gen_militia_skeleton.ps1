Add-Type -AssemblyName System.Drawing

$outDir = "D:\Learning\opengame-data\games\9ffcbd34-7129-4f3c-b8d0-8be055f5043f\design\art\units\militia"
if(-not (Test-Path -LiteralPath $outDir)){ New-Item -ItemType Directory -Path $outDir -Force | Out-Null }

# ================= 规格 =================
$FW = 64; $FH = 64
$SS = 4                      # 超采样倍数
$anims = @(
  [pscustomobject]@{key='idle';      name='待机'; frames=4; fps=4;  loop=$true },
  [pscustomobject]@{key='walk';      name='行走'; frames=8; fps=8;  loop=$true },
  [pscustomobject]@{key='slash';     name='挥击'; frames=6; fps=10; loop=$false},
  [pscustomobject]@{key='thrust';    name='突刺'; frames=8; fps=10; loop=$false},
  [pscustomobject]@{key='bow';       name='射击'; frames=8; fps=10; loop=$false},
  [pscustomobject]@{key='hurt';      name='受击'; frames=4; fps=8;  loop=$false},
  [pscustomobject]@{key='spellcast'; name='施术'; frames=6; fps=8;  loop=$false}
)
$dirs = @('down','left','right','up')
$cols = 8
$rows = $dirs.Count * $anims.Count

# ================= 色板（中性灰阶）=================
$cSkin = [System.Drawing.Color]::FromArgb(255,216,209,196)
$cBody = [System.Drawing.Color]::FromArgb(255,150,144,132)
$cLimb = [System.Drawing.Color]::FromArgb(255,126,120,110)
$cBack = [System.Drawing.Color]::FromArgb(255,98,93,85)
$cWep  = [System.Drawing.Color]::FromArgb(255,70,66,60)

function New-Pen([System.Drawing.Color]$c, [double]$w){
  $p = New-Object System.Drawing.Pen $c, ([float]$w)
  $p.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $p.EndCap   = [System.Drawing.Drawing2D.LineCap]::Round
  $p.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
  return $p
}

# 角度约定：0 = 正上，90 = 右，180 = 正下，270 = 左
function Draw-Bone($g, [double]$x, [double]$y, [double]$ang, [double]$len, [System.Drawing.Color]$c, [double]$w){
  $rad = $ang * [Math]::PI / 180.0
  $x2 = $x + [Math]::Sin($rad) * $len
  $y2 = $y - [Math]::Cos($rad) * $len
  $pen = New-Pen $c $w
  $g.DrawLine($pen, [float]$x, [float]$y, [float]$x2, [float]$y2)
  $pen.Dispose()
  return @($x2, $y2)
}

# ================= 姿态 =================
function Get-Pose([string]$dir, [string]$anim, [int]$i, [int]$n){
  $p = [ordered]@{
    lean=0.0; bob=0.0; headDY=0.0;
    shF=172.0; elF=176.0; shB=188.0; elB=184.0;
    thF=180.0; knF=180.0; thB=180.0; knB=180.0;
    wepAng=0.0; wepLen=15.0; wepKind='line'; wepHide=$false; wepBack=$false; bowPull=0.0
  }
  $side = ($dir -eq 'left' -or $dir -eq 'right')
  $tp = if($n -gt 1){ $i / [double]($n - 1) } else { 0.0 }
  $ph = $tp * 2.0 * [Math]::PI
  $s = [Math]::Sin($ph); $c = [Math]::Cos($ph)

  switch($anim){
    'idle' {
      $p.bob = -0.7 - 0.5 * $s
      $p.headDY = 0.35 * $s
      $p.lean = 1.2 * $s
      if($side){ $p.shF = 174.0; $p.elF = 181.0; $p.shB = 186.0; $p.elB = 179.0 }
      else { $p.shF = 172.0; $p.elF = 177.0; $p.shB = 188.0; $p.elB = 183.0 }
      $p.wepAng = if($side){ 256.0 } else { 26.0 }
    }
    'walk' {
      $p.bob = -1.3 * [Math]::Abs($c)
      $sw = 24.0 * $s
      $p.thF = 180.0 + $sw; $p.knF = $p.thF + 14.0 * [Math]::Max(0.0, -$s)
      $p.thB = 180.0 - $sw; $p.knB = $p.thB + 14.0 * [Math]::Max(0.0, $s)
      $p.shF = 180.0 - 15.0 * $s; $p.elF = $p.shF + 12.0
      $p.shB = 180.0 + 15.0 * $s; $p.elB = $p.shB + 12.0
      $p.lean = 3.0
      $p.wepAng = if($side){ 247.0 } else { 22.0 }
    }
    'slash' {
      $wepExtra = if($side){ 4.0 } else { 8.0 }
      if($i -le 1){
        $armAng = if($side){ 344.0 - 8.0 * $i } else { 18.0 + 6.0 * $i }   # 蓄力上扬
        $p.lean = -7.0 - 2.0 * $i
      } elseif($i -le 3){
        $k = ($i - 1) / 2.0
        $from = if($side){ 336.0 } else { 24.0 }
        $to   = if($side){ 206.0 } else { 118.0 }
        $armAng = $from + ($to - $from) * $k                                # 挥下
        $p.lean = 9.0 * $k
      } else {
        $k = ($i - 4) / 1.0
        $base = if($side){ 206.0 } else { 118.0 }
        $back = if($side){ 14.0 } else { 16.0 }
        $armAng = $base + $back * $k
        $p.lean = 9.0 - 10.0 * $k
      }
      $p.shF = $armAng
      $p.elF = $armAng + 4.0
      if($side){ $p.shB = 196.0; $p.elB = 190.0 } else { $p.shB = 202.0; $p.elB = 192.0 }
      $p.wepAng = $armAng + $wepExtra
      $p.wepLen = 17.0
      $p.thF = 180.0 + 12.0; $p.knF = 192.0
      $p.thB = 180.0 - 11.0; $p.knB = 168.0
    }
    'thrust' {
      if($i -le 1){ $ex = -4.0 + 2.0 * $i; $lean = -6.0 }        # 后引
      elseif($i -le 4){ $ex = -2.0 + 12.0 * (($i - 2) / 2.0); $lean = 9.0 }  # 前刺
      else { $ex = 10.0 - 5.0 * (($i - 5) / 2.0); $lean = 4.0 }   # 回收
      $p.lean = $lean
      $p.wepLen = 18.0
      if($side){
        $p.shF = 250.0; $p.elF = 258.0 + $ex * 0.4
        $p.shB = 244.0; $p.elB = 252.0
        $p.wepAng = 272.0
      } else {
        $p.shF = 84.0; $p.elF = 92.0
        $p.shB = 96.0;  $p.elB = 104.0
        $p.wepAng = 58.0; $p.wepLen = 16.0
      }
      $p.thF = 180.0 + 16.0; $p.knF = 198.0
      $p.thB = 180.0 - 18.0; $p.knB = 160.0
    }
    'bow' {
      if($i -le 2){ $pull = 0.0 }
      elseif($i -le 5){ $pull = 5.0 * (($i - 2) / 3.0) }
      else { $pull = 5.0 - 5.0 * (($i - 5) / 2.0) }
      $p.bowPull = $pull
      $p.wepKind = 'bow'
      $p.lean = 2.0
      if($side){
        $p.shF = 264.0; $p.elF = 272.0
        $p.shB = 264.0; $p.elB = 290.0 + $pull * 2.0
        $p.wepAng = 270.0
      } else {
        $p.shF = 76.0;  $p.elF = 66.0
        $p.shB = 104.0; $p.elB = 94.0 - $pull * 2.0
        $p.wepAng = 90.0
      }
      $p.thF = 180.0 + 9.0; $p.knF = 189.0
      $p.thB = 180.0 - 9.0; $p.knB = 171.0
    }
    'hurt' {
      $k = [Math]::Sin(($i / [double]($n - 1)) * [Math]::PI)
      $p.lean = -14.0 * $k
      $p.headDY = -1.0 * $k
      $p.bob = 0.9 * $k
      $p.shF = 208.0 - 30.0 * $k; $p.elF = 194.0 - 24.0 * $k
      $p.shB = 152.0 + 30.0 * $k; $p.elB = 166.0 + 24.0 * $k
      $p.thF = 180.0 + 10.0 * $k; $p.knF = 190.0
      $p.thB = 180.0 - 12.0 * $k; $p.knB = 168.0
      $p.wepHide = ($k -gt 0.3)
    }
    'spellcast' {
      $k = if($i -le 2){ $i / 2.0 } else { 1.0 }
      $p.shF = 180.0 - 140.0 * $k; $p.elF = 180.0 - 160.0 * $k
      $p.shB = 180.0 + 140.0 * $k; $p.elB = 180.0 + 160.0 * $k
      $p.headDY = -0.9 * $k
      $p.lean = -2.5 * $k
      $p.wepHide = $true
    }
  }
  if($dir -eq 'up'){ $p.wepBack = $true }
  return $p
}

# ================= 单帧（64 空间）=================
function Draw-Frame($g, [string]$dir, [string]$anim, [int]$i, [int]$n){
  $p = Get-Pose $dir $anim $i $n
  $side = ($dir -eq 'left' -or $dir -eq 'right')
  $bob = $p.bob
  $leanRad = $p.lean * [Math]::PI / 180.0

  $headCX = 32.0
  $headCY = 24.3 + $bob + $p.headDY
  $neckY  = 36.0 + $bob
  $hipY   = 48.4 + $bob
  $shOff  = [Math]::Sin($leanRad) * 11.0
  $shY    = $neckY + 0.6

  if($side){ $shFx = 32.0; $shBx = 32.0; $hipFx = 32.0 - 1.6; $hipBx = 32.0 + 1.6 }
  else { $shFx = 32.0 + 6.6; $shBx = 32.0 - 6.6; $hipFx = 32.0 + 4.2; $hipBx = 32.0 - 4.2 }
  $shFx += $shOff * 0.3; $shBx += $shOff * 0.3
  $hipFx += $shOff * 0.85; $hipBx += $shOff * 0.85

  # 武器画在身后（上方向）
  $drawWep = {
    param($hand)
    if($p.wepHide){ return }
    if($p.wepKind -eq 'bow'){
      $bx = $hand[0]; $by = $hand[1]
      $penB = New-Pen $cWep 1.9
      if($side){
        $g.DrawArc($penB, [float]($bx - 10.5), [float]($by - 10.5), 21.0, 21.0, -74.0, 148.0)
        $penB.Dispose()
        $penS = New-Pen $cWep 1.1
        $g.DrawLine($penS, [float]($bx - 7.4), [float]($by - 9.6), [float]($bx + $p.bowPull), [float]$by)
        $g.DrawLine($penS, [float]($bx - 7.4), [float]($by + 9.6), [float]($bx + $p.bowPull), [float]$by)
        $penS.Dispose()
      } else {
        $g.DrawArc($penB, [float]($bx - 10.0), [float]($by - 10.0), 20.0, 20.0, 15.0, 150.0)
        $penB.Dispose()
        $penS = New-Pen $cWep 1.1
        $g.DrawLine($penS, [float]($bx - 9.4), [float]($by - 2.6), [float]($bx - 2.0 + $p.bowPull), [float]($by + 1.0))
        $g.DrawLine($penS, [float]($bx - 9.4), [float]($by + 2.6), [float]($bx - 2.0 + $p.bowPull), [float]($by + 1.0))
        $penS.Dispose()
      }
    } else {
      Draw-Bone $g $hand[0] $hand[1] $p.wepAng $p.wepLen $cWep 2.3 | Out-Null
    }
  }

  # ---- 后腿 ----
  $knee = Draw-Bone $g $hipBx $hipY $p.thB 6.0 $cBack 4.4
  $foot = Draw-Bone $g $knee[0] $knee[1] $p.knB 5.6 $cBack 4.2
  $bFoot = New-Object System.Drawing.SolidBrush $cBack
  $fxo = if($side){ -1.6 } else { 0.0 }
  $g.FillEllipse($bFoot, [float]($foot[0] - 2.4 + $fxo), [float]($foot[1] - 1.4), 5.4, 3.0)
  $bFoot.Dispose()

  # ---- 后臂 ----
  $elb = Draw-Bone $g $shBx $shY $p.shB 6.6 $cBack 3.4
  $hndB = Draw-Bone $g $elb[0] $elb[1] $p.elB 6.0 $cBack 3.1

  if($p.wepBack){ & $drawWep $hndB }

  # ---- 躯干（收腰多边形）----
  $pts = @(
    [System.Drawing.PointF]::new([float](32.0 - 5.6 + $shOff * 0.25), [float]($shY - 1.4)),
    [System.Drawing.PointF]::new([float](32.0 + 5.6 + $shOff * 0.25), [float]($shY - 1.4)),
    [System.Drawing.PointF]::new([float](32.0 + 4.0 + $shOff * 0.65), [float]($hipY - 3.6)),
    [System.Drawing.PointF]::new([float](32.0 + 5.2 + $shOff * 0.95), [float]($hipY + 0.8)),
    [System.Drawing.PointF]::new([float](32.0 - 5.2 + $shOff * 0.95), [float]($hipY + 0.8)),
    [System.Drawing.PointF]::new([float](32.0 - 4.0 + $shOff * 0.65), [float]($hipY - 3.6))
  )
  $brushTorso = New-Object System.Drawing.SolidBrush $cBody
  $g.FillPolygon($brushTorso, $pts)
  $brushTorso.Dispose()

  # ---- 脖子 ----
  $penN = New-Pen $cSkin 4.6
  $g.DrawLine($penN, [float]($headCX + $shOff * 0.25), [float]($headCY + 7.0), [float](32.0 + $shOff * 0.2), [float]($neckY + 0.6))
  $penN.Dispose()

  # ---- 头 ----
  $brushSkin = New-Object System.Drawing.SolidBrush $cSkin
  $g.FillEllipse($brushSkin, [float]($headCX - 7.2 + $shOff * 0.3), [float]($headCY - 8.2), 14.4, 16.4)
  $brushSkin.Dispose()

  # ---- 前腿 ----
  $knee2 = Draw-Bone $g $hipFx $hipY $p.thF 6.0 $cLimb 4.6
  $foot2 = Draw-Bone $g $knee2[0] $knee2[1] $p.knF 5.6 $cLimb 4.4
  $bFoot2 = New-Object System.Drawing.SolidBrush $cLimb
  $g.FillEllipse($bFoot2, [float]($foot2[0] - 2.6 + $fxo), [float]($foot2[1] - 1.5), 5.8, 3.2)
  $bFoot2.Dispose()

  # ---- 前臂 ----
  $elb2 = Draw-Bone $g $shFx $shY $p.shF 6.6 $cLimb 3.6
  $hndF = Draw-Bone $g $elb2[0] $elb2[1] $p.elF 6.0 $cLimb 3.3

  if(-not $p.wepBack){ & $drawWep $hndF }
}

# ================= 渲染 =================
function Render-Cell([string]$dir, [string]$anim, [int]$f, [int]$n){
  $big = [System.Drawing.Bitmap]::new($FW * $SS, $FH * $SS, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $gb = [System.Drawing.Graphics]::FromImage($big)
  $gb.Clear([System.Drawing.Color]::Transparent)
  $gb.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $gb.ScaleTransform([float]$SS, [float]$SS)
  Draw-Frame $gb $dir $anim $f $n
  $gb.Dispose()
  $small = [System.Drawing.Bitmap]::new($FW, $FH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $gs = [System.Drawing.Graphics]::FromImage($small)
  $gs.Clear([System.Drawing.Color]::Transparent)
  $gs.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $gs.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $gs.DrawImage($big, 0, 0, $FW, $FH)
  $gs.Dispose(); $big.Dispose()
  return $small
}

$sheetW = $cols * $FW; $sheetH = $rows * $FH
$sheet = [System.Drawing.Bitmap]::new($sheetW, $sheetH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($sheet)
$g.Clear([System.Drawing.Color]::Transparent)
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half

for($d = 0; $d -lt $dirs.Count; $d++){
  $dir = $dirs[$d]
  for($a = 0; $a -lt $anims.Count; $a++){
    $an = $anims[$a]
    for($f = 0; $f -lt $an.frames; $f++){
      $cellBmp = Render-Cell $dir $an.key $f $an.frames
      if($dir -eq 'right'){
        $cellBmp.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX)
      }
      $ox = $f * $FW
      $oy = ($d * $anims.Count + $a) * $FH
      $g.DrawImage($cellBmp, (New-Object System.Drawing.Rectangle $ox, $oy, $FW, $FH))
      $cellBmp.Dispose()
    }
  }
}
$g.Dispose()
$masterPath = Join-Path $outDir "militia_skeleton_1x.png"
$sheet.Save($masterPath, [System.Drawing.Imaging.ImageFormat]::Png)
$sheet.Dispose()

# ================= 预览 A：下方向 7 类动画 × 3 帧 =================
$src = [System.Drawing.Bitmap]::FromFile($masterPath)
$fontL = New-Object System.Drawing.Font("Microsoft YaHei", 10)
$fontS2 = New-Object System.Drawing.Font("Microsoft YaHei", 8)
$dimBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255,172,154,122))
$zoom = 3; $cellPx = $FW * $zoom; $labelW = 130
$pA_w = $labelW + 3 * $cellPx; $pA_h = $anims.Count * $cellPx
$pA = [System.Drawing.Bitmap]::new($pA_w, $pA_h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gA = [System.Drawing.Graphics]::FromImage($pA)
$gA.Clear([System.Drawing.Color]::FromArgb(255,22,18,14))
$gA.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$gA.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
for($a = 0; $a -lt $anims.Count; $a++){
  $an = $anims[$a]
  $gA.DrawString($an.name, $fontL, [System.Drawing.Brushes]::White, [float]12, [float]($a * $cellPx + 16))
  $gA.DrawString(("{0}f · {1}fps" -f $an.frames, $an.fps), $fontS2, $dimBrush, [float]12, [float]($a * $cellPx + 44))
  $pick = @(0, [int][Math]::Floor($an.frames / 2), ($an.frames - 1))
  for($k = 0; $k -lt 3; $k++){
    $srcRect = New-Object System.Drawing.Rectangle ($pick[$k] * $FW), ($a * $FH), $FW, $FH
    $dstRect = New-Object System.Drawing.Rectangle ([int]($labelW + $k * $cellPx)), ([int]($a * $cellPx)), $cellPx, $cellPx
    $gA.DrawImage($src, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  }
}
$gA.Dispose()
$pA.Save((Join-Path $outDir "militia_skeleton_preview.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$pA.Dispose()

# ================= 预览 B：4 方向 × 7 类动画（中间帧）=================
$pB_w = $labelW + 4 * $cellPx; $pB_h = $anims.Count * $cellPx
$pB = [System.Drawing.Bitmap]::new($pB_w, $pB_h, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gB = [System.Drawing.Graphics]::FromImage($pB)
$gB.Clear([System.Drawing.Color]::FromArgb(255,22,18,14))
$gB.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$gB.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$dirLabels = @('下 down','左 left','右 right','上 up')
for($k = 0; $k -lt 4; $k++){
  $gB.DrawString($dirLabels[$k], $fontS2, [System.Drawing.Brushes]::White, [float]($labelW + $k * $cellPx + 8), [float]8)
}
for($a = 0; $a -lt $anims.Count; $a++){
  $an = $anims[$a]
  $gB.DrawString($an.name, $fontL, [System.Drawing.Brushes]::White, [float]12, [float]($a * $cellPx + 16))
  for($d = 0; $d -lt 4; $d++){
    $mid = [int][Math]::Floor($an.frames / 2)
    $srcRect = New-Object System.Drawing.Rectangle ($mid * $FW), (($d * $anims.Count + $a) * $FH), $FW, $FH
    $dstRect = New-Object System.Drawing.Rectangle ([int]($labelW + $d * $cellPx)), ([int]($a * $cellPx + 24)), $cellPx, $cellPx
    $gB.DrawImage($src, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
  }
}
$gB.Dispose()
$pB.Save((Join-Path $outDir "militia_skeleton_dirs.png"), [System.Drawing.Imaging.ImageFormat]::Png)
$pB.Dispose()
$src.Dispose()

# ================= 帧表 JSON =================
$rowsOut = @()
for($a = 0; $a -lt $anims.Count; $a++){
  $an = $anims[$a]
  $rowsOut += [ordered]@{ key=$an.key; name=$an.name; frames=$an.frames; fps=$an.fps; loop=$an.loop; rowIndexInBlock=$a }
}
$json = [ordered]@{
  name = 'militia_skeleton'
  version = 'v1'
  frame = [ordered]@{ width=$FW; height=$FH }
  grid = [ordered]@{ cols=$cols; rows=$rows; width=$sheetW; height=$sheetH }
  padding = [ordered]@{
    bodyBox = @(30,47)
    top = 16
    footBaseline = 61
    leftRight = 17
    note = '帧内留白制：64×64 帧内角色实占约 30×47，左右各留 ≥17px 供武器挥击与披风摆动，顶部留白避免与 UI 血条冲突'
  }
  directions = $dirs
  directionRowSpan = $anims.Count
  frameIndexRule = 'row = directionIndex * 7 + animationIndex；col = 帧序号（不足 8 帧的行右侧留空）'
  animations = $rowsOut
}
$jsonPath = Join-Path $outDir "militia_skeleton.json"
$json | ConvertTo-Json -Depth 6 | Out-File -LiteralPath $jsonPath -Encoding utf8

"master : $masterPath ($sheetW x $sheetH)"
"previewA: $(Join-Path $outDir 'militia_skeleton_preview.png')"
"previewB: $(Join-Path $outDir 'militia_skeleton_dirs.png')"
"json   : $jsonPath"
