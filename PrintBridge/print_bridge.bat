@echo off
setlocal
set "INCOMING=C:\Users\Ishan\Desktop\PrintBridge\incoming"
set "PRINTED=C:\Users\Ishan\Desktop\PrintBridge\printed"
set "SUMATRA=C:\Users\Ishan\Desktop\PrintBridge\SumatraPDF.exe"
set "KEY=C:\Users\Ishan\Desktop\PrintBridge\id_ed25519"
set "SERVER=userx@100.123.169.71"

if not exist "%INCOMING%" mkdir "%INCOMING%"
if not exist "%PRINTED%" mkdir "%PRINTED%"

:loop
sftp -i "%KEY%" -b - "%SERVER%" >nul 2>&1 <<EOF
cd /srv/printqueue/pending
lcd %INCOMING%
mget *.pdf
bye
EOF

for %%F in ("%INCOMING%\*.pdf") do (
  "%SUMATRA%" -silent -print-to-default "%%F"
  if not errorlevel 1 (
    move /Y "%%F" "%PRINTED%\" >nul
  )
)

timeout /t 15 /nobreak >nul
goto loop