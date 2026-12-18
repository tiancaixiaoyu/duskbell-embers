# Export the individual frames of the portrait sheets without resizing them.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$folder=Join-Path $PSScriptRoot 'portraits'
$directory=Join-Path $folder 'units'
[void][IO.Directory]::CreateDirectory($directory)
foreach($sheet in (Get-Content -LiteralPath (Join-Path $folder 'frames.json') -Raw -Encoding UTF8|ConvertFrom-Json)){
    $image=[Drawing.Bitmap]::new((Join-Path $folder ($sheet.page+'.png')))
    try{
        $columns=[int]($sheet.frames.Count/2)
        if($image.Width%$columns -ne 0 -or $image.Height%2 -ne 0){throw $sheet.page}
        $w=[int]($image.Width/$columns)
        $h=[int]($image.Height/2)
        for($i=0;$i -lt $sheet.frames.Count;$i++){
            $r=[Drawing.Rectangle]::new([int](($i%$columns)*$w+2),[int]([math]::Floor($i/$columns)*$h+2),($w-4),($h-4))
            $tile=$image.Clone($r,$image.PixelFormat)
            try{ $tile.Save((Join-Path $directory $sheet.frames[$i]),[Drawing.Imaging.ImageFormat]::Png) }
            finally{ $tile.Dispose() }
        }
    }finally{$image.Dispose()}
}
