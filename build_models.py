"""Build the interactive gallery using Kosika's own renderers."""
import argparse
import ast
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

FIGURES = [
    ("orbits", "plot", "orbits of the planets in 3d"),
    ("black-hole", "plot", "black hole of 10 solar masses"),
    ("gyroid", "plot", "gyroid"),
    ("trefoil", "plot", "trefoil knot"),
    ("caffeine", "draw", "caffeine"),
    ("lensing", "plot", "light bending round a black hole"),
    ("galaxy", "plot", "spiral galaxy"),
    ("torus-weave", "torus_weave", ""),
]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kosika_checkout", type=Path)
    parser.add_argument("--only", choices=[slug for slug, _, _ in FIGURES])
    args = parser.parse_args()
    checkout = args.kosika_checkout.resolve()
    target = Path(__file__).resolve().parent / "models"
    target.mkdir(exist_ok=True)
    env = {**os.environ, "PYTHONIOENCODING": "utf-8"}
    with tempfile.TemporaryDirectory() as folder:
        request = Path(folder) / "ask.json"
        for slug, workflow, prompt in FIGURES:
            if args.only and args.only != slug:
                continue
            module = "designs_plot" if workflow == "plot" else "designs_science"
            source = f"kosika/std/{module}.kos"
            arguments = {"ask": {"text": prompt}}
            if workflow == "torus_weave":
                source = str(target.parent / "torus-weave.kos")
                arguments = {}
            request.write_text(json.dumps(arguments), encoding="utf-8")
            run = subprocess.run(
                [sys.executable, "-m", "kosika.cli", "run", source,
                 "--workflow", workflow, "--input", str(request), "--trace", str(request.with_suffix(".jsonl"))],
                cwd=checkout, env=env, encoding="utf-8", capture_output=True, timeout=180,
            )
            if run.returncode:
                raise RuntimeError(f"{slug}: {run.stderr or run.stdout}")
            result = ast.literal_eval(run.stdout.partition("\nTrace:")[0])
            if result["problems"] or not result["page"] or not result["live"]:
                raise RuntimeError(f"{slug}: {result['problems'] or 'missing live figure'}")
            (target / f"{slug}.html").write_text(result["page"], encoding="utf-8")
            print(f"{slug}: {result['title']}", flush=True)

if __name__ == "__main__":
    main()
