import os
import time
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, ExtraTreesClassifier, VotingClassifier
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


SPECIES_COUNT = 6
DEFAULT_ROWS_PER_SPECIES = 50_000
DEFAULT_TOTAL_ROWS = SPECIES_COUNT * DEFAULT_ROWS_PER_SPECIES


def _species_dataframes(rows_per_species, rng):
    """Yield one species DataFrame at a time to avoid holding all species chunks."""
    n = rows_per_species

    # 1. Homo sapiens (ABO Codominance + X-linked Color Vision)
    sex = rng.choice(["Female", "Male"], size=n)
    abo_pairs = rng.choice(["IA/IA", "IA/IB", "IA/i", "IB/IB", "IB/i", "i/i"], size=n)
    vis_f = rng.choice(["XC/XC", "XC/Xc", "Xc/Xc"], size=n)
    vis_m = rng.choice(["XC/Y", "Xc/Y"], size=n)
    vis_pairs = np.where(sex == "Female", vis_f, vis_m)
    p1 = np.round(rng.uniform(0.80, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.80, 1.00, size=n), 3)
    temp = np.round(rng.normal(37.0, 0.4, size=n), 1)

    blood = np.where(
        abo_pairs == "IA/IB", "AB Blood Group",
        np.where(np.char.find(abo_pairs, "IA") >= 0, "A Blood Group",
        np.where(np.char.find(abo_pairs, "IB") >= 0, "B Blood Group", "O Blood Group"))
    )
    vision = np.where(np.isin(vis_pairs, ["Xc/Xc", "Xc/Y"]), "Red-Green Color Blind", "Normal Color Vision")
    yield pd.DataFrame({
        "species": "Homo sapiens", "sex": sex,
        "locus_1": "ABO", "geno_1": abo_pairs, "puff_activity_1": p1,
        "locus_2": "OPN1LW", "geno_2": vis_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(blood, " | "), vision)
    })

    # 2. Drosophila melanogaster (Polytene Bands 1A5 & 3C2 + Chromosomal Puffing)
    sex = rng.choice(["Female", "Male"], size=n)
    temp = np.round(rng.uniform(18.0, 38.5, size=n), 1)
    heat_stress = (temp > 34.0) & (rng.random(n) < 0.65)
    p1 = np.round(np.where(heat_stress, rng.uniform(0.05, 0.28, n), rng.uniform(0.72, 0.99, n)), 3)
    p2 = np.round(np.where(heat_stress, rng.uniform(0.05, 0.28, n), rng.uniform(0.72, 0.99, n)), 3)

    b_f = rng.choice(["Y+/Y+", "Y+/y", "y/y"], size=n)
    b_m = rng.choice(["Y+/Y", "y/Y"], size=n)
    e_f = rng.choice(["W+/W+", "W+/w", "w/w"], size=n)
    e_m = rng.choice(["W+/Y", "w/Y"], size=n)
    b_pairs = np.where(sex == "Female", b_f, b_m)
    e_pairs = np.where(sex == "Female", e_f, e_m)

    body = np.where(
        np.char.find(b_pairs, "Y+") < 0, "Yellow Body",
        np.where(p1 < 0.30, "Pale Tan Body (Puff Suppressed)", "Tan Body")
    )
    eyes = np.where(
        np.char.find(e_pairs, "W+") < 0, "White Eyes",
        np.where(p2 < 0.30, "Pale Mottled Eyes (Puff Suppressed)", "Red Eyes")
    )
    yield pd.DataFrame({
        "species": "Drosophila melanogaster", "sex": sex,
        "locus_1": "BodyColor", "geno_1": b_pairs, "puff_activity_1": p1,
        "locus_2": "EyeColor", "geno_2": e_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(body, " | "), eyes)
    })

    # 3. Mus musculus (Agouti + Tyrosinase Epistasis)
    sex = rng.choice(["Female", "Male"], size=n)
    a_pairs = rng.choice(["A/A", "A/a", "a/a"], size=n)
    c_pairs = rng.choice(["C/C", "C/c", "c/c"], size=n)
    p1 = np.round(rng.uniform(0.82, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.82, 1.00, size=n), 3)
    temp = np.round(rng.normal(24.0, 1.5, size=n), 1)
    coat = np.where(
        c_pairs == "c/c", "Albino Coat (Epistasis)",
        np.where(np.char.find(a_pairs, "A") >= 0, "Agouti Coat", "Black Coat")
    )
    yield pd.DataFrame({
        "species": "Mus musculus", "sex": sex,
        "locus_1": "Agouti", "geno_1": a_pairs, "puff_activity_1": p1,
        "locus_2": "Tyrosinase", "geno_2": c_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": coat
    })

    # 4. Danio rerio (Zebrafish Pigment & Longfin)
    sex = rng.choice(["Female", "Male"], size=n)
    s_pairs = rng.choice(["+/+", "+/b1", "b1/b1"], size=n)
    f_pairs = rng.choice(["Lof/Lof", "Lof/+", "+/+"], size=n)
    p1 = np.round(rng.uniform(0.82, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.82, 1.00, size=n), 3)
    temp = np.round(rng.normal(28.0, 1.2, size=n), 1)
    stripe = np.where(np.char.find(s_pairs, "+") >= 0, "Wild Dark Stripes", "Golden Pale Stripes")
    fins = np.where(np.char.find(f_pairs, "Lof") >= 0, "Long Fins", "Normal Fins")
    yield pd.DataFrame({
        "species": "Danio rerio", "sex": sex,
        "locus_1": "slc24a5", "geno_1": s_pairs, "puff_activity_1": p1,
        "locus_2": "lof", "geno_2": f_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(stripe, " | "), fins)
    })

    # 5. Pisum sativum (Mendelian Seed Shape & Color)
    r_pairs = rng.choice(["R/R", "R/r", "r/r"], size=n)
    y_pairs = rng.choice(["Y/Y", "Y/y", "y/y"], size=n)
    p1 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    temp = np.round(rng.normal(22.0, 2.0, size=n), 1)
    shape = np.where(np.char.find(r_pairs, "R") >= 0, "Round", "Wrinkled")
    color = np.where(np.char.find(y_pairs, "Y") >= 0, "Yellow Seeds", "Green Seeds")
    yield pd.DataFrame({
        "species": "Pisum sativum", "sex": "NONE",
        "locus_1": "SeedShape", "geno_1": r_pairs, "puff_activity_1": p1,
        "locus_2": "SeedColor", "geno_2": y_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(shape, " | "), color)
    })

    # 6. Arabidopsis thaliana (Trichomes GL1 + Flowering FRI)
    g_pairs = rng.choice(["GL1/GL1", "GL1/gl1", "gl1/gl1"], size=n)
    fr_pairs = rng.choice(["FRI/FRI", "FRI/fri", "fri/fri"], size=n)
    p1 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    temp = np.round(rng.normal(21.0, 2.5, size=n), 1)
    leaves = np.where(np.char.find(g_pairs, "GL1") >= 0, "Hairy Leaves", "Smooth Leaves")
    flower = np.where(np.char.find(fr_pairs, "FRI") >= 0, "Late Flowering", "Early Flowering")
    yield pd.DataFrame({
        "species": "Arabidopsis thaliana", "sex": "NONE",
        "locus_1": "Trichomes", "geno_1": g_pairs, "puff_activity_1": p1,
        "locus_2": "Flowering", "geno_2": fr_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(leaves, " | "), flower)
    })


def build_mega_dataset(
    output_path="data/mega_6_organisms_300k.csv",
    rows_per_species=DEFAULT_ROWS_PER_SPECIES,
):
    """Generate 300K rows by default, writing one organism chunk at a time."""
    output_dir = os.path.dirname(output_path)
    if output_dir:
        os.makedirs(output_dir, exist_ok=True)

    rng = np.random.default_rng(42)
    total_rows = rows_per_species * SPECIES_COUNT
    print(f"Generating {total_rows:,} multi-organism training rows ({rows_per_species:,} per species)...")

    # Stream each species to disk instead of retaining six DataFrames and concatenating them.
    if os.path.exists(output_path):
        os.remove(output_path)

    for index, species_df in enumerate(_species_dataframes(rows_per_species, rng)):
        species_df.to_csv(output_path, mode="w" if index == 0 else "a", header=(index == 0), index=False)
        print(f"  Wrote species chunk {index + 1}/{SPECIES_COUNT}: {len(species_df):,} rows")
        del species_df

    # Preserve the original function contract: return a DataFrame for training/caller use.
    full_df = pd.read_csv(output_path)
    print(f"Dataset saved -> {output_path} ({len(full_df):,} rows)")
    return full_df


def train_heavy_ensemble(df, model_dir="models"):
    os.makedirs(model_dir, exist_ok=True)
    start_time = time.time()

    cat_features = ["species", "sex", "locus_1", "geno_1", "locus_2", "geno_2"]
    num_features = ["puff_activity_1", "puff_activity_2", "temperature_c"]
    feature_cols = cat_features + num_features

    X = df[feature_cols]
    y = df["phenotype"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.15, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(
                handle_unknown="ignore",
                sparse_output=True,
                dtype=np.float32,
            ), cat_features),
            ("num", StandardScaler(), num_features),
        ],
        # Keep the combined feature matrix sparse wherever possible.
        sparse_threshold=1.0,
    )

    # Retain all three model families, but reduce their memory and CPU footprint.
    ensemble = VotingClassifier(
        estimators=[
            ("rf", RandomForestClassifier(
                n_estimators=40,
                max_depth=14,
                min_samples_leaf=2,
                max_features="sqrt",
                random_state=42,
                n_jobs=2,
            )),
            ("et", ExtraTreesClassifier(
                n_estimators=50,
                max_depth=14,
                min_samples_leaf=2,
                max_features="sqrt",
                random_state=42,
                n_jobs=2,
            )),
            ("mlp", MLPClassifier(
                hidden_layer_sizes=(64, 32),
                activation="relu",
                solver="adam",
                alpha=0.001,
                batch_size=512,
                learning_rate_init=0.001,
                max_iter=10,
                early_stopping=True,
                validation_fraction=0.1,
                n_iter_no_change=3,
                random_state=42,
            )),
        ],
        voting="soft",
        # Avoid fitting/predicting ensemble members concurrently; this limits peak RAM.
        n_jobs=1,
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("ensemble", ensemble),
        ]
    )

    print(f"Training 300K-row Multi-Organism Ensemble (Random Forest + ExtraTrees + MLP)...")
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    elapsed_min = (time.time() - start_time) / 60.0

    model_path = os.path.join(model_dir, "genetics_phenotype_pipeline.joblib")
    joblib.dump(pipeline, model_path, compress=3)

    metadata = {
        "model_version": "2.1.0-compact-300k-ensemble",
        "training_rows": len(X_train),
        "validation_rows": len(X_test),
        "total_dataset_rows": len(df),
        "training_minutes": round(elapsed_min, 2),
        "validation_accuracy": round(float(acc), 5),
        "features": feature_cols,
        "species_supported": sorted(df["species"].unique().tolist()),
        "ensemble_estimators": {
            "random_forest": {"n_estimators": 40, "max_depth": 14, "min_samples_leaf": 2},
            "extra_trees": {"n_estimators": 50, "max_depth": 14, "min_samples_leaf": 2},
            "mlp": {"hidden_layer_sizes": [64, 32], "max_iter": 10, "early_stopping": True},
        },
        "preprocessing": "sparse OneHotEncoder (float32) + StandardScaler",
    }
    with open(os.path.join(model_dir, "model_metadata.json"), "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"Training completed in {elapsed_min:.2f} mins | Validation Accuracy: {acc * 100:.4f}%")
    print(f"Saved model -> {model_path}")
    return pipeline, metadata


if __name__ == "__main__":
    df_mega = build_mega_dataset(rows_per_species=DEFAULT_ROWS_PER_SPECIES)
    train_heavy_ensemble(df_mega)