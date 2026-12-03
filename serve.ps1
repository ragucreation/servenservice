param(
  [int]$Port = 8080
)

$Root = $PSScriptRoot
$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()
Write-Host "Mossline server running at http://localhost:$Port/" -ForegroundColor Green

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".webp" = "image/webp"
  ".jpg"  = "image/jpeg"
  ".mp4"  = "video/mp4"
  ".svg"  = "image/svg+xml"
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response
    try {
      $Rel = $Req.Url.AbsolutePath.TrimStart("/")
      if ([string]::IsNullOrWhiteSpace($Rel)) { $Rel = "index.html" }
      $FullPath = Join-Path $Root $Rel
      if (Test-Path $FullPath -PathType Leaf) {
        $Ext = [System.IO.Path]::GetExtension($FullPath).ToLower()
        $Res.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
        $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
        $Res.ContentLength64 = $Bytes.Length
        $Res.StatusCode = 200
        if ($Req.HttpMethod -ne "HEAD") {
          $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
        }
      } else {
        $Res.StatusCode = 404
      }
    } catch {
      # Ignore per-request transport errors
    } finally {
      $Res.Close()
    }
  }
} finally {
  $Listener.Stop()
}
