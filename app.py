import json
import os
import shutil
import subprocess
import time
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List
from predictor import MultiOrganismPredictor

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR / "genoscope-react"
FRONTEND_DIST = FRONTEND_DIR / "dist"
FRONTEND_DEV_URL = "http://127.0.0.1:5173"
vite_process = None


@asynccontextmanager
async def lifespan(app):
    """Start Vite automatically when a React production build is not present."""
    global vite_process

    if not FRONTEND_DIR.is_dir():
        raise RuntimeError(
            f"React frontend not found at {FRONTEND_DIR}. "
            "Keep the genoscope-react folder beside app.py."
        )

    if not (FRONTEND_DIST / "index.html").is_file():
        npm = shutil.which("npm") or shutil.which("npm.cmd")
        if not npm:
            raise RuntimeError(
                "npm was not found. Install Node.js, then run npm install "
                "inside the genoscope-react folder."
            )

        if os.name == "nt":
            # npm is a .cmd launcher on Windows, so invoke it through the shell.
            command = f'"{npm}" run dev -- --host 127.0.0.1 --port 5173 --strictPort'
            use_shell = True
        else:
            command = [npm, "run", "dev", "--", "--host", "127.0.0.1",
                       "--port", "5173", "--strictPort"]
            use_shell = False

        vite_process = subprocess.Popen(
            command,
            cwd=str(FRONTEND_DIR),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            shell=use_shell,
        )

        # Give Vite a moment to become ready.
        import urllib.request
        for _ in range(40):
            if vite_process.poll() is not None:
                raise RuntimeError(
                    "Vite exited during startup. Run npm install in "
                    "genoscope-react and inspect any npm/Vite errors."
                )
            try:
                with urllib.request.urlopen(FRONTEND_DEV_URL, timeout=0.5):
                    break
            except Exception:
                time.sleep(0.25)

    yield

    if vite_process and vite_process.poll() is None:
        vite_process.terminate()
        try:
            vite_process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            vite_process.kill()
    vite_process = None


app = FastAPI(
    title="Multi-Organism Mendelian & Cytogenetic AI",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

predictor = MultiOrganismPredictor(str(BASE_DIR / "models" / "genetics_phenotype_pipeline.joblib"))

with open(BASE_DIR / "models" / "model_metadata.json", "r", encoding="utf-8") as f:
    MODEL_META = json.load(f)

SPECIES_PRESETS = {
    "Drosophila melanogaster": {
        "sex_system": "XY",
        "locus_1": "BodyColor",
        "band_1": "1A5 (0.0 cM)",
        "locus_2": "EyeColor",
        "band_2": "3C2 (1.5 cM)",
        "recomb_rate": 0.015,
        "p1_g1_options": ["Y+/Y+", "Y+/y", "y/y"],
        "p1_g2_options": ["W+/W+", "W+/w", "w/w"],
        "p2_g1_options": ["Y+/Y", "y/Y"],
        "p2_g2_options": ["W+/Y", "w/Y"],
        "default_temp": 25.0,
    },
    "Homo sapiens": {
        "sex_system": "XY",
        "locus_1": "ABO",
        "band_1": "9q34.2 (136.0 cM)",
        "locus_2": "OPN1LW",
        "band_2": "Xq28 (154.0 cM)",
        "recomb_rate": 0.5,
        "p1_g1_options": ["IA/IA", "IA/IB", "IA/i", "IB/IB", "IB/i", "i/i"],
        "p1_g2_options": ["XC/XC", "XC/Xc", "Xc/Xc"],
        "p2_g1_options": ["IA/IA", "IA/IB", "IA/i", "IB/IB", "IB/i", "i/i"],
        "p2_g2_options": ["XC/Y", "Xc/Y"],
        "default_temp": 37.0,
    },
    "Mus musculus": {
        "sex_system": "XY",
        "locus_1": "Agouti",
        "band_1": "2H1 (76.8 cM)",
        "locus_2": "Tyrosinase",
        "band_2": "7D3 (48.0 cM)",
        "recomb_rate": 0.5,
        "p1_g1_options": ["A/A", "A/a", "a/a"],
        "p1_g2_options": ["C/C", "C/c", "c/c"],
        "p2_g1_options": ["A/A", "A/a", "a/a"],
        "p2_g2_options": ["C/C", "C/c", "c/c"],
        "default_temp": 24.0,
    },
    "Danio rerio": {
        "sex_system": "Polygenic",
        "locus_1": "slc24a5",
        "band_1": "18q21 (42.0 cM)",
        "locus_2": "lof",
        "band_2": "2q31 (19.0 cM)",
        "recomb_rate": 0.5,
        "p1_g1_options": ["+/+", "+/b1", "b1/b1"],
        "p1_g2_options": ["Lof/Lof", "Lof/+", "+/+"],
        "p2_g1_options": ["+/+", "+/b1", "b1/b1"],
        "p2_g2_options": ["Lof/Lof", "Lof/+", "+/+"],
        "default_temp": 28.0,
    },
    "Pisum sativum": {
        "sex_system": "Hermaphrodite",
        "locus_1": "SeedShape",
        "band_1": "7q (12.0 cM)",
        "locus_2": "SeedColor",
        "band_2": "1p (24.0 cM)",
        "recomb_rate": 0.5,
        "p1_g1_options": ["R/R", "R/r", "r/r"],
        "p1_g2_options": ["Y/Y", "Y/y", "y/y"],
        "p2_g1_options": ["R/R", "R/r", "r/r"],
        "p2_g2_options": ["Y/Y", "Y/y", "y/y"],
        "default_temp": 22.0,
    },
    "Arabidopsis thaliana": {
        "sex_system": "Hermaphrodite",
        "locus_1": "Trichomes",
        "band_1": "Chr3 (45.0 cM)",
        "locus_2": "Flowering",
        "band_2": "Chr4 (18.0 cM)",
        "recomb_rate": 0.5,
        "p1_g1_options": ["GL1/GL1", "GL1/gl1", "gl1/gl1"],
        "p1_g2_options": ["FRI/FRI", "FRI/fri", "fri/fri"],
        "p2_g1_options": ["GL1/GL1", "GL1/gl1", "gl1/gl1"],
        "p2_g2_options": ["FRI/FRI", "FRI/fri", "fri/fri"],
        "default_temp": 21.0,
    },
}


class CrossRequest(BaseModel):
    species: str
    p1_geno_1: str
    p1_geno_2: str
    p2_geno_1: str
    p2_geno_2: str
    recomb_rate: float
    puff_1: float = 0.90
    puff_2: float = 0.90
    temperature_c: float = 25.0


@app.get("/api/presets")
def get_presets():
    return {"metadata": MODEL_META, "presets": SPECIES_PRESETS}


@app.post("/api/predict")
def run_prediction(req: CrossRequest):
    if req.species not in SPECIES_PRESETS:
        raise HTTPException(status_code=400, detail="Unsupported species")

    cfg = SPECIES_PRESETS[req.species]
    f1 = predictor.predict_cross(
        species=req.species,
        sex_system=cfg["sex_system"],
        locus_1=cfg["locus_1"],
        locus_2=cfg["locus_2"],
        p1_geno_1=tuple(req.p1_geno_1.split("/")),
        p1_geno_2=tuple(req.p1_geno_2.split("/")),
        p2_geno_1=tuple(req.p2_geno_1.split("/")),
        p2_geno_2=tuple(req.p2_geno_2.split("/")),
        recomb_rate=req.recomb_rate,
        puff_1=req.puff_1,
        puff_2=req.puff_2,
        temp=req.temperature_c,
    )

    f2 = predictor.predict_f2_from_f1(
        species=req.species,
        sex_system=cfg["sex_system"],
        locus_1=cfg["locus_1"],
        locus_2=cfg["locus_2"],
        f1_result=f1,
        recomb_rate=req.recomb_rate,
        puff_1=req.puff_1,
        puff_2=req.puff_2,
        temp=req.temperature_c,
    )

    # Strip internal raw_states before sending JSON
    f1.pop("raw_states", None)
    return {"f1": f1, "f2": f2}


# React frontend: serve the production build when present; otherwise use Vite.
if FRONTEND_DIST.exists():
    app.mount(
        "/assets",
        StaticFiles(directory=str(FRONTEND_DIST / "assets"), check_dir=False),
        name="react-assets",
    )


@app.get("/", include_in_schema=False)
def serve_ui():
    built_index = FRONTEND_DIST / "index.html"
    if built_index.is_file():
        return FileResponse(built_index)
    return RedirectResponse(FRONTEND_DEV_URL)


@app.get("/{full_path:path}", include_in_schema=False)
def serve_react_routes(full_path: str):
    # Support direct navigation and browser refreshes for production React routes.
    if (FRONTEND_DIST / "index.html").is_file():
        requested = (FRONTEND_DIST / full_path).resolve()
        if requested.is_file() and FRONTEND_DIST.resolve() in requested.parents:
            return FileResponse(requested)
        return FileResponse(FRONTEND_DIST / "index.html")
    return RedirectResponse(f"{FRONTEND_DEV_URL}/{full_path}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=False)