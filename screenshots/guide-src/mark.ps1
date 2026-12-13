# Draws red click markers on a screenshot.
# Usage: mark.ps1 -In shot.jpg -Out marked.jpg -Marks "x,y,w,h,1,Label text;x,y,w,h,2,Other label"
# x,y,w,h is the box around the thing to click (screenshot pixels); the number goes in a red badge.
param([string]$In, [string]$Out, [string]$Marks)
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile($In)
$bmp = New-Object System.Drawing.Bitmap $src.Width, $src.Height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = 'AntiAlias'; $g.TextRenderingHint = 'AntiAliasGridFit'
$g.DrawImage($src, 0, 0, $src.Width, $src.Height)
$red = [System.Drawing.Color]::FromArgb(230, 220, 30, 40)
$pen = New-Object System.Drawing.Pen $red, 4
$brush = New-Object System.Drawing.SolidBrush $red
$white = [System.Drawing.Brushes]::White
$fBadge = New-Object System.Drawing.Font 'Segoe UI', 13, ([System.Drawing.FontStyle]::Bold)
$fLabel = New-Object System.Drawing.Font 'Segoe UI', 12, ([System.Drawing.FontStyle]::Bold)
foreach ($m in ($Marks -split ';' | Where-Object { $_.Trim() })) {
  $p = $m -split ',', 6
  $x = [int]$p[0]; $y = [int]$p[1]; $w = [int]$p[2]; $h = [int]$p[3]; $n = $p[4]; $label = $p[5]
  $g.DrawRectangle($pen, $x - 4, $y - 4, $w + 8, $h + 8)
  # badge
  $bx = $x - 18; $by = $y - 18; if ($bx -lt 2) { $bx = 2 }; if ($by -lt 2) { $by = 2 }
  $g.FillEllipse($brush, $bx, $by, 30, 30)
  $sz = $g.MeasureString($n, $fBadge)
  $g.DrawString($n, $fBadge, $white, $bx + 15 - $sz.Width / 2, $by + 15 - $sz.Height / 2)
  if ($label) {
    $ls = $g.MeasureString($label, $fLabel)
    $lx = $x + $w + 12; $ly = $y + $h / 2 - $ls.Height / 2 - 3
    if ($lx + $ls.Width + 12 -gt $bmp.Width) { $lx = $x + $w - $ls.Width - 12; $ly = $y + $h + 10 }
    if ($ly + $ls.Height + 6 -gt $bmp.Height) { $ly = $y - $ls.Height - 16 }
    $g.FillRectangle($brush, $lx, $ly, $ls.Width + 12, $ls.Height + 6)
    $g.DrawString($label, $fLabel, $white, $lx + 6, $ly + 3)
  }
}
$src.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 90L
$bmp.Save($Out, $codec, $ep); $bmp.Dispose(); $g.Dispose()
"marked: $Out"
