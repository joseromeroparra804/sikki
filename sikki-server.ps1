param(
    [int]$Port = 8080,
    [string]$PrinterName = "POSPrinter POS80"
)

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrWhiteSpace($root)) {
    $root = "c:\Users\e\Documents\sikki"
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
    ".webp" = "image/webp"
}

function Resolve-TargetPrinter {
    param([string]$PreferredName)
    $installed = [System.Drawing.Printing.PrinterSettings]::InstalledPrinters
    if (-not [string]::IsNullOrWhiteSpace($PreferredName)) {
        foreach ($p in $installed) {
            if ($p -eq $PreferredName) { return $p }
        }
    }
    foreach ($p in $installed) {
        if ($p -match "POS|80|58|Thermal|Termica|XP-|Xprinter|Epson") { return $p }
    }
    $fallback = New-Object System.Drawing.Printing.PrinterSettings
    return $fallback.PrinterName
}

function Render-SikkiTicket {
    param(
        [System.Drawing.Graphics]$G,
        [psobject]$Ticket,
        [bool]$MeasureOnly,
        [string]$RootPath
    )

    $G.PageUnit = [System.Drawing.GraphicsUnit]::Millimeter
    $G.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::SingleBitPerPixelGridFit

    $leftX = 1.0
    $rightX = 69.5
    $usableW = $rightX - $leftX
    $y = 1.5

    $fontTitle    = New-Object System.Drawing.Font("Arial", 11, [System.Drawing.FontStyle]::Bold)
    $fontSubtitle = New-Object System.Drawing.Font("Arial", 8.5, [System.Drawing.FontStyle]::Bold)
    $fontMeta     = New-Object System.Drawing.Font("Arial", 8.5, [System.Drawing.FontStyle]::Bold)
    $fontBadgeSub = New-Object System.Drawing.Font("Arial", 8, [System.Drawing.FontStyle]::Bold)
    $fontBadge    = New-Object System.Drawing.Font("Arial", 12.5, [System.Drawing.FontStyle]::Bold)
    $fontColHead  = New-Object System.Drawing.Font("Arial", 8.5, [System.Drawing.FontStyle]::Bold)
    $fontProdName = New-Object System.Drawing.Font("Arial", 11.5, [System.Drawing.FontStyle]::Bold)
    $fontProdQty  = New-Object System.Drawing.Font("Arial", 11.5, [System.Drawing.FontStyle]::Bold)
    $fontProdPrice= New-Object System.Drawing.Font("Arial", 9.5, [System.Drawing.FontStyle]::Bold)
    $fontNote     = New-Object System.Drawing.Font("Arial", 9, [System.Drawing.FontStyle]::Bold)
    $fontTotal    = New-Object System.Drawing.Font("Arial", 9, [System.Drawing.FontStyle]::Bold)
    $fontGrand    = New-Object System.Drawing.Font("Arial", 11, [System.Drawing.FontStyle]::Bold)
    $fontFooter   = New-Object System.Drawing.Font("Arial", 8, [System.Drawing.FontStyle]::Bold)

    $brush = [System.Drawing.Brushes]::Black
    $penSolid = New-Object System.Drawing.Pen([System.Drawing.Color]::Black, 0.4)
    $penThick = New-Object System.Drawing.Pen([System.Drawing.Color]::Black, 0.6)
    $penDash  = New-Object System.Drawing.Pen([System.Drawing.Color]::Black, 0.35)
    $penDash.DashStyle = [System.Drawing.Drawing2D.DashStyle]::Dash

    $sfCenter = New-Object System.Drawing.StringFormat
    $sfCenter.Alignment = [System.Drawing.StringAlignment]::Center

    $sfLeft = New-Object System.Drawing.StringFormat
    $sfLeft.Alignment = [System.Drawing.StringAlignment]::Near

    $sfRight = New-Object System.Drawing.StringFormat
    $sfRight.Alignment = [System.Drawing.StringAlignment]::Far

    try {
        # 1. Optional Logo
        if ($Ticket.showLogo -and -not [string]::IsNullOrWhiteSpace($Ticket.logoPath)) {
            $relLogo = ($Ticket.logoPath -replace "^/", "") -replace "/", "\"
            $logoFile = Join-Path $RootPath $relLogo
            if ([System.IO.File]::Exists($logoFile)) {
                try {
                    $img = [System.Drawing.Image]::FromFile($logoFile)
                    try {
                        $maxW = 18.0
                        $maxH = 16.0
                        $ratio = [Math]::Min($maxW / $img.Width, $maxH / $img.Height)
                        $drawW = [float]($img.Width * $ratio)
                        $drawH = [float]($img.Height * $ratio)
                        $drawX = [float]($leftX + ($usableW - $drawW) / 2.0)
                        if (-not $MeasureOnly) {
                            $G.DrawImage($img, $drawX, [float]$y, $drawW, $drawH)
                        }
                        $y += $drawH + 1.5
                    } finally {
                        $img.Dispose()
                    }
                } catch {}
            }
        }

        # 2. Main Title & Header Lines
        if (-not [string]::IsNullOrWhiteSpace($Ticket.title)) {
            $sz = $G.MeasureString($Ticket.title, $fontTitle, [int]$usableW, $sfCenter)
            if (-not $MeasureOnly) {
                $G.DrawString($Ticket.title, $fontTitle, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $sz.Height + 1)), $sfCenter)
            }
            $y += $sz.Height + 0.8
        }

        if ($Ticket.headerLines) {
            foreach ($hl in $Ticket.headerLines) {
                if ([string]::IsNullOrWhiteSpace($hl)) { continue }
                $sz = $G.MeasureString($hl, $fontSubtitle, [int]$usableW, $sfCenter)
                if (-not $MeasureOnly) {
                    $G.DrawString($hl, $fontSubtitle, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $sz.Height + 1)), $sfCenter)
                }
                $y += $sz.Height + 0.5
            }
        }

        $y += 1.0
        if (-not $MeasureOnly) { $G.DrawLine($penThick, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
        $y += 1.8

        # 3. Highlighted Location / Order Badge Box
        if (-not [string]::IsNullOrWhiteSpace($Ticket.badgeBox)) {
            $boxStartY = $y
            $innerY = $y + 1.2
            if (-not [string]::IsNullOrWhiteSpace($Ticket.badgeSubtitle)) {
                $szSub = $G.MeasureString($Ticket.badgeSubtitle, $fontBadgeSub, [int]($usableW - 4), $sfCenter)
                if (-not $MeasureOnly) {
                    $G.DrawString($Ticket.badgeSubtitle, $fontBadgeSub, $brush, (New-Object System.Drawing.RectangleF(($leftX + 2), $innerY, ($usableW - 4), $szSub.Height + 1)), $sfCenter)
                }
                $innerY += $szSub.Height + 0.4
            }
            $szB = $G.MeasureString($Ticket.badgeBox, $fontBadge, [int]($usableW - 4), $sfCenter)
            if (-not $MeasureOnly) {
                $G.DrawString($Ticket.badgeBox, $fontBadge, $brush, (New-Object System.Drawing.RectangleF(($leftX + 2), $innerY, ($usableW - 4), $szB.Height + 1)), $sfCenter)
            }
            $innerY += $szB.Height + 1.2
            if (-not $MeasureOnly) {
                $G.DrawRectangle($penThick, [float]$leftX, [float]$boxStartY, [float]$usableW, [float]($innerY - $boxStartY))
            }
            $y = $innerY + 2.0
        }

        # 4. Metadata Lines
        if ($Ticket.metaLines) {
            foreach ($ml in $Ticket.metaLines) {
                if ($ml.banner) {
                    $szBan = $G.MeasureString($ml.banner, $fontMeta, [int]$usableW, $sfCenter)
                    if (-not $MeasureOnly) {
                        $G.DrawRectangle($penSolid, [float]$leftX, [float]$y, [float]$usableW, [float]($szBan.Height + 2))
                        $G.DrawString($ml.banner, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, ($y + 1), $usableW, $szBan.Height + 1)), $sfCenter)
                    }
                    $y += $szBan.Height + 3.0
                } elseif (-not [string]::IsNullOrWhiteSpace($ml.left) -or -not [string]::IsNullOrWhiteSpace($ml.right)) {
                    $lText = [string]$ml.left
                    $rText = [string]$ml.right
                    if ([string]::IsNullOrWhiteSpace($rText)) {
                        $sz = $G.MeasureString($lText, $fontMeta, [int]$usableW, $sfLeft)
                        if (-not $MeasureOnly) {
                            $G.DrawString($lText, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $sz.Height + 1)), $sfLeft)
                        }
                        $y += $sz.Height + 0.6
                    } else {
                        $szR = $G.MeasureString($rText, $fontMeta, [int]$usableW, $sfRight)
                        $leftMaxW = [Math]::Max(20, $usableW - $szR.Width - 2)
                        $szL = $G.MeasureString($lText, $fontMeta, [int]$leftMaxW, $sfLeft)
                        $rowH = [Math]::Max($szL.Height, $szR.Height)
                        if (-not $MeasureOnly) {
                            $G.DrawString($lText, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $leftMaxW, $rowH + 1)), $sfLeft)
                            $G.DrawString($rText, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $rowH + 1)), $sfRight)
                        }
                        $y += $rowH + 0.6
                    }
                }
            }
            $y += 1.0
            if (-not $MeasureOnly) { $G.DrawLine($penDash, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
            $y += 1.8
        }

        # 5. Section Title
        if (-not [string]::IsNullOrWhiteSpace($Ticket.sectionHeader)) {
            $szSec = $G.MeasureString($Ticket.sectionHeader, $fontColHead, [int]$usableW, $sfLeft)
            if (-not $MeasureOnly) {
                $G.DrawString($Ticket.sectionHeader, $fontColHead, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $szSec.Height + 1)), $sfLeft)
            }
            $y += $szSec.Height + 1.0
        }

        # 6. Columns Header
        $hasPriceCol = $false
        if ($Ticket.columns -and $Ticket.columns.Count -ge 3) {
            $hasPriceCol = $true
            $qtyW = 11.0
            $priceW = 20.5
            $descW = $usableW - $qtyW - $priceW - 2.0
            $szC = $G.MeasureString("CANT", $fontColHead)
            if (-not $MeasureOnly) {
                $G.DrawString([string]$Ticket.columns[0], $fontColHead, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $qtyW, $szC.Height + 1)), $sfLeft)
                $G.DrawString([string]$Ticket.columns[1], $fontColHead, $brush, (New-Object System.Drawing.RectangleF(($leftX + $qtyW + 1), $y, $descW, $szC.Height + 1)), $sfLeft)
                $G.DrawString([string]$Ticket.columns[2], $fontColHead, $brush, (New-Object System.Drawing.RectangleF(($rightX - $priceW), $y, $priceW, $szC.Height + 1)), $sfRight)
            }
            $y += $szC.Height + 0.8
            if (-not $MeasureOnly) { $G.DrawLine($penSolid, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
            $y += 1.5
        } elseif ($Ticket.columns -and $Ticket.columns.Count -eq 2) {
            $qtyW = 13.0
            $descW = $usableW - $qtyW - 1.5
            $szC = $G.MeasureString("CANT", $fontColHead)
            if (-not $MeasureOnly) {
                $G.DrawString([string]$Ticket.columns[0], $fontColHead, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $qtyW, $szC.Height + 1)), $sfLeft)
                $G.DrawString([string]$Ticket.columns[1], $fontColHead, $brush, (New-Object System.Drawing.RectangleF(($leftX + $qtyW + 1.5), $y, $descW, $szC.Height + 1)), $sfLeft)
            }
            $y += $szC.Height + 0.8
            if (-not $MeasureOnly) { $G.DrawLine($penSolid, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
            $y += 1.5
        }

        # 7. Items (Larger Bold Font for Products!)
        if ($Ticket.items) {
            foreach ($it in $Ticket.items) {
                $qtyStr = [string]$it.qty
                $nameStr = ([string]$it.name).ToUpper()
                $priceStr = [string]$it.price

                if ($hasPriceCol -or -not [string]::IsNullOrWhiteSpace($priceStr)) {
                    $qtyW = 11.0
                    $priceW = 20.5
                    $descW = $usableW - $qtyW - $priceW - 2.0
                    $szQ = $G.MeasureString($qtyStr, $fontProdQty, [int]$qtyW, $sfLeft)
                    $szN = $G.MeasureString($nameStr, $fontProdName, [int]$descW, $sfLeft)
                    $szP = $G.MeasureString($priceStr, $fontProdPrice, [int]$priceW, $sfRight)
                    $rowH = [Math]::Max($szQ.Height, [Math]::Max($szN.Height, $szP.Height))

                    if (-not $MeasureOnly) {
                        $G.DrawString($qtyStr, $fontProdQty, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $qtyW, $rowH + 1)), $sfLeft)
                        $G.DrawString($nameStr, $fontProdName, $brush, (New-Object System.Drawing.RectangleF(($leftX + $qtyW + 1), $y, $descW, $rowH + 1)), $sfLeft)
                        $G.DrawString($priceStr, $fontProdPrice, $brush, (New-Object System.Drawing.RectangleF(($rightX - $priceW), $y, $priceW, $rowH + 1)), $sfRight)
                    }
                    $y += $rowH + 1.1
                } else {
                    $qtyW = 13.0
                    $descW = $usableW - $qtyW - 1.5
                    $szQ = $G.MeasureString($qtyStr, $fontProdQty, [int]$qtyW, $sfLeft)
                    $szN = $G.MeasureString($nameStr, $fontProdName, [int]$descW, $sfLeft)
                    $rowH = [Math]::Max($szQ.Height, $szN.Height)

                    if (-not $MeasureOnly) {
                        $G.DrawString($qtyStr, $fontProdQty, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $qtyW, $rowH + 1)), $sfLeft)
                        $G.DrawString($nameStr, $fontProdName, $brush, (New-Object System.Drawing.RectangleF(($leftX + $qtyW + 1.5), $y, $descW, $rowH + 1)), $sfLeft)
                    }
                    $y += $rowH + 1.1
                }

                if (-not [string]::IsNullOrWhiteSpace($it.notes)) {
                    $noteStr = ">>> NOTA: " + [string]$it.notes
                    $noteX = $leftX + 5.0
                    $noteW = $usableW - 5.0
                    $szNote = $G.MeasureString($noteStr, $fontNote, [int]$noteW, $sfLeft)
                    if (-not $MeasureOnly) {
                        $G.DrawString($noteStr, $fontNote, $brush, (New-Object System.Drawing.RectangleF($noteX, $y, $noteW, $szNote.Height + 1)), $sfLeft)
                    }
                    $y += $szNote.Height + 0.8
                }
            }
            $y += 0.8
            if (-not $MeasureOnly) { $G.DrawLine($penDash, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
            $y += 1.8
        }

        # 8. Totals
        if ($Ticket.totals) {
            foreach ($tot in $Ticket.totals) {
                $isGrand = [bool]$tot.highlight
                $f = if ($isGrand) { $fontGrand } else { $fontTotal }
                if ($isGrand) {
                    $y += 0.6
                    if (-not $MeasureOnly) { $G.DrawLine($penThick, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
                    $y += 1.2
                }
                $lText = [string]$tot.label
                $rText = [string]$tot.value
                $szR = $G.MeasureString($rText, $f, [int]$usableW, $sfRight)
                $leftMaxW = [Math]::Max(20, $usableW - $szR.Width - 2)
                $szL = $G.MeasureString($lText, $f, [int]$leftMaxW, $sfLeft)
                $rowH = [Math]::Max($szL.Height, $szR.Height)
                if (-not $MeasureOnly) {
                    $G.DrawString($lText, $f, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $leftMaxW, $rowH + 1)), $sfLeft)
                    $G.DrawString($rText, $f, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $rowH + 1)), $sfRight)
                }
                $y += $rowH + 0.8
            }
            $y += 1.0
        }

        # 9. Extra Lines / Payment Info
        if ($Ticket.extraLines) {
            if (-not $MeasureOnly) { $G.DrawLine($penDash, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
            $y += 1.8
            foreach ($el in $Ticket.extraLines) {
                if ($el.center) {
                    $sz = $G.MeasureString([string]$el.center, $fontMeta, [int]$usableW, $sfCenter)
                    if (-not $MeasureOnly) {
                        $G.DrawString([string]$el.center, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $sz.Height + 1)), $sfCenter)
                    }
                    $y += $sz.Height + 0.6
                } else {
                    $lText = [string]$el.left
                    $rText = [string]$el.right
                    if ([string]::IsNullOrWhiteSpace($rText)) {
                        $sz = $G.MeasureString($lText, $fontMeta, [int]$usableW, $sfLeft)
                        if (-not $MeasureOnly) {
                            $G.DrawString($lText, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $sz.Height + 1)), $sfLeft)
                        }
                        $y += $sz.Height + 0.6
                    } else {
                        $szR = $G.MeasureString($rText, $fontMeta, [int]$usableW, $sfRight)
                        $leftMaxW = [Math]::Max(20, $usableW - $szR.Width - 2)
                        $szL = $G.MeasureString($lText, $fontMeta, [int]$leftMaxW, $sfLeft)
                        $rowH = [Math]::Max($szL.Height, $szR.Height)
                        if (-not $MeasureOnly) {
                            $G.DrawString($lText, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $leftMaxW, $rowH + 1)), $sfLeft)
                            $G.DrawString($rText, $fontMeta, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $rowH + 1)), $sfRight)
                        }
                        $y += $rowH + 0.6
                    }
                }
            }
            $y += 1.0
        }

        # 10. Footer Lines
        if ($Ticket.footerLines) {
            if (-not $MeasureOnly) { $G.DrawLine($penDash, [float]$leftX, [float]$y, [float]$rightX, [float]$y) }
            $y += 1.8
            foreach ($fl in $Ticket.footerLines) {
                if ([string]::IsNullOrWhiteSpace($fl)) { continue }
                $sz = $G.MeasureString([string]$fl, $fontFooter, [int]$usableW, $sfCenter)
                if (-not $MeasureOnly) {
                    $G.DrawString([string]$fl, $fontFooter, $brush, (New-Object System.Drawing.RectangleF($leftX, $y, $usableW, $sz.Height + 1)), $sfCenter)
                }
                $y += $sz.Height + 0.6
            }
        }

        $y += 3.0
        return $y
    } finally {
        $fontTitle.Dispose(); $fontSubtitle.Dispose(); $fontMeta.Dispose()
        $fontBadgeSub.Dispose(); $fontBadge.Dispose(); $fontColHead.Dispose()
        $fontProdName.Dispose(); $fontProdQty.Dispose(); $fontProdPrice.Dispose()
        $fontNote.Dispose(); $fontTotal.Dispose(); $fontGrand.Dispose(); $fontFooter.Dispose()
        $penSolid.Dispose(); $penThick.Dispose(); $penDash.Dispose()
        $sfCenter.Dispose(); $sfLeft.Dispose(); $sfRight.Dispose()
    }
}

function Invoke-SilentPrintTickets {
    param(
        [psobject]$Payload,
        [string]$DefaultPrinterName,
        [string]$RootPath,
        [bool]$DryRun = $false
    )

    $preferred = if ($Payload.printerName) { [string]$Payload.printerName } else { $DefaultPrinterName }
    $targetPrinter = Resolve-TargetPrinter -PreferredName $preferred
    $tickets = @($Payload.tickets)
    if ($tickets.Count -eq 0) {
        return @{ ok = $false; error = "No tickets provided" }
    }

    $results = @()
    foreach ($ticket in $tickets) {
        $bmp = New-Object System.Drawing.Bitmap(1, 1)
        $gMeasure = [System.Drawing.Graphics]::FromImage($bmp)
        try {
            $heightMm = Render-SikkiTicket -G $gMeasure -Ticket $ticket -MeasureOnly $true -RootPath $RootPath
        } finally {
            $gMeasure.Dispose()
            $bmp.Dispose()
        }

        $paperHeightHundredths = [int][Math]::Max(150, [Math]::Ceiling(($heightMm + 3.0) / 25.4 * 100.0))

        if ($DryRun) {
            $results += @{ title = $ticket.title; heightMm = [Math]::Round($heightMm, 2); paperHeightHundredths = $paperHeightHundredths }
            continue
        }

        $pd = New-Object System.Drawing.Printing.PrintDocument
        $pd.PrinterSettings.PrinterName = $targetPrinter
        if (-not $pd.PrinterSettings.IsValid) {
            $pd.Dispose()
            return @{ ok = $false; error = "Printer '$targetPrinter' is not valid or not installed" }
        }

        $pd.DocumentName = if ($ticket.title) { "Sikki - $($ticket.title)" } else { "Sikki Ticket" }
        $pd.PrintController = New-Object System.Drawing.Printing.StandardPrintController
        $pd.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins(0, 0, 0, 0)
        $pd.DefaultPageSettings.PaperSize = New-Object System.Drawing.Printing.PaperSize("SikkiTicket", 283, $paperHeightHundredths)

        $currentTicket = $ticket
        $currentRoot = $RootPath
        $handler = [System.Drawing.Printing.PrintPageEventHandler]{
            param($sender, $e)
            $null = Render-SikkiTicket -G $e.Graphics -Ticket $currentTicket -MeasureOnly $false -RootPath $currentRoot
            $e.HasMorePages = $false
        }
        $pd.add_PrintPage($handler)
        try {
            $pd.Print()
            $results += @{ title = $ticket.title; printed = $true; heightMm = [Math]::Round($heightMm, 2) }
        } finally {
            $pd.remove_PrintPage($handler)
            $pd.Dispose()
        }
    }

    return @{ ok = $true; printer = $targetPrinter; count = $tickets.Count; dryRun = $DryRun; results = $results }
}

function Send-HttpResponse {
    param(
        [System.IO.Stream]$Stream,
        [int]$StatusCode,
        [string]$StatusText,
        [string]$ContentType,
        [byte[]]$BodyBytes
    )
    $len = if ($BodyBytes) { $BodyBytes.Length } else { 0 }
    $headers = "HTTP/1.1 $StatusCode $StatusText`r`n" +
               "Content-Type: $ContentType`r`n" +
               "Content-Length: $len`r`n" +
               "Access-Control-Allow-Origin: *`r`n" +
               "Access-Control-Allow-Methods: GET, POST, OPTIONS`r`n" +
               "Access-Control-Allow-Headers: Content-Type`r`n" +
               "Access-Control-Allow-Private-Network: true`r`n" +
               "Cache-Control: no-store`r`n" +
               "Connection: close`r`n`r`n"
    $headBytes = [System.Text.Encoding]::ASCII.GetBytes($headers)
    $Stream.Write($headBytes, 0, $headBytes.Length)
    if ($BodyBytes -and $len -gt 0) {
        $Stream.Write($BodyBytes, 0, $len)
    }
    $Stream.Flush()
}

function Send-JsonResponse {
    param([System.IO.Stream]$Stream, [int]$StatusCode, [string]$StatusText, $Data)
    $json = $Data | ConvertTo-Json -Depth 10 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    Send-HttpResponse -Stream $Stream -StatusCode $StatusCode -StatusText $StatusText -ContentType "application/json; charset=utf-8" -BodyBytes $bytes
}

function Read-HttpRequest {
    param([System.IO.Stream]$Stream)
    $Stream.ReadTimeout = 3000
    $ms = New-Object System.IO.MemoryStream
    $buf = New-Object byte[] 8192
    $headerEndIndex = -1

    while ($true) {
        $read = $Stream.Read($buf, 0, $buf.Length)
        if ($read -le 0) { break }
        $ms.Write($buf, 0, $read)
        $arr = $ms.ToArray()
        for ($i = 0; $i -le ($arr.Length - 4); $i++) {
            if ($arr[$i] -eq 13 -and $arr[$i+1] -eq 10 -and $arr[$i+2] -eq 13 -and $arr[$i+3] -eq 10) {
                $headerEndIndex = $i
                break
            }
        }
        if ($headerEndIndex -ge 0) { break }
        if ($ms.Length -gt 65536) { break }
    }

    if ($headerEndIndex -lt 0) { return $null }

    $allBytes = $ms.ToArray()
    $headerText = [System.Text.Encoding]::ASCII.GetString($allBytes, 0, $headerEndIndex)
    $headerLines = $headerText -split "`r`n"
    if ($headerLines.Count -eq 0) { return $null }

    $reqParts = $headerLines[0].Split(" ")
    if ($reqParts.Count -lt 2) { return $null }

    $method = $reqParts[0].ToUpper()
    $rawUrl = $reqParts[1]

    $contentLength = 0
    foreach ($line in $headerLines[1..($headerLines.Count - 1)]) {
        if ($line -match "^Content-Length:\s*(\d+)") {
            $contentLength = [int]$matches[1]
        }
    }

    $bodyStart = $headerEndIndex + 4
    $bodyStream = New-Object System.IO.MemoryStream
    if ($allBytes.Length -gt $bodyStart) {
        $bodyStream.Write($allBytes, $bodyStart, $allBytes.Length - $bodyStart)
    }

    while ($bodyStream.Length -lt $contentLength) {
        $remaining = $contentLength - [int]$bodyStream.Length
        $toRead = [Math]::Min($buf.Length, $remaining)
        $read = $Stream.Read($buf, 0, $toRead)
        if ($read -le 0) { break }
        $bodyStream.Write($buf, 0, $read)
    }

    $bodyText = ""
    if ($contentLength -gt 0 -and $bodyStream.Length -gt 0) {
        $bodyBytes = $bodyStream.ToArray()
        $take = [Math]::Min($contentLength, $bodyBytes.Length)
        $bodyText = [System.Text.Encoding]::UTF8.GetString($bodyBytes, 0, $take)
    }

    return @{
        Method = $method
        RawUrl = $rawUrl
        Body   = $bodyText
    }
}

$endpoint = [System.Net.IPAddress]::Any
$listener = New-Object System.Net.Sockets.TcpListener($endpoint, $Port)
$listener.Start()

$resolvedPrinter = Resolve-TargetPrinter -PreferredName $PrinterName
Write-Output "SERVER_READY: http://192.168.1.8:$Port | PRINTER: $resolvedPrinter"

try {
    while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
            $stream = $client.GetStream()
            $req = Read-HttpRequest -Stream $stream
            if (-not $req) { continue }

            $urlParts = $req.RawUrl.Split("?")
            $path = $urlParts[0]
            $query = if ($urlParts.Count -gt 1) { $urlParts[1] } else { "" }

            if ($req.Method -eq "OPTIONS") {
                Send-HttpResponse -Stream $stream -StatusCode 204 -StatusText "No Content" -ContentType "text/plain" -BodyBytes $null
                continue
            }

            if ($path -eq "/api/printer-status" -and $req.Method -eq "GET") {
                $printersList = @([System.Drawing.Printing.PrinterSettings]::InstalledPrinters)
                $active = Resolve-TargetPrinter -PreferredName $PrinterName
                Send-JsonResponse -Stream $stream -StatusCode 200 -StatusText "OK" -Data @{
                    ok = $true
                    activePrinter = $active
                    installedPrinters = $printersList
                }
                continue
            }

            if ($path -eq "/api/print" -and $req.Method -eq "POST") {
                try {
                    $payload = $req.Body | ConvertFrom-Json
                    $isDryRun = ($query -match "dryRun=true")
                    $printRes = Invoke-SilentPrintTickets -Payload $payload -DefaultPrinterName $PrinterName -RootPath $root -DryRun:$isDryRun
                    $code = if ($printRes.ok) { 200 } else { 500 }
                    $txt  = if ($printRes.ok) { "OK" } else { "Internal Server Error" }
                    Send-JsonResponse -Stream $stream -StatusCode $code -StatusText $txt -Data $printRes
                } catch {
                    Send-JsonResponse -Stream $stream -StatusCode 500 -StatusText "Internal Server Error" -Data @{
                        ok = $false
                        error = $_.Exception.Message
                    }
                }
                continue
            }

            if ($path -eq "/" -or [string]::IsNullOrEmpty($path)) {
                $path = "/index.html"
            }

            $relPath = [System.Uri]::UnescapeDataString($path).TrimStart("/").Replace("/", "\")
            $fullPath = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($root, $relPath))
            $rootFull = [System.IO.Path]::GetFullPath($root)

            if ($fullPath.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -and [System.IO.File]::Exists($fullPath)) {
                $ext = [System.IO.Path]::GetExtension($fullPath).ToLower()
                $ct = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
                $content = [System.IO.File]::ReadAllBytes($fullPath)
                Send-HttpResponse -Stream $stream -StatusCode 200 -StatusText "OK" -ContentType $ct -BodyBytes $content
            } else {
                $nf = [System.Text.Encoding]::UTF8.GetBytes("Not Found")
                Send-HttpResponse -Stream $stream -StatusCode 404 -StatusText "Not Found" -ContentType "text/plain; charset=utf-8" -BodyBytes $nf
            }
        } catch {
            # Ignore client socket errors
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
}
