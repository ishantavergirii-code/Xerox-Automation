
@echo off
cd /d "C:\Users\Ishan\Desktop\PrintBridge\"

:loop

echo Checking server for new PDFs...

sftp -i "id_ed25519" -b sftp_commands.txt userx@100.123.169.71

echo Waiting 5 seconds...
timeout /t 5 /nobreak >nul

goto loop
