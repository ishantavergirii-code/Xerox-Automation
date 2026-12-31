
import time
import shutil
import subprocess
import logging
from pathlib import Path

BASE = Path(r"C:\Users\Ishan\Desktop\PrintBridge")

INCOMING = BASE / "incoming"
PRINTED = BASE / "printed"
FAILED = BASE / "failed"
LOGS = BASE / "logs"

# Change this to your actual installed SumatraPDF.exe path
SUMATRA = Path(
    r"C:\Users\Ishan\Desktop\PrintBridge\SumatraPDF.exe"
)

for folder in [INCOMING, PRINTED, FAILED, LOGS]:
    folder.mkdir(exist_ok=True)

logging.basicConfig(
    filename=LOGS / "print.log",
    level=logging.INFO,
    format="%(asctime)s - %(message)s"
)

print("PrintBridge agent started...")

def wait_until_ready(file):
    previous_size = -1
    stable_count = 0

    for _ in range(30):
        try:
            size = file.stat().st_size

            if size == previous_size and size > 0:
                stable_count += 1
            else:
                stable_count = 0

            if stable_count >= 1:
                return True

            previous_size = size

        except OSError:
            pass

        time.sleep(1)

    return False


while True:
    for pdf in INCOMING.glob("*.pdf"):

        if not wait_until_ready(pdf):
            logging.error(f"File not ready: {pdf.name}")
            continue

        try:
            print(f"Printing: {pdf.name}")

            result = subprocess.run(
                [
                    str(SUMATRA),
                    "-silent",
                    "-print-to-default",
                    "-exit-on-print",
                    str(pdf)
                ],
                timeout=180
            )

            if result.returncode == 0:
                shutil.move(str(pdf), str(PRINTED / pdf.name))
                logging.info(f"Print submitted: {pdf.name}")
                print(f"Completed: {pdf.name}")

            else:
                shutil.move(str(pdf), str(FAILED / pdf.name))
                logging.error(f"Print failed: {pdf.name}")
                print(f"Failed: {pdf.name}")

        except Exception as e:
            logging.exception(f"Error printing {pdf.name}: {e}")
            print(f"Error: {e}")

    time.sleep(3)
