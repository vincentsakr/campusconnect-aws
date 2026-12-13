# Builds frontend/index.html (the file uploaded to S3) from index.src.html:
# embeds the Overpass font and optionally sets the API address.
#   powershell -File frontend/build.ps1                      -> keeps the YOUR-EC2-PUBLIC-IP placeholder
#   powershell -File frontend/build.ps1 -Api http://1.2.3.4:3000 -Out some.html
param([string]$Api = '', [string]$Out = "$PSScriptRoot\index.html", [string]$Font = 'D:\dev-cache\fonts\overpass\overpass-latin.woff2')
$src = [IO.File]::ReadAllText("$PSScriptRoot\index.src.html")
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($Font))
$face = "@font-face{font-family:'Overpass';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,$b64) format('woff2')}"
$html = $src.Replace('/*FONTS*/', $face)
if ($Api) { $html = $html.Replace("const API = 'http://YOUR-EC2-PUBLIC-IP:3000';", "const API = '$Api';") }
[IO.File]::WriteAllText($Out, $html, (New-Object Text.UTF8Encoding $false))
"Wrote $Out ($([math]::Round((Get-Item $Out).Length/1KB)) KB)"
