<#
  WitheredDevs | Projects — Standalone Test Bundler (withered-singletest.html)
  Bundles index.html + styles.css + mods-data.js + pages.js + app.js + assets/*
  into a single self-contained HTML file on the Desktop.
#>
$ErrorActionPreference = "Stop"

$ProjectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DesktopDir = [Environment]::GetFolderPath("Desktop")
$OutFile    = Join-Path $DesktopDir "withered-singletest.html"

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$html  = [System.IO.File]::ReadAllText((Join-Path $ProjectDir "index.html"), $utf8NoBom)
$css   = [System.IO.File]::ReadAllText((Join-Path $ProjectDir "styles.css"), $utf8NoBom)
$data  = [System.IO.File]::ReadAllText((Join-Path $ProjectDir "mods-data.js"), $utf8NoBom)
$pages = [System.IO.File]::ReadAllText((Join-Path $ProjectDir "pages.js"), $utf8NoBom)
$js    = [System.IO.File]::ReadAllText((Join-Path $ProjectDir "app.js"), $utf8NoBom)

$assetsDir = Join-Path $ProjectDir "assets"
$inlinedAssets = 0
if (Test-Path $assetsDir) {
  Get-ChildItem -Path $assetsDir -File -Recurse | ForEach-Object {
    $rel = $_.FullName.Substring($ProjectDir.Length + 1).Replace('\', '/')
    $usedInData = $data.Contains($rel)
    $usedInCss  = $css.Contains($rel)
    if ($usedInData -or $usedInCss) {
      $ext = $_.Extension.ToLowerInvariant()
      $mime = switch ($ext) {
        ".png"   { "image/png" }
        ".jpg"   { "image/jpeg" }
        ".jpeg"  { "image/jpeg" }
        ".webp"  { "image/webp" }
        ".gif"   { "image/gif" }
        ".svg"   { "image/svg+xml" }
        ".otf"   { "font/otf" }
        ".ttf"   { "font/ttf" }
        ".woff2" { "font/woff2" }
        ".mp3"   { "audio/mpeg" }
        ".ogg"   { "audio/ogg" }
        default  { "application/octet-stream" }
      }
      $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
      $b64 = [Convert]::ToBase64String($bytes)
      $uri = "data:$mime;base64,$b64"
      if ($usedInData) { $data = $data.Replace($rel, $uri) }
      if ($usedInCss)  { $css  = $css.Replace($rel, $uri) }
      $inlinedAssets++
    }
  }
}

function Replace-Block([string]$source, [string]$startMarker, [string]$endMarker, [string]$replacement) {
  $sIdx = $source.IndexOf($startMarker)
  $eIdx = $source.IndexOf($endMarker)
  if ($sIdx -lt 0 -or $eIdx -lt 0 -or $eIdx -le $sIdx) {
    throw "Marker not found: $startMarker ... $endMarker"
  }
  $before = $source.Substring(0, $sIdx)
  $after  = $source.Substring($eIdx + $endMarker.Length)
  return $before + $replacement + $after
}

$bundled = $html
$bundled = Replace-Block $bundled "<!-- BUILD:CSS_START -->"   "<!-- BUILD:CSS_END -->"   ("<style>`n" + $css + "`n</style>")
$bundled = Replace-Block $bundled "<!-- BUILD:DATA_START -->"  "<!-- BUILD:DATA_END -->"  ("<script>`n" + $data + "`n</script>")
$bundled = Replace-Block $bundled "<!-- BUILD:PAGES_START -->" "<!-- BUILD:PAGES_END -->" ("<script>`n" + $pages + "`n</script>")
$bundled = Replace-Block $bundled "<!-- BUILD:JS_START -->"    "<!-- BUILD:JS_END -->"    ("<script>`n" + $js + "`n</script>")

[System.IO.File]::WriteAllText($OutFile, $bundled, $utf8NoBom)
Write-Host "Successfully built: $OutFile ($(([System.IO.FileInfo]$OutFile).Length) bytes, $inlinedAssets assets inlined)"
