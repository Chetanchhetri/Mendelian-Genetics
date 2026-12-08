import itertools
import math
from collections import Counter
from functools import reduce
import joblib
import pandas as pd


ALLELE_RANK = {
    "IA": 0, "IB": 1, "i": 2,
    "Y+": 0, "y": 1,
    "W+": 0, "w": 1,
    "A": 0, "a": 1,
    "C": 0, "c": 1,
    "R": 0, "r": 1,
    "Y": 0,
    "XC": 0, "Xc": 1,
    "+": 0, "b1": 1,
    "Lof": 0,
    "GL1": 0, "gl1": 1,
    "FRI": 0, "fri": 1,
}


class MultiOrganismPredictor:
    def __init__(self, model_path="models/genetics_phenotype_pipeline.joblib"):
        self.model = joblib.load(model_path)

    @staticmethod
    def _format_pair(a1, a2):
        if "Y" in (a1, a2) and (a1 != a2) and (a1.lower() != a2.lower()):
            real = a1 if a2 == "Y" else a2
            return f"{real}/Y"
        ordered = sorted(
            [a1, a2],
            key=lambda x: (0 if x[0].isupper() else 1, ALLELE_RANK.get(x, 0)),
        )
        return f"{ordered[0]}/{ordered[1]}"

    @staticmethod
    def _simplify_ratio(prob_counter):
        valid = {k: v for k, v in prob_counter.items() if v > 1e-6}
        if not valid:
            return "N/A"
        scaled = {k: round(v * 10000) for k, v in valid.items()}
        divisor = reduce(math.gcd, scaled.values())
        return " : ".join(
            f"{v // divisor} ({k})"
            for k, v in sorted(scaled.items(), key=lambda x: -x[1])
        )

    def _generate_gametes(self, g1, g2, recomb_rate=0.5, is_xy_male_x_linked=False):
        if is_xy_male_x_linked:
            x1 = g1[0] if g1[1] == "Y" else g1[1]
            x2 = g2[0] if g2[1] == "Y" else g2[1]
            return [((x1, x2), 0.5), (("Y", "Y"), 0.5)]

        if abs(recomb_rate - 0.5) < 1e-6:
            return [((a, b), 0.25) for a, b in itertools.product(g1, g2)]

        return [
            ((g1[0], g2[0]), (1.0 - recomb_rate) / 2.0),
            ((g1[1], g2[1]), (1.0 - recomb_rate) / 2.0),
            ((g1[0], g2[1]), recomb_rate / 2.0),
            ((g1[1], g2[0]), recomb_rate / 2.0),
        ]

    def predict_cross(
        self,
        species,
        sex_system,
        locus_1,
        locus_2,
        p1_geno_1,
        p1_geno_2,
        p2_geno_1,
        p2_geno_2,
        recomb_rate=0.5,
        puff_1=0.90,
        puff_2=0.90,
        temp=25.0,
    ):
        male_x_linked = (
            sex_system == "XY"
            and ("Y" in p2_geno_1 and p2_geno_1[0].lower() != "y")
            and ("Y" in p2_geno_2 and p2_geno_2[0].lower() != "y")
        )

        g_f = self._generate_gametes(p1_geno_1, p1_geno_2, recomb_rate, is_xy_male_x_linked=False)
        g_m = self._generate_gametes(p2_geno_1, p2_geno_2, recomb_rate, is_xy_male_x_linked=male_x_linked)

        geno_probs = Counter()
        pheno_probs = Counter()
        offspring_states = []
        batch_rows = []

        for (fa, fb), pf in g_f:
            for (ma, mb), pm in g_m:
                prob = pf * pm
                if prob <= 0:
                    continue

                g1_str = self._format_pair(fa, ma)
                g2_str = self._format_pair(fb, mb)

                if sex_system == "Hermaphrodite":
                    sex_options = [("NONE", prob)]
                elif male_x_linked:
                    is_male = (ma == "Y") or (mb == "Y")
                    sex_options = [("Male" if is_male else "Female", prob)]
                else:
                    # Autosomal traits in XY/Polygenic species split 50% Female / 50% Male
                    sex_options = [("Female", prob * 0.5), ("Male", prob * 0.5)]

                for sex, s_prob in sex_options:
                    batch_rows.append({
                        "species": species,
                        "sex": sex,
                        "locus_1": locus_1,
                        "geno_1": g1_str,
                        "locus_2": locus_2,
                        "geno_2": g2_str,
                        "puff_activity_1": puff_1,
                        "puff_activity_2": puff_2,
                        "temperature_c": temp,
                    })
                    offspring_states.append((sex, g1_str, g2_str, s_prob))

        pred_phenos = self.model.predict(pd.DataFrame(batch_rows))

        for (sex, g1_str, g2_str, prob), pheno in zip(offspring_states, pred_phenos):
            geno_key = f"{sex} | {g1_str} | {g2_str}" if sex != "NONE" else f"{g1_str} | {g2_str}"
            geno_probs[geno_key] += prob
            pheno_probs[pheno] += prob

        return {
            "species": species,
            "genotypes": {k: round(v * 100, 2) for k, v in geno_probs.most_common()},
            "genotype_ratio": self._simplify_ratio(geno_probs),
            "phenotypes": {k: round(v * 100, 2) for k, v in pheno_probs.most_common()},
            "phenotype_ratio": self._simplify_ratio(pheno_probs),
            "raw_states": offspring_states,
        }

    def predict_f2_from_f1(
        self,
        species,
        sex_system,
        locus_1,
        locus_2,
        f1_result,
        recomb_rate=0.5,
        puff_1=0.90,
        puff_2=0.90,
        temp=25.0,
    ):
        f2_geno_probs = Counter()
        f2_pheno_probs = Counter()

        # Consolidate identical states before crossing F1 x F1
        consolidated = Counter()
        for sex, g1, g2, prob in f1_result["raw_states"]:
            consolidated[(sex, g1, g2)] += prob

        states = [(sex, g1, g2, prob) for (sex, g1, g2), prob in consolidated.items()]

        if sex_system == "Hermaphrodite":
            females = states
            males = states
        else:
            females = [s for s in states if s[0] == "Female"]
            males = [s for s in states if s[0] == "Male"]

        total_pair_weight = sum(f[3] * m[3] for f in females for m in males)

        for f_sex, f_g1, f_g2, f_prob in females:
            for m_sex, m_g1, m_g2, m_prob in males:
                pair_weight = (f_prob * m_prob) / total_pair_weight
                sub_res = self.predict_cross(
                    species=species,
                    sex_system=sex_system,
                    locus_1=locus_1,
                    locus_2=locus_2,
                    p1_geno_1=tuple(f_g1.split("/")),
                    p1_geno_2=tuple(f_g2.split("/")),
                    p2_geno_1=tuple(m_g1.split("/")),
                    p2_geno_2=tuple(m_g2.split("/")),
                    recomb_rate=recomb_rate,
                    puff_1=puff_1,
                    puff_2=puff_2,
                    temp=temp,
                )
                for g_k, g_pct in sub_res["genotypes"].items():
                    f2_geno_probs[g_k] += pair_weight * (g_pct / 100.0)
                for p_k, p_pct in sub_res["phenotypes"].items():
                    f2_pheno_probs[p_k] += pair_weight * (p_pct / 100.0)

        return {
            "species": species,
            "genotypes": {k: round(v * 100, 2) for k, v in f2_geno_probs.most_common()},
            "genotype_ratio": self._simplify_ratio(f2_geno_probs),
            "phenotypes": {k: round(v * 100, 2) for k, v in f2_pheno_probs.most_common()},
            "phenotype_ratio": self._simplify_ratio(f2_pheno_probs),
        }


if __name__ == "__main__":
    predictor = MultiOrganismPredictor("models/genetics_phenotype_pipeline.joblib")

    # 1. Drosophila melanogaster (Linked X-chromosome 1.5 cM)
    fly_f1 = predictor.predict_cross(
        species="Drosophila melanogaster",
        sex_system="XY",
        locus_1="BodyColor",
        locus_2="EyeColor",
        p1_geno_1=("Y+", "y"),
        p1_geno_2=("W+", "w"),
        p2_geno_1=("y", "Y"),
        p2_geno_2=("w", "Y"),
        recomb_rate=0.015,
        puff_1=0.90,
        puff_2=0.90,
        temp=25.0,
    )
    print("\n--- DROSOPHILA MELANOGASTER (F1 LINKED) ---")
    print("Genotypic Ratio :", fly_f1["genotype_ratio"])
    print("Phenotypic Ratio:", fly_f1["phenotype_ratio"])

    # 2. Mus musculus (Epistasis F1 -> F2 producing 9:3:4)
    mouse_f1 = predictor.predict_cross(
        species="Mus musculus",
        sex_system="XY",
        locus_1="Agouti",
        locus_2="Tyrosinase",
        p1_geno_1=("A", "A"),
        p1_geno_2=("C", "C"),
        p2_geno_1=("a", "a"),
        p2_geno_2=("c", "c"),
        recomb_rate=0.5,
        temp=24.0,
    )
    mouse_f2 = predictor.predict_f2_from_f1(
        species="Mus musculus",
        sex_system="XY",
        locus_1="Agouti",
        locus_2="Tyrosinase",
        f1_result=mouse_f1,
        recomb_rate=0.5,
        temp=24.0,
    )
    print("\n--- MUS MUSCULUS (F2 EPISTASIS) ---")
    print("F2 Phenotypes      :", mouse_f2["phenotypes"])
    print("F2 Phenotypic Ratio:", mouse_f2["phenotype_ratio"])

    # 3. Pisum sativum (Classic Mendelian F1 -> F2 producing 9:3:3:1)
    pea_f1 = predictor.predict_cross(
        species="Pisum sativum",
        sex_system="Hermaphrodite",
        locus_1="SeedShape",
        locus_2="SeedColor",
        p1_geno_1=("R", "R"),
        p1_geno_2=("Y", "Y"),
        p2_geno_1=("r", "r"),
        p2_geno_2=("y", "y"),
        recomb_rate=0.5,
        temp=22.0,
    )
    pea_f2 = predictor.predict_f2_from_f1(
        species="Pisum sativum",
        sex_system="Hermaphrodite",
        locus_1="SeedShape",
        locus_2="SeedColor",
        f1_result=pea_f1,
        recomb_rate=0.5,
        temp=22.0,
    )
    print("\n--- PISUM SATIVUM (F2 MENDELIAN) ---")
    print("F2 Genotypic Ratio :", pea_f2["genotype_ratio"])
    print("F2 Phenotypic Ratio:", pea_f2["phenotype_ratio"])