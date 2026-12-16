"""Write the public print inventory from the same catalog as the viewer."""
import argparse
import csv
import io
import json
from pathlib import Path

hardware = Path(__file__).resolve().parents[2] / "hardware"
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true", help="Fail on stale inventory")
args = parser.parse_args()
out = io.StringIO()
writer = csv.writer(out, lineterminator="\n")
writer.writerow(["id", "title", "module", "revision", "standard_qty", "replaces", "step", "print_and_fit"])
for item in json.loads((hardware / "catalog.json").read_text()):
    if not (hardware / item["file"]).is_file():
        raise FileNotFoundError(item["file"])
    writer.writerow([item["id"], item["title"], item["module"], item["revision"],
                     int(not item["alternate"]), item.get("replaces", "swap-beacon-plate" if item["alternate"] else ""),
                     "hardware/" + item["file"], item["note"]])
target = hardware / "parts.csv"
if args.check:
    if target.read_text() != out.getvalue():
        raise SystemExit("Run python3 tools/cad/inventory.py to refresh hardware/parts.csv")
else:
    target.write_text(out.getvalue())
