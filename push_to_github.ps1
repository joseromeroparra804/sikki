# Script de sincronización y subida a GitHub - Sikki
$gitDir = "C:\Users\e\AppData\Local\Programs\Git\cmd"
if (Test-Path "$gitDir\git.exe") {
    $env:Path = "$gitDir;" + $env:Path
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "   SUBIR PROYECTO SIKKI A GITHUB" -ForegroundColor Yellow
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Repositorio: https://github.com/joseromeroparra804/sikki.git" -ForegroundColor Gray
Write-Host "Rama: main" -ForegroundColor Gray
Write-Host ""

git add .
git commit -m "Actualización del sistema Sikki" 2>$null
git branch -M main
git remote remove origin 2>$null
git remote add origin https://github.com/joseromeroparra804/sikki.git

Write-Host "Subiendo cambios a GitHub..." -ForegroundColor Green
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ ¡Proyecto subido con éxito a GitHub!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "⚠️ Si te pide credenciales:" -ForegroundColor Yellow
    Write-Host "1. Usuario: joseromeroparra804" -ForegroundColor White
    Write-Host "2. Password / Token: Usa tu Personal Access Token de GitHub." -ForegroundColor White
    Write-Host "   Créalo en https://github.com/settings/tokens (permiso: repo)" -ForegroundColor Gray
}

Write-Host ""
Read-Host -Prompt "Presiona Enter para cerrar esta ventana"
