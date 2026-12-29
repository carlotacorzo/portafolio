@echo off
title Servidor de pruebas del portafolio
cd /d "%~dp0"

echo.
echo   Levantando el servidor de pruebas...
echo.

start "Servidor de pruebas - CIERRA ESTA VENTANA PARA APAGARLO" /min ^
  "C:\Program Files\Git\usr\bin\perl.exe" "%~dp0herramientas\servidor.pl" "%~dp0." 8777

timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8777/prueba-grilla.html

echo   Listo. Se abrio en tu navegador.
echo.
echo   Direccion:  http://127.0.0.1:8777/prueba-grilla.html
echo.
echo   Para apagarlo, cierra la ventana que dice
echo   "Servidor de pruebas".
echo.
pause
