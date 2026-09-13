@echo off
set PATH=C:\Users\e\AppData\Local\Programs\Git\cmd;%PATH%
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0push_to_github.ps1"
