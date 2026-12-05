@echo off
title Sikki Gastro Bar - Servidor Web e Impresion Directa
echo Iniciando Sikki Gastro Bar en http://localhost:8080 ...
echo Impresora termica configurada: POSPrinter POS80
echo.
start "" "http://localhost:8080"
powershell -ExecutionPolicy Bypass -File "%~dp0sikki-server.ps1"
pause
