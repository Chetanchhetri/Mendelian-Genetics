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


def build_mega_dataset(output_path="data/mega_6_organisms_1.5M.csv", rows_per_species=250_000):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    rng = np.random.default_rng(42)
    chunks = []

    print(f"Generating {rows_per_species * 6:,} multi-organism training rows...")

    # 1. Homo sapiens (ABO Codominance + X-linked Color Vision)
    n = rows_per_species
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
    chunks.append(pd.DataFrame({
        "species": "Homo sapiens", "sex": sex,
        "locus_1": "ABO", "geno_1": abo_pairs, "puff_activity_1": p1,
        "locus_2": "OPN1LW", "geno_2": vis_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(blood, " | "), vision)
    }))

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
    chunks.append(pd.DataFrame({
        "species": "Drosophila melanogaster", "sex": sex,
        "locus_1": "BodyColor", "geno_1": b_pairs, "puff_activity_1": p1,
        "locus_2": "EyeColor", "geno_2": e_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(body, " | "), eyes)
    }))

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
    chunks.append(pd.DataFrame({
        "species": "Mus musculus", "sex": sex,
        "locus_1": "Agouti", "geno_1": a_pairs, "puff_activity_1": p1,
        "locus_2": "Tyrosinase", "geno_2": c_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": coat
    }))

    # 4. Danio rerio (Zebrafish Pigment & Longfin)
    sex = rng.choice(["Female", "Male"], size=n)
    s_pairs = rng.choice(["+/+", "+/b1", "b1/b1"], size=n)
    f_pairs = rng.choice(["Lof/Lof", "Lof/+", "+/+"], size=n)
    p1 = np.round(rng.uniform(0.82, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.82, 1.00, size=n), 3)
    temp = np.round(rng.normal(28.0, 1.2, size=n), 1)
    stripe = np.where(np.char.find(s_pairs, "+") >= 0, "Wild Dark Stripes", "Golden Pale Stripes")
    fins = np.where(np.char.find(f_pairs, "Lof") >= 0, "Long Fins", "Normal Fins")
    chunks.append(pd.DataFrame({
        "species": "Danio rerio", "sex": sex,
        "locus_1": "slc24a5", "geno_1": s_pairs, "puff_activity_1": p1,
        "locus_2": "lof", "geno_2": f_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(stripe, " | "), fins)
    }))

    # 5. Pisum sativum (Mendelian Seed Shape & Color)
    r_pairs = rng.choice(["R/R", "R/r", "r/r"], size=n)
    y_pairs = rng.choice(["Y/Y", "Y/y", "y/y"], size=n)
    p1 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    temp = np.round(rng.normal(22.0, 2.0, size=n), 1)
    shape = np.where(np.char.find(r_pairs, "R") >= 0, "Round", "Wrinkled")
    color = np.where(np.char.find(y_pairs, "Y") >= 0, "Yellow Seeds", "Green Seeds")
    chunks.append(pd.DataFrame({
        "species": "Pisum sativum", "sex": "NONE",
        "locus_1": "SeedShape", "geno_1": r_pairs, "puff_activity_1": p1,
        "locus_2": "SeedColor", "geno_2": y_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(shape, " | "), color)
    }))

    # 6. Arabidopsis thaliana (Trichomes GL1 + Flowering FRI)
    g_pairs = rng.choice(["GL1/GL1", "GL1/gl1", "gl1/gl1"], size=n)
    fr_pairs = rng.choice(["FRI/FRI", "FRI/fri", "fri/fri"], size=n)
    p1 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    p2 = np.round(rng.uniform(0.85, 1.00, size=n), 3)
    temp = np.round(rng.normal(21.0, 2.5, size=n), 1)
    leaves = np.where(np.char.find(g_pairs, "GL1") >= 0, "Hairy Leaves", "Smooth Leaves")
    flower = np.where(np.char.find(fr_pairs, "FRI") >= 0, "Late Flowering", "Early Flowering")
    chunks.append(pd.DataFrame({
        "species": "Arabidopsis thaliana", "sex": "NONE",
        "locus_1": "Trichomes", "geno_1": g_pairs, "puff_activity_1": p1,
        "locus_2": "Flowering", "geno_2": fr_pairs, "puff_activity_2": p2,
        "temperature_c": temp, "phenotype": np.char.add(np.char.add(leaves, " | "), flower)
    }))

    full_df = pd.concat(chunks, ignore_index=True)
    full_df.to_csv(output_path, index=False)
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
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), cat_features),
            ("num", StandardScaler(), num_features),
        ]
    )

    # Multi-model soft-voting ensemble sized for ~10-15 min training on 1.5M rows
    ensemble = VotingClassifier(
        estimators=[
            ("rf", RandomForestClassifier(n_estimators=180, max_depth=22, random_state=42, n_jobs=-1)),
            ("et", ExtraTreesClassifier(n_estimators=180, max_depth=22, random_state=42, n_jobs=-1)),
            ("mlp", MLPClassifier(hidden_layer_sizes=(128, 64), max_iter=15, batch_size=2048, random_state=42)),
        ],
        voting="soft",
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("ensemble", ensemble),
        ]
    )

    print("Training 1.5M-row Multi-Organism Ensemble (RF + ExtraTrees + Neural MLP)...")
    pipeline.fit(X_train, y_train)

    y_pred = pipeline.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    elapsed_min = (time.time() - start_time) / 60.0

    model_path = os.path.join(model_dir, "genetics_phenotype_pipeline.joblib")
    joblib.dump(pipeline, model_path, compress=3)

    metadata = {
        "model_version": "2.0.0-heavy-ensemble",
        "training_rows": len(X_train),
        "training_minutes": round(elapsed_min, 2),
        "validation_accuracy": round(float(acc), 5),
        "features": feature_cols,
        "species_supported": sorted(df["species"].unique().tolist()),
    }
    with open(os.path.join(model_dir, "model_metadata.json"), "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"Training completed in {elapsed_min:.2f} mins | Validation Accuracy: {acc * 100:.4f}%")
    print(f"Saved model -> {model_path}")


if __name__ == "__main__":
    df_mega = build_mega_dataset(rows_per_species=250_000)
    train_heavy_ensemble(df_mega)