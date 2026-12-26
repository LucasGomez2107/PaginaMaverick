@echo off
rem ==========================================================================
rem  MavSudamerica - actualizar y prender la pagina (Windows)
rem  Doble clic en este archivo:
rem    1. baja la ultima version desde GitHub
rem    2. la instala en %USERPROFILE%\MavSudamerica\app
rem    3. la prende y abre http://localhost:3000
rem  Las cuentas, el foro y el prode se guardan aparte (MavSudamerica\datos),
rem  asi que no se pierden cuando actualizas.
rem ==========================================================================
setlocal
title MavSudamerica
cd /d "%USERPROFILE%"

set "ZIPURL=https://github.com/LucasGomez2107/PaginaMaverick/archive/refs/heads/claude/keen-ramanujan-3134sl.zip"
set "BASE=%USERPROFILE%\MavSudamerica"
set "APP=%BASE%\app"
set "DATA=%BASE%\datos"
set "WORK=%BASE%\descarga"
set "ZIP=%WORK%\pagina.zip"
set "EXTRACT=%WORK%\extraido"

echo.
echo  ==============================================
echo     MavSudamerica - actualizando la pagina
echo  ==============================================
echo.

rem ---- 1. Node.js instalado? ----
where node >nul 2>&1
if errorlevel 1 goto :nonode

rem ---- 2. Ya esta prendida? ----
netstat -ano | findstr /R /C:":3000 .*LISTENING" >nul 2>&1
if not errorlevel 1 goto :running

if not exist "%BASE%" mkdir "%BASE%"
if not exist "%DATA%" mkdir "%DATA%"
if exist "%WORK%" rmdir /s /q "%WORK%"
mkdir "%WORK%"

rem ---- 3. Bajar la ultima version ----
echo  [1/4] Bajando la ultima version desde GitHub...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri '%ZIPURL%' -OutFile '%ZIP%'; Expand-Archive -Force -LiteralPath '%ZIP%' -DestinationPath '%EXTRACT%'"
if errorlevel 1 goto :downloadfail

set "SRC="
for /d %%D in ("%EXTRACT%\*") do set "SRC=%%D"
if not defined SRC goto :downloadfail
if not exist "%SRC%\package.json" goto :downloadfail

rem ---- 4. Copiar a la carpeta de la pagina ----
echo  [2/4] Copiando archivos...
robocopy "%SRC%" "%APP%" /MIR /XD node_modules data /NFL /NDL /NJH /NJS /NP /R:1 /W:1 >nul
if errorlevel 8 goto :copyfail
rmdir /s /q "%WORK%" >nul 2>&1
goto :install

:downloadfail
echo.
echo  No se pudo bajar la version nueva (sin internet o GitHub no responde).
if not exist "%APP%\package.json" goto :nofallback
echo  Sigo con la version que ya tenias instalada.
echo.
goto :install

:nofallback
echo  Y todavia no hay ninguna version instalada. Revisa tu conexion e intenta de nuevo.
goto :fail

:copyfail
echo.
echo  No se pudieron copiar los archivos a "%APP%".
echo  Cerra cualquier ventana o programa que tenga abierta esa carpeta e intenta de nuevo.
goto :fail

rem ---- 5. Instalar dependencias ----
:install
cd /d "%APP%"
echo  [3/4] Instalando (la primera vez tarda un poco)...
call npm install --no-audit --no-fund
if errorlevel 1 goto :npmfail

rem ---- 6. Prender y abrir el navegador ----
echo.
echo  [4/4] Prendiendo la pagina...
echo.
echo  ==============================================
echo    La pagina se abre sola en:  http://localhost:3000
echo    NO CIERRES ESTA VENTANA mientras la uses.
echo    Para apagarla: cerra esta ventana.
echo  ==============================================
echo.
start "" cmd /c "timeout /t 5 /nobreak >nul & start http://localhost:3000"
set "DB_PATH=%DATA%\mavs.db"
call npm start
echo.
echo  La pagina se apago.
pause
exit /b 0

:running
echo  La pagina ya esta prendida en otra ventana negra.
echo  Si queres actualizarla: cerra esa otra ventana y volve a abrir este archivo.
echo  Mientras tanto te abro la que esta funcionando.
start "" http://localhost:3000
echo.
pause
exit /b 0

:nonode
echo  Falta instalar Node.js.
echo  Te abro la pagina de descarga: baja la version "LTS", instalala
echo  y despues volve a abrir este archivo.
start "" https://nodejs.org
goto :fail

:npmfail
echo.
echo  Fallo la instalacion (npm install). Sacale una captura a esta ventana y mandasela a Claude.
goto :fail

:fail
echo.
pause
exit /b 1
