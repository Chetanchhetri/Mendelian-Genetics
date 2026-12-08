export const organisms = [
  {
    id: 'pea', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Pisum%20sativum.jpg?width=1200', name: 'Pisum sativum', common: 'Garden pea', group: 'Flowering plant', icon: '🌱', chromosome: '2n = 14 · 7 pairs', system: 'Hermaphroditic flowers', loci: ['Seed shape · R/r', 'Seed colour · Y/y'],
    description: 'The classic organism used by Gregor Mendel. Clear contrasting traits and self-fertilising flowers made inheritance patterns easier to follow.',
    traits: ['Round / wrinkled seeds', 'Yellow / green seeds'], genes: [['R','r'],['Y','y']], defaults: [['R','r'],['Y','y']], temperature: 22,
    example: 'A dihybrid self-cross of RrYy × RrYy gives the familiar 9 : 3 : 3 : 1 ratio when loci assort independently.'
  },
  {
    id: 'drosophila', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Drosphila%20melanogaster.jpg?width=1200', name: 'Drosophila melanogaster', common: 'Fruit fly', group: 'Insect', icon: '🪰', chromosome: '2n = 8 · 4 pairs', system: 'XY sex determination', loci: ['Body colour · Y+/y', 'Eye colour · W+/w'],
    description: 'A major genetics model with a short generation time and giant polytene chromosomes in larval salivary glands.',
    traits: ['Tan / yellow body', 'Red / white eyes'], genes: [['Y+','y'],['W+','w']], defaults: [['Y+','y'],['W+','w']], temperature: 25,
    example: 'The white-eye locus is X-linked. This simplified two-locus panel is an autosomal probability illustration; real sex-linked crosses require sex-specific gamete logic.'
  },
  {
    id: 'mouse', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/House%20mouse%20%28Mus%20musculus%29%202745.jpg?width=1200', name: 'Mus musculus', common: 'House mouse', group: 'Mammal', icon: '🐁', chromosome: '2n = 40 · 20 pairs', system: 'XY sex determination', loci: ['Coat pattern · A/a', 'Pigment · C/c'],
    description: 'Mice are widely used to study mammalian development, physiology and gene function, including pigmentation pathways.',
    traits: ['Agouti / black coat', 'Pigmented / albino'], genes: [['A','a'],['C','c']], defaults: [['A','a'],['C','c']], temperature: 24,
    example: 'In a classic recessive epistasis model, cc prevents pigment formation and masks the effect of the A/a coat-pattern locus, producing a 9 : 3 : 4 ratio.'
  },
  {
    id: 'human', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=85', name: 'Homo sapiens', common: 'Human', group: 'Primate', icon: '🧑', chromosome: '2n = 46 · 23 pairs', system: 'Usually XX / XY', loci: ['ABO · Iᴬ/Iᴮ/i', 'Illustrative second locus'],
    description: 'Human genetics includes multiple allele systems, codominance, sex-linked traits, polygenic traits and strong environmental contributions.',
    traits: ['ABO blood groups', 'Inherited variation'], genes: [['IA','i'],['IB','i']], defaults: [['IA','i'],['IB','i']], temperature: 37,
    example: 'Iᴬ and Iᴮ are codominant; both are expressed in the AB blood group. The i allele is recessive to either.'
  },
  {
    id: 'zebrafish', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Danio%20rerio.JPG?width=1200', name: 'Danio rerio', common: 'Zebrafish', group: 'Aquatic vertebrate', icon: '🐟', chromosome: '2n = 50 · 25 pairs', system: 'Polygenic / complex', loci: ['Pigmentation · +/b1', 'Fin form · Lof/+'],
    description: 'Transparent embryos, rapid development and conserved vertebrate pathways make zebrafish useful in developmental genetics.',
    traits: ['Dark / golden pigment', 'Long / normal fins'], genes: [['+','b1'],['Lof','+']], defaults: [['+','b1'],['Lof','+']], temperature: 28,
    example: 'Pigmentation and fin development can involve several genes and regulatory pathways; the two-locus view is deliberately simplified.'
  },
  {
    id: 'arabidopsis', image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Arabidopsisthaliana.JPG?width=1200', name: 'Arabidopsis thaliana', common: 'Thale cress', group: 'Model plant', icon: '🌿', chromosome: '2n = 10 · 5 pairs', system: 'Self-compatible flowers', loci: ['Trichomes · GL1/gl1', 'Flowering · FRI/fri'],
    description: 'A compact, fast-growing plant model used to investigate plant development, flowering time and gene regulation.',
    traits: ['Leaf hairs / smooth leaves', 'Flowering-time variation'], genes: [['GL1','gl1'],['FRI','fri']], defaults: [['GL1','gl1'],['FRI','fri']], temperature: 21,
    example: 'The GL1 gene is involved in trichome development. Flowering time is affected by multiple genes and environmental cues such as vernalisation.'
  }
];

export const theory = [
  { id:'segregation', title:'Law of segregation', category:'Mendelian foundations', summary:'The two alleles at a locus separate during gamete formation.', body:'An individual typically carries two alleles for an autosomal locus, one inherited from each parent. During meiosis, the homologous chromosomes separate, so each gamete receives one allele from the pair. Fertilisation restores the pair in the offspring.', example:'A heterozygous pea plant (Rr) forms R-bearing and r-bearing gametes. Under the simple model, each type is expected with probability ½.', formula:'Rr → ½ R gametes + ½ r gametes', accent:'leaf' },
  { id:'assortment', title:'Independent assortment', category:'Mendelian foundations', summary:'Alleles at different unlinked loci can enter gametes independently.', body:'During metaphase I, each homologous chromosome pair aligns independently of other pairs. This creates different combinations of maternal and paternal chromosomes in gametes. The rule applies most directly to genes on different chromosomes or far apart on the same chromosome.', example:'An RrYy pea plant can form RY, Ry, rY and ry gametes in equal expected proportions when the loci assort independently.', formula:'RrYy → RY : Ry : rY : ry = 1 : 1 : 1 : 1', accent:'teal' },
  { id:'dominance', title:'Dominance relationships', category:'Allele interaction', summary:'Dominance describes how an allele pair contributes to a phenotype.', body:'In complete dominance, a heterozygote resembles one homozygote. In incomplete dominance, the heterozygote has an intermediate phenotype. In codominance, both allele products are detectably expressed.', example:'In the human ABO system, Iᴬ and Iᴮ are codominant. An IᴬIᴮ individual expresses both A and B antigens.', formula:'IᴬIᴮ → AB blood group', accent:'coral' },
  { id:'linkage', title:'Linkage & crossing over', category:'Chromosome behaviour', summary:'Genes on the same chromosome may be inherited together more often than not.', body:'Linked genes are physically located on the same chromosome. Crossing over between homologous chromatids during prophase I can create recombinant chromosomes. The observed recombination fraction is at most 0.5 and is used to estimate genetic distance.', example:'A small recombination fraction means parental allele combinations are more frequent than recombinant combinations in a test cross.', formula:'θ = recombinant offspring ÷ total offspring', accent:'teal' },
  { id:'epistasis', title:'Epistasis', category:'Allele interaction', summary:'Variation at one gene can mask or modify the effect of another gene.', body:'Epistasis is a non-allelic gene interaction. The phenotype associated with one locus depends on the genotype at another locus. This can modify the classic Mendelian phenotypic ratios.', example:'In a simplified mouse pigmentation model, cc prevents pigment production and masks coat-pattern variation at the A locus, which can produce a 9 : 3 : 4 ratio.', formula:'A/_ cc and aa cc → no pigment', accent:'leaf' },
  { id:'sexlink', title:'Sex-linked inheritance', category:'Chromosome behaviour', summary:'Genes on sex chromosomes can show sex-specific inheritance patterns.', body:'In an XY system, individuals with one X chromosome have only one copy of most X-linked genes. A recessive allele on that X can therefore be expressed without a second allele to mask it. Pedigree patterns depend on the chromosome system and the particular cross.', example:'An X-linked recessive allele can be expressed in an XY individual who inherits that allele on their single X chromosome.', formula:'XᵃY → recessive allele expressed (standard model)', accent:'coral' },
  { id:'polygenic', title:'Polygenic inheritance', category:'Complex traits', summary:'Many loci contribute to one trait, often alongside environmental effects.', body:'A polygenic trait is influenced by alleles at multiple loci. Small contributions from many genes can combine to produce continuous variation. Nutrition, temperature, development and other environmental factors may also affect the phenotype.', example:'Human height is influenced by many genetic variants as well as environmental conditions during growth.', formula:'Phenotype ≈ Σ genetic effects + environment', accent:'teal' }
];

export const baseSequence = ['A','T','G','C','C','A','T','G','A','T','C','G','T','A','G','C'];
