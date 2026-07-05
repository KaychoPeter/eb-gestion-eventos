# Servidor estático mínimo para probar la app en local (no requiere Node ni Python).
# Uso: powershell -ExecutionPolicy Bypass -File servidor.ps1
$puerto = 8123
$raiz = Join-Path $PSScriptRoot 'app'

$tipos = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'application/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.webmanifest' = 'application/manifest+json; charset=utf-8'
  '.png'  = 'image/png'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$puerto/")
$listener.Start()
Write-Host "Sirviendo $raiz en http://localhost:$puerto/"

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $ruta = [System.Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
  if ($ruta -eq '/') { $ruta = '/index.html' }
  $archivo = Join-Path $raiz ($ruta -replace '/', '\')
  try {
    if ((Test-Path $archivo -PathType Leaf) -and ([System.IO.Path]::GetFullPath($archivo)).StartsWith($raiz)) {
      $bytes = [System.IO.File]::ReadAllBytes($archivo)
      $ext = [System.IO.Path]::GetExtension($archivo).ToLower()
      if ($tipos.ContainsKey($ext)) { $ctx.Response.ContentType = $tipos[$ext] }
      $ctx.Response.Headers.Add('Cache-Control', 'no-cache')
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
    }
  } catch {
    $ctx.Response.StatusCode = 500
  }
  $ctx.Response.Close()
}
