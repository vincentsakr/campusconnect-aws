# Builds frontend/index.html (the file uploaded to S3) from index.src.html:
# embeds the fonts, GSAP and event photos from frontend/vendor so the page needs nothing from the internet,
# and optionally sets the API address.
#   powershell -File frontend/build.ps1                      -> keeps the YOUR-EC2-PUBLIC-IP placeholder
#   powershell -File frontend/build.ps1 -Api http://1.2.3.4:3000 -Out some.html
param([string]$Api = '', [string]$Out = "$PSScriptRoot\index.html")
$v = "$PSScriptRoot\vendor"
$src = [IO.File]::ReadAllText("$PSScriptRoot\index.src.html")
function Get-Face($name, $file, $weights) {
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$v\$file"))
  "@font-face{font-family:'$name';font-style:normal;font-weight:$weights;font-display:swap;src:url(data:font/woff2;base64,$b64) format('woff2')}"
}
$faces = (Get-Face 'Unbounded' 'unbounded.woff2' '200 900') + "`n" + (Get-Face 'Bricolage' 'bricolage.woff2' '200 800')
$gsap = "<script>" + [IO.File]::ReadAllText("$v\gsap.min.js") + "</script>`n<script>" + [IO.File]::ReadAllText("$v\ScrollTrigger.min.js") + "</script>"
$photos = (Get-ChildItem "$v\photos\*.webp" | Sort-Object Name | ForEach-Object { "$($_.BaseName):'data:image/webp;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName)))'" }) -join ','
$html = $src.Replace('/*FONTS*/', $faces).Replace('<!--GSAP-->', $gsap).Replace('/*PHOTOS*/', $photos)
if ($Api) { $html = $html.Replace("const API = 'http://YOUR-EC2-PUBLIC-IP:3000';", "const API = '$Api';") }
[IO.File]::WriteAllText($Out, $html, (New-Object Text.UTF8Encoding $false))
"Wrote $Out ($([math]::Round((Get-Item $Out).Length/1KB)) KB)"
