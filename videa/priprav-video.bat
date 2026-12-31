@echo off
rem Pretahni video mysi na tento soubor. Popis je v NAVOD.md
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0priprav-video.ps1" "%~1"
pause
