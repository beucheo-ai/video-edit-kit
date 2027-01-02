@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "P="
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "(Get-ChildItem .작업 -Recurse -Filter plan.json -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1).DirectoryName"`) do set "P=%%i"
if not defined P (
  echo 작업 폴더가 아직 없어요. Claude에게 먼저 영상에 자막을 달아 달라고 말하세요.
  pause
  exit /b 1
)
echo 편집할 작업: %P%
cd /d "%P%"
node "%~dp0.kit\vk\vk.mjs" studio
pause
