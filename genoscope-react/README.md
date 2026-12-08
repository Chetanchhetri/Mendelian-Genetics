# GenoScope — Genetics Learning Studio (React)

A multi-page, interactive genetics education frontend built with React and Vite. It is a frontend project; it does not require a server to explore the learning content or run the bundled two-locus probability demonstration.

## Requirements
- Node.js 18.18+ (Node 20+ recommended)
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

The production-ready static output is written to `dist/`.

## Project structure

```text
genoscope-react/
├── index.html
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles.css
    └── data/
        └── genetics.js
```

## Main sections
- Overview and guided learning paths
- Cross simulator with six model-organism presets, parental genotype selectors, recombination and expression controls, and expected F1/F2 phenotype distributions
- DNA studio with a draggable/rotatable SVG helix, clickable base-pair substitutions, and draggable gene loci
- Meiosis stage explorer with step navigation and autoplay
- Theoretical concept library with custom diagrams and worked examples
- Model-organism atlas with search and filters
- Genetics glossary and project methodology notes

## Scientific and modelling notes
The bundled simulator is a client-side, illustrative two-locus probability engine. It is not a trained machine-learning model and should not be presented as validated biological prediction. It assumes a simplified coupling-phase arrangement for linked heterozygous loci. The fruit-fly sex-linked examples, human ABO genetics, polygenic traits, and expression/puffing controls are intentionally simplified for teaching. More complete biological modelling would require species- and locus-specific inheritance logic, validated data, and an appropriately tested backend.

## Extending the frontend
`src/data/genetics.js` contains organism and concept metadata. The simulation calculation is in `src/App.jsx` (`getGametes`, `crossGenotypes`, and `runCross`). A production API can be integrated at the `runCross` call site while retaining the current local teaching fallback.
