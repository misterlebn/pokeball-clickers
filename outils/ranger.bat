@echo off
setlocal
title Pokeball Clickers : ranger et copier les sprites
set "JEU=%~dp0.."
set "PARENT=%~dp0..\.."
set "POUB=%PARENT%\a suppr"

echo 1. Anciens fichiers ranges dans "a suppr" (rien n'est supprime)
if not exist "%POUB%" mkdir "%POUB%"
call :range "Pokeball_clickers_V00.04.01.zip"
call :range "Pokeball_clickers_V00.04.01"
call :range "Pokeball clickers"

echo.
echo 2. Copie de tes sprites dans "a_integrer"
set "ITEMS="
for /d %%D in ("%USERPROFILE%\Downloads\everything-is-m*") do for /d %%E in ("%%D\Jeu_everything-is-M*") do if exist "%%E\sprites\Graphics\Items\" set "ITEMS=%%E\sprites\Graphics\Items"
if not defined ITEMS (
  echo    Dossier Items introuvable, rien n'est copie.
  goto fin
)
if exist "%ITEMS%\ball\" xcopy "%ITEMS%\ball\*.png" "%JEU%\a_integrer\ball\" /I /Y /Q
if exist "%ITEMS%\noigrume\" xcopy "%ITEMS%\noigrume\*.png" "%JEU%\a_integrer\noigrume\" /I /Y /Q
if exist "%ITEMS%\*BERRY*.png" xcopy "%ITEMS%\*BERRY*.png" "%JEU%\a_integrer\baies\" /I /Y /Q

:fin
echo.
echo Termine. Dans GitHub Desktop : message, Commit to main, Push origin.
pause
exit /b

:range
if exist "%PARENT%\%~1" (
  move "%PARENT%\%~1" "%POUB%\" >nul && echo    range : %~1 || echo    impossible : %~1, ferme les fenetres qui l'utilisent
) else echo    absent : %~1
exit /b
