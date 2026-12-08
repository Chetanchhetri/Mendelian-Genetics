# GenoScope AI: Cytogenetic & Multi-Organism Mendelian Genetics Predictor

**Course:** BTS101 — Basic Genetics  
**Project Title:** *Cytogenetic Analysis of Polytene Chromosomes in Drosophila melanogaster: Banding Patterns, Chromosomal Puffing, and Genomic Mapping Correlation*

---

## 1. Overview

**GenoScope AI** is a full-stack computational genetics simulator that bridges classical cytogenetics with modern machine learning. Unlike static Punnett square calculators that assume naive independent assortment and uniform gene expression, this platform integrates:

1. **Cytogenetic Linkage & Banding Layer:** Models physical chromosome band coordinates (e.g., *Drosophila* polytene bands `1A5`, `3C2`, `49D1`) and applies **Haldane’s Mapping Function** ($\theta = \frac{1}{2}(1 - e^{-2d})$) to compute parental versus crossover gamete frequencies.
2. **Chromosomal Puffing & Epigenetic Expression Layer:** Incorporates locus-specific transcriptional puffing activity scores (`0.0` to `1.0`) and environmental temperature to simulate chromatin decondensation and heat-shock transcriptional suppression.
3. **Symbolic Multi-Generation Algebra ($F_1, F_2 \dots F_n$):** Computes exact combinatorial offspring genotype distributions across `XY`, `Polygenic`, and `Hermaphrodite` systems and simplifies allele and trait frequencies into whole-number Mendelian ratios.
4. **Multi-Organism ML Ensemble:** Uses a Scikit-Learn Soft-Voting Ensemble (`RandomForestClassifier` + `ExtraTreesClassifier` + `MLPClassifier`) trained across **6 model organisms** to classify complex phenotypic outcomes including codominance, X-linked recessive traits, and recessive epistasis.

---

## 2. Supported Model Organisms (Humans, Fauna & Flora)

| Kingdom / Group | Organism | Sex System | Tracked Loci & Bands | Key Genetic Mechanisms Modeled |
| :--- | :--- | :--- | :--- | :--- |
| **Human** | *Homo sapiens* | `XY` | `ABO` (`9q34.2`), `OPN1LW` (`Xq28`) | ABO Blood Group Codominance + X-Linked Color Vision |
| **Fauna (Insect)** | *Drosophila melanogaster* | `XY` | `BodyColor` (`1A5`), `EyeColor` (`3C2`) | Polytene Band Linkage ($\theta = 0.015$) + Chromosomal Puffing |
| **Fauna (Mammal)** | *Mus musculus* | `XY` | `Agouti` (`2H1`), `Tyrosinase` (`7D3`) | Recessive Epistasis (`9 Agouti : 3 Black : 4 Albino`) |
| **Fauna (Aquatic)** | *Danio rerio* | `Polygenic` | `slc24a5` (`18q21`), `lof` (`2q31`) | Autosomal Pigmentation Stripes + Dominant Fin Morphology |
| **Flora (Crop)** | *Pisum sativum* | `Hermaphrodite` | `SeedShape` (`7q`), `SeedColor` (`1p`) | Classical Independent Assortment (`9 : 3 : 3 : 1`) |
| **Flora (Model)** | *Arabidopsis thaliana* | `Hermaphrodite` | `Trichomes` (`Chr3`), `Flowering` (`Chr4`) | Botanical Morphology & Vernalization Flowering Time |

---

## 3. Project Structure

```text
Mendelian-Genetics-AI/
├── data/
│   └── mega_6_organisms_1.5M.csv           # Generated multi-species training dataset
├── models/
│   ├── genetics_phenotype_pipeline.joblib  # Serialized preprocessing + ensemble pipeline
│   └── model_metadata.json                 # Model metrics, feature schema & target classes
├── static/
│   └── index.html                          # 5-page interactive frontend & draggable DNA lab
├── generate_and_train_heavy.py             # Dataset generator & ensemble model trainer
├── predictor.py                            # Symbolic F1/F2 cross engine + ML inference wrapper
├── app.py                                  # FastAPI REST backend & static file server
├── requirements.txt                        # Python dependencies
└── README.md                               # Project documentation
```

---

## 4. Installation & Quick Start

### Step 1: Install Dependencies
```bash
pip install -r requirements.txt
```

### Step 2: Generate Dataset & Train the ML Ensemble
```bash
python generate_and_train_heavy.py
```
This builds the multi-organism dataset in `data/` and saves the trained model artifact to `models/genetics_phenotype_pipeline.joblib`.

### Step 3: Launch the Full-Stack Web Application
```bash
uvicorn app:app --reload
```
Open **`http://127.0.0.1:8000`** in your browser.

---

## 5. Frontend Modules

* **1. Overview & Architecture:** Explains the hybrid cytogenetic + symbolic + ML architecture and workflow.
* **2. AI Cross Simulator:** Interactive dashboard with one-click demo presets, draggable polytene chromosome map, $F_1$/$F_2$ Chart.js comparisons, Punnett cross matrix, and simplified genotypic/phenotypic ratios.
* **3. Interactive DNA & Chromosome Lab:** Rotatable DNA double-helix explorer with clickable base-pair mutations and a draggable Gene A / Gene B crossover playground.
* **4. Theoretical Concepts:** Illustrated study notes covering Mendel's Laws, Polytene Banding, Chromosomal Puffing, Haldane's Mapping Function, Epistasis, and Codominance.
* **5. 6 Model Organisms Atlas:** Comparative genomic profiles and quick-launch simulation triggers for each species.

---

## 6. Data & Biological References

* **FlyBase (`flybase.org`):** *Drosophila melanogaster* polytene chromosome band coordinates (`1A5`, `3C2`, `49D1`) and genetic map positions.
* **OMIM (`omim.org`):** Human Mendelian inheritance records for `ABO` and `OPN1LW`.
* **Mouse Genome Informatics (`informatics.jax.org`):** Mammalian coat color epistasis (`Agouti` and `Tyrosinase`).
* **ZFIN (`zfin.org`):** Zebrafish *slc24a5* and *lof* allelic phenotypes.
* **TAIR (`arabidopsis.org`) & LIS (`legumeinfo.org`):** Botanical locus maps for *Arabidopsis thaliana* and *Pisum sativum*.