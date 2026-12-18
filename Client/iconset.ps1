# Encode the launcher PNG as Windows menu, taskbar, and high-DPI icon resources.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName PresentationCore
$uri=[System.Uri]::new((Get-Item -LiteralPath (Join-Path $PSScriptRoot 'vesper-seal.png')).FullName)
foreach($pixels in @(16,24,32,48,64,128,256)){
 $bitmap=[System.Windows.Media.Imaging.BitmapImage]::new()
 $bitmap.BeginInit()
 $bitmap.UriSource=$uri
 $bitmap.DecodePixelWidth=$pixels
 $bitmap.CacheOption=[System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad
 $bitmap.EndInit()
 if ($bitmap.PixelHeight -ne $pixels) {throw "Expected square app icon"}
 $png=[System.Windows.Media.Imaging.PngBitmapEncoder]::new()
 $png.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bitmap))
 $file=Join-Path $PSScriptRoot "tools/vesper-$pixels.png"
 $stream=[System.IO.File]::Create($file)
 try {$png.Save($stream)} finally {$stream.Dispose()}
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'tools/vesper-256.png') -Destination (Join-Path $PSScriptRoot 'app/icon.png')
