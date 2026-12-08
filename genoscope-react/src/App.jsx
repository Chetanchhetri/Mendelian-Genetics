import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity, ArrowDownRight, ArrowLeft, ArrowRight, BookOpen, ChevronDown, CircleHelp,
  Dna, FlaskConical, Layers3, Menu, MousePointer2, Network, Play, RotateCcw, Search,
  Settings2, ShieldCheck, Sparkles, Sprout, X, Zap
} from 'lucide-react';
import { organisms, theory, baseSequence } from './data/genetics.js';

const navGroups = [
  { label: 'LEARN', items: [
    { id: 'overview', label: 'Overview', icon: Layers3 },
    { id: 'theory', label: 'Concept library', icon: BookOpen },
    { id: 'organisms', label: 'Organism atlas', icon: Sprout },
    { id: 'glossary', label: 'Glossary & method', icon: CircleHelp },
  ]},
  { label: 'EXPLORE', items: [
    { id: 'simulator', label: 'Cross simulator', icon: FlaskConical },
    { id: 'dna', label: 'DNA studio', icon: Dna },
    { id: 'meiosis', label: 'Meiosis explorer', icon: Network },
  ]}
];

const pageTitles = {
  overview: ['Your genetics field guide', 'Explore inheritance, from the DNA molecule to whole-organism traits.'],
  simulator: ['Cross simulator', 'Build a genetic cross, explore probability, and compare F1 and F2 outcomes.'],
  dna: ['DNA studio', 'Inspect base pairing, rotate a molecular helix, and move loci along a chromosome.'],
  meiosis: ['Meiosis explorer', 'Follow chromosome behaviour through the two divisions that create haploid cells.'],
  theory: ['Concept library', 'A visual guide to the principles and mechanisms behind inheritance.'],
  organisms: ['Organism atlas', 'Compare six organisms used to study genes, chromosomes and inherited traits.'],
  glossary: ['Glossary & method', 'A quick reference for genetic terminology and the assumptions used in this project.']
};

function classNames(...parts) { return parts.filter(Boolean).join(' '); }

const glossarySearchNames = [
  'Allele','Autosome','Centimorgan','Chromatin','Codominance','Crossing over','Diploid','Epistasis',
  'Gamete','Gene','Genotype','Haploid','Haplotype','Heterozygous','Homozygous','Locus','Phenotype','Recombination fraction'
];
function Header({ page, onMenu, mobileOpen, onNavigate }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const matches = [
      ...theory.filter(x => `${x.title} ${x.category} ${x.summary} ${x.body} ${x.example}`.toLowerCase().includes(q)).map(x => ({title:x.title, detail:x.summary, section:'Concept library', page:'theory'})),
      ...organisms.filter(x => `${x.name} ${x.common} ${x.group} ${x.description} ${x.loci.join(' ')}`.toLowerCase().includes(q)).map(x => ({title:x.common, detail:x.name, section:'Organism atlas', page:'organisms'})),
      ...glossarySearchNames.filter(x => x.toLowerCase().includes(q)).map(x => ({title:x, detail:'Genetics glossary definition', section:'Glossary', page:'glossary'})),
      ...[
        {title:'DNA structure & base pairing',detail:'Double helix, nucleotides and complementary bases',page:'dna'},
        {title:'Cross simulator',detail:'Explore parental genotypes and F1/F2 outcomes',page:'simulator'},
        {title:'Meiosis',detail:'Follow chromosome separation and gamete formation',page:'meiosis'}
      ].filter(x=>`${x.title} ${x.detail}`.toLowerCase().includes(q)).map(x=>({...x,section:'Learning tool'}))
    ];
    return matches.slice(0,7);
  }, [query]);
  const choose = result => { onNavigate(result.page); setQuery(''); setFocused(false); };
  return <header className="topbar">
    <button className="mobile-menu icon-button" aria-label="Toggle navigation" onClick={onMenu}>{mobileOpen ? <X size={19}/> : <Menu size={19}/>}</button>
    <div className="breadcrumbs"><span>GENOSCOPE</span><i>/</i><b>{pageTitles[page][0]}</b></div>
    <div className="topbar-right">
      <div className="searchbox-wrap">
        <div className="searchbox"><Search size={15}/><input value={query} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)} onChange={e=>setQuery(e.target.value)} placeholder="Search concepts, terms, organisms…" aria-label="Search all GenoScope content" onKeyDown={e=>{if(e.key==='Enter'&&results[0])choose(results[0]);if(e.key==='Escape')setFocused(false);}}/><kbd>↵</kbd>{query&&<button className="search-clear" aria-label="Clear search" onClick={()=>setQuery('')}><X size={13}/></button>}</div>
        {focused&&query.trim()&&<div className="search-results">{results.length?results.map((r,i)=><button key={`${r.page}-${r.title}-${i}`} onMouseDown={e=>e.preventDefault()} onClick={()=>choose(r)}><span className="search-result-icon"><Search size={13}/></span><span className="search-result-copy"><b>{r.title}</b><small>{r.detail}</small></span><em>{r.section}</em></button>):<div className="search-no-results">No matches. Try a gene, term or organism name.</div>}</div>}
      </div>
      <div className="avatar-mark" title="Genetics learning studio">G</div>
    </div>
  </header>;
}

function Sidebar({ page, setPage, mobileOpen, setMobileOpen }) {
  return <>
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={()=>setMobileOpen(false)} />}
    <aside className={classNames('sidebar', mobileOpen && 'sidebar-open')}>
      <div className="brand-lockup"><div className="brand-symbol"><Dna size={21}/></div><div><b>genoscope</b><small>GENETICS STUDIO</small></div></div>
      <div className="workspace-tag"><span className="status-dot"/> STUDENT WORKSPACE <ChevronDown size={13}/></div>
      <nav className="side-nav">
        {navGroups.map(group=><div className="nav-group" key={group.label}>
          <p>{group.label}</p>
          {group.items.map(item=>{
            const Icon=item.icon;
            return <button key={item.id} className={classNames('side-link',page===item.id&&'selected')} onClick={()=>{setPage(item.id);setMobileOpen(false);}}><Icon size={17}/><span>{item.label}</span>{page===item.id&&<span className="selected-rail"/>}</button>
          })}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="guide-card"><div className="guide-orbit"><Dna size={20}/></div><b>Keep exploring</b><p>Small experiments make complex ideas easier to understand.</p><button onClick={()=>{setPage('simulator');setMobileOpen(false);}}>Start an experiment <ArrowRight size={14}/></button></div>
        <div className="sidebar-foot"><span>PROJECT · BTS101</span><span>v1.0.0</span></div>
      </div>
    </aside>
  </>;
}

function PageHeading({ page, eyebrow }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow || 'GENOSCOPE LEARNING STUDIO'}</div><h1>{pageTitles[page][0]}</h1><p>{pageTitles[page][1]}</p></div><div className="heading-flourish"><span/><span/><span/><span/><span/><span/><span/></div></div>;
}

function StatCard({ label, value, note, icon: Icon, tone='mint' }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={18}/></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>;
}

function DNAArt({ compact=false, phase=0, puff=0.7, sequence=baseSequence, onMutate }) {
  const pairs = sequence.map((base,i)=>{
    const x=45+i*(compact?22:38);
    const angle=i*.68+phase*Math.PI/180;
    const amp=(compact?19:46)*(0.55+puff*.65);
    return {x,y1:(compact?64:117)+Math.sin(angle)*amp,y2:(compact?64:117)-Math.sin(angle)*amp,base,other:({A:'T',T:'A',G:'C',C:'G'})[base],depth:Math.abs(Math.cos(angle))};
  });
  const width=compact?420:760;
  const height=compact?130:240;
  const points1=pairs.map(p=>`${p.x},${p.y1}`).join(' ');
  const points2=pairs.map(p=>`${p.x},${p.y2}`).join(' ');
  return <svg className={classNames('dna-svg',compact&&'dna-svg-compact')} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Schematic DNA double helix with complementary nucleotide pairs">
    <defs><linearGradient id="strandA" x1="0" x2="1"><stop stopColor="#1f7668"/><stop offset="1" stopColor="#73b7a1"/></linearGradient><linearGradient id="strandB" x1="0" x2="1"><stop stopColor="#e18c68"/><stop offset="1" stopColor="#f2bf8c"/></linearGradient></defs>
    {pairs.map((p,i)=><g key={i} className="base-pair" onClick={()=>onMutate?.(i)} style={{cursor:onMutate?'pointer':'default'}}>
      <line x1={p.x} y1={p.y1} x2={p.x} y2={p.y2} stroke={i>=5&&i<=10&&puff>.65?'#dc8a56':'#b6c8be'} strokeWidth={compact?1.5:2.5} opacity={.45+.5*p.depth} strokeDasharray={i>=5&&i<=10&&puff>.65?'4 3':'none'}/>
      <circle cx={p.x} cy={p.y1} r={compact?7:11} fill="url(#strandA)" stroke="#f7f6f0" strokeWidth="2"/><text x={p.x} y={p.y1+(compact?3:4)} textAnchor="middle" fontSize={compact?7:10} fontWeight="800" fill="white">{p.base}</text>
      <circle cx={p.x} cy={p.y2} r={compact?7:11} fill="url(#strandB)" stroke="#f7f6f0" strokeWidth="2"/><text x={p.x} y={p.y2+(compact?3:4)} textAnchor="middle" fontSize={compact?7:10} fontWeight="800" fill="#4a362a">{p.other}</text>
      {onMutate&&<circle cx={p.x} cy={(p.y1+p.y2)/2} r="14" fill="transparent"/>}
    </g>)}
    <polyline points={points1} fill="none" stroke="url(#strandA)" strokeWidth={compact?3:5} strokeLinecap="round" strokeLinejoin="round"/>
    <polyline points={points2} fill="none" stroke="url(#strandB)" strokeWidth={compact?3:5} strokeLinecap="round" strokeLinejoin="round"/>
    {!compact&&<><text x="18" y="20" className="svg-kicker">5′ → 3′</text><text x="18" y="228" className="svg-kicker">3′ ← 5′</text><text x={width-12} y="22" textAnchor="end" className="svg-kicker">{puff>.65?'OPEN / ACTIVE REGION':'COMPACT REGION'}</text></>}
  </svg>;
}

function Overview({ setPage }) {
  const [activeCard,setActiveCard]=useState(0);
  const paths=[
    {icon:Dna, number:'01',title:'Molecular foundations',desc:'Understand DNA, genes, chromosomes and the code of life.',page:'dna',tag:'DNA STUDIO'},
    {icon:BookOpen,number:'02',title:'Mendelian principles',desc:'Explore segregation, independent assortment and dominance.',page:'theory',tag:'CONCEPT LIBRARY'},
    {icon:Network,number:'03',title:'Chromosome behaviour',desc:'See how meiosis, linkage and crossing over shape inheritance.',page:'meiosis',tag:'MEIOSIS EXPLORER'},
    {icon:FlaskConical,number:'04',title:'Experiment & compare',desc:'Change parent genotypes and analyse expected outcomes.',page:'simulator',tag:'CROSS SIMULATOR'}
  ];
  return <>
    <section className="hero-panel">
      <div className="hero-copy"><div className="hero-label"><span/> INTERACTIVE GENETICS PROJECT <span className="hero-label-line"/></div><h2>Life is written in a code.<br/><em>Let's learn to read it.</em></h2><p>A hands-on field guide to Mendelian genetics, DNA structure and the mechanisms that pass traits from one generation to the next.</p><div className="hero-actions"><button className="btn-primary" onClick={()=>setPage('simulator')}>Explore the simulator <ArrowRight size={16}/></button><button className="btn-quiet" onClick={()=>setPage('theory')}>Browse concepts <BookOpen size={15}/></button></div><div className="hero-footnote"><ShieldCheck size={14}/> Built for learning · Illustrative models, transparent assumptions</div></div>
      <div className="hero-visual"><div className="hero-visual-top"><span>MOLECULAR VIEW / 01</span><span className="live-dot">INTERACTIVE</span></div><div className="hero-dna"><DNAArt compact/></div><div className="hero-visual-bottom"><span>COMPLEMENTARY BASE PAIRS</span><span>A · T &nbsp; / &nbsp; G · C</span></div><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/></div>
      <div className="hero-index">01<span>/</span>08</div>
    </section>
    <div className="stats-grid">
      <StatCard label="Model organisms" value="06" note="Across plants & animals" icon={Sprout} tone="mint"/>
      <StatCard label="Core concepts" value="07" note="From Mendel to polygenic traits" icon={BookOpen} tone="peach"/>
      <StatCard label="Interactive labs" value="03" note="Experiment with live controls" icon={Activity} tone="blue"/>
      <StatCard label="Learning approach" value="Visual" note="Concepts explained with examples" icon={Sparkles} tone="yellow"/>
    </div>
    <section className="section-block"><div className="section-title-row"><div><div className="eyebrow">A GUIDED JOURNEY</div><h2>Start with the building blocks</h2><p>Follow the path from molecular structure to inheritance patterns.</p></div><span className="section-count">04 LEARNING PATHS</span></div>
      <div className="learning-path-grid">{paths.map((item,i)=>{const Icon=item.icon;return <motion.button whileHover={{y:-5}} whileTap={{scale:.985}} className="learning-path-card" key={item.number} onClick={()=>setPage(item.page)} onMouseEnter={()=>setActiveCard(i)}><div className="path-top"><span className="path-number">{item.number}</span><span className="path-icon"><Icon size={18}/></span></div><h3>{item.title}</h3><p>{item.desc}</p><div className="path-bottom"><span>{item.tag}</span><span className="path-arrow"><ArrowUpRightIcon/></span></div></motion.button>;})}</div>
    </section>
    <section className="feature-grid"><div className="feature-card dna-feature"><div className="feature-meta"><span>MOLECULAR LAB</span><span>LIVE DIAGRAM</span></div><h3>Explore the double helix</h3><p>Rotate the structure, adjust chromatin openness and change a nucleotide pair to see its complement update.</p><div className="feature-dna-art"><DNAArt compact/></div><button onClick={()=>setPage('dna')}>Open DNA studio <ArrowRight size={15}/></button></div><div className="feature-card note-feature"><div className="feature-meta"><span>FIELD NOTE / 02</span><span>THE BIG IDEA</span></div><div className="note-mark">“</div><h3>Genes are not destiny in isolation.</h3><p>Phenotypes emerge through the interaction of genetic information, gene regulation, development and environment.</p><div className="note-signature"><span className="signature-line"/> GENETICS, IN CONTEXT</div><button onClick={()=>setPage('theory')}>Explore the concepts <ArrowRight size={15}/></button></div></section>
  </>;
}

function ArrowUpRightIcon(){return <ArrowDownRight size={16} style={{transform:'rotate(-135deg)'}}/>;}

function parseGenotype(value){return value.split('/');}
function canonical(a,b){
  const sort=(x,y)=>{const ax=x.replace('+','');const ay=y.replace('+','');if(ax.toLowerCase()===ay.toLowerCase())return x.localeCompare(y);const upperX=ax===ax.toUpperCase(),upperY=ay===ay.toUpperCase();return upperX===upperY?x.localeCompare(y):upperX?-1:1;};
  return [a,b].sort(sort).join('/');
}
function getGametes(geno1,geno2,recomb){
  const a=parseGenotype(geno1), b=parseGenotype(geno2); const options=[
    {a:a[0],b:b[0],p:(1-recomb)/2}, {a:a[1],b:b[1],p:(1-recomb)/2},
    {a:a[0],b:b[1],p:recomb/2}, {a:a[1],b:b[0],p:recomb/2}
  ];
  const map=new Map(); options.forEach(o=>{const key=`${o.a}|${o.b}`;map.set(key,(map.get(key)||0)+o.p);});
  return [...map.entries()].map(([key,p])=>{const [a,b]=key.split('|');return {a,b,p};});
}
function phenotypeFor(org,g1,g2,puff1,puff2){
  const has=(g,allele)=>g.split('/').includes(allele);
  if(org.id==='pea') return `${has(g1,'R')?'Round':'Wrinkled'} · ${has(g2,'Y')?'Yellow':'Green'}`;
  if(org.id==='mouse') return g2==='c/c'?'Albino coat':(has(g1,'A')?'Agouti coat':'Black coat');
  if(org.id==='drosophila') return `${has(g1,'Y+')?(puff1<.3?'Muted tan':'Tan'):'Yellow'} body · ${has(g2,'W+')?(puff2<.3?'Muted red':'Red'):'White'} eyes`;
  if(org.id==='human') {const alleles=g1.split('/');const blood=alleles.includes('IA')&&alleles.includes('IB')?'AB':alleles.includes('IA')?'A':alleles.includes('IB')?'B':'O';return `${blood} blood-group genotype · inherited variation`;}
  if(org.id==='zebrafish') return `${has(g1,'+')?'Dark':'Golden'} pigment · ${has(g2,'Lof')?'Long':'Typical'} fins`;
  return `${has(g1,'GL1')?'Trichomes':'Fewer trichomes'} · ${has(g2,'FRI')?'FRI present':'fri variant'}`;
}
function crossGenotypes(parentA,parentB,org,recomb,puff1,puff2){
  const gamA=getGametes(parentA.g1,parentA.g2,recomb),gamB=getGametes(parentB.g1,parentB.g2,recomb);const states=new Map();
  gamA.forEach(a=>gamB.forEach(b=>{const g1=canonical(a.a,b.a),g2=canonical(a.b,b.b);const key=`${g1}__${g2}`;const probability=a.p*b.p;const old=states.get(key)||{g1,g2,p:0};old.p+=probability;states.set(key,old);}));
  const list=[...states.values()];const phenos={};list.forEach(s=>{const ph=phenotypeFor(org,s.g1,s.g2,puff1,puff2);phenos[ph]=(phenos[ph]||0)+s.p;});
  return {states:list,phenos,gamA,gamB};
}
function runCross(org,p1,p2,recomb,puff1,puff2){
  const f1=crossGenotypes(p1,p2,org,recomb,puff1,puff2);const f2Map=new Map();
  f1.states.forEach(a=>f1.states.forEach(b=>{
    const pair=crossGenotypes({g1:a.g1,g2:a.g2},{g1:b.g1,g2:b.g2},org,recomb,puff1,puff2);
    pair.states.forEach(s=>{const key=`${s.g1}__${s.g2}`;const item=f2Map.get(key)||{g1:s.g1,g2:s.g2,p:0};item.p+=a.p*b.p*s.p;f2Map.set(key,item);});
  }));
  const f2States=[...f2Map.values()];const f2Phenotypes={};f2States.forEach(s=>{const ph=phenotypeFor(org,s.g1,s.g2,puff1,puff2);f2Phenotypes[ph]=(f2Phenotypes[ph]||0)+s.p;});
  const simplify=map=>Object.entries(map).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k}: ${(v*100).toFixed(1)}%`);
  return {f1:{states:f1.states,phenotypes:f1.phenos,gametes:f1.gamA,summary:simplify(f1.phenos)},f2:{states:f2States,phenotypes:f2Phenotypes,summary:simplify(f2Phenotypes)}};
}

function SelectField({label,value,onChange,options}){return <label className="field"><span>{label}</span><div className="select-wrap"><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o} value={o}>{o}</option>)}</select><ChevronDown size={15}/></div></label>;}
function RangeControl({label,value,onChange,min=0,max=1,step=.01,format=v=>v.toFixed(2),hint}){return <div className="range-control"><div className="range-head"><label>{label}</label><strong>{format(value)}</strong></div><input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/>{hint&&<div className="range-hint">{hint}</div>}</div>;}

function CrossSimulator({initialOrg='pea'}){
  const [orgId,setOrgId]=useState(initialOrg);const org=organisms.find(o=>o.id===orgId);
  const [p1,setP1]=useState({g1:'R/r',g2:'Y/y'});const [p2,setP2]=useState({g1:'R/r',g2:'Y/y'});
  const [recomb,setRecomb]=useState(.5);const [puff1,setPuff1]=useState(.9);const [puff2,setPuff2]=useState(.9);const [showResults,setShowResults]=useState(true);
  useEffect(()=>{setP1({g1:org.defaults[0].join('/'),g2:org.defaults[1].join('/')});setP2({g1:org.defaults[0].join('/'),g2:org.defaults[1].join('/')});setRecomb(org.id==='drosophila'?.015:.5);setShowResults(true);},[orgId]);
  const result=useMemo(()=>runCross(org,p1,p2,recomb,puff1,puff2),[org,p1,p2,recomb,puff1,puff2]);
  const optionsFor=(locus)=>{const [a,b]=org.genes[locus];return [`${a}/${a}`,`${a}/${b}`,`${b}/${b}`];};
  const updateParent=(which,field,value)=>which==='p1'?setP1(v=>({...v,[field]:value})):setP2(v=>({...v,[field]:value}));
  const reset=()=>{setP1({g1:org.defaults[0].join('/'),g2:org.defaults[1].join('/')});setP2({g1:org.defaults[0].join('/'),g2:org.defaults[1].join('/')});setRecomb(org.id==='drosophila'?.015:.5);setPuff1(.9);setPuff2(.9);};
  return <>
    <PageHeading page="simulator" eyebrow="VIRTUAL EXPERIMENT / 01"/>
    <div className="preset-row"><div className="preset-intro"><Sparkles size={16}/><span>QUICK START</span></div><button onClick={()=>{setOrgId('pea');}}>Pea · 9:3:3:1</button><button onClick={()=>{setOrgId('mouse');}}>Mouse · epistasis</button><button onClick={()=>{setOrgId('drosophila');}}>Fruit fly · linked genes</button><button className="reset-preset" onClick={reset}><RotateCcw size={13}/> Reset</button></div>
    <div className="sim-layout">
      <div className="sim-controls">
        <div className="panel-head"><div><div className="eyebrow">SET UP YOUR CROSS</div><h2>Parent configuration</h2></div><span className="step-pill">01 / 03</span></div>
        <label className="field"><span>Model organism</span><div className="select-wrap"><select value={orgId} onChange={e=>setOrgId(e.target.value)}>{organisms.map(o=><option value={o.id} key={o.id}>{o.name}</option>)}</select><ChevronDown size={15}/></div></label>
        <div className="organism-mini"><span className="species-icon">{org.icon}</span><div><b>{org.common}</b><small>{org.chromosome} · {org.system}</small></div></div>
        <div className="parent-card"><div className="parent-title"><span className="parent-avatar parent-one">P1</span><div><b>Parent 1</b><small>First parent / gamete source A</small></div></div><SelectField label={org.loci[0]} value={p1.g1} onChange={v=>updateParent('p1','g1',v)} options={optionsFor(0)}/><SelectField label={org.loci[1]} value={p1.g2} onChange={v=>updateParent('p1','g2',v)} options={optionsFor(1)}/></div>
        <div className="parent-card"><div className="parent-title"><span className="parent-avatar parent-two">P2</span><div><b>Parent 2</b><small>Second parent / gamete source B</small></div></div><SelectField label={org.loci[0]} value={p2.g1} onChange={v=>updateParent('p2','g1',v)} options={optionsFor(0)}/><SelectField label={org.loci[1]} value={p2.g2} onChange={v=>updateParent('p2','g2',v)} options={optionsFor(1)}/></div>
        <div className="panel-divider"/><div className="panel-head small-head"><div><div className="eyebrow">MODEL PARAMETERS</div><h3>Inheritance settings</h3></div><Settings2 size={17}/></div>
        <RangeControl label="Recombination fraction" value={recomb} onChange={setRecomb} max={.5} format={v=>`${(v*100).toFixed(1)}%`} hint="0% = no recombinant gametes · 50% = independent assortment"/>
        <RangeControl label="Locus 1 expression score" value={puff1} onChange={setPuff1} min={.05} format={v=>v.toFixed(2)} hint="A teaching control used in the fruit-fly demonstration only."/>
        <RangeControl label="Locus 2 expression score" value={puff2} onChange={setPuff2} min={.05} format={v=>v.toFixed(2)}/>
        <button className="btn-primary full-btn" onClick={()=>setShowResults(true)}>Update predictions <ArrowRight size={16}/></button>
        <p className="model-disclaimer"><ShieldCheck size={13}/> Probability-based teaching model. It does not use a trained ML model or represent measured biological data.</p>
      </div>
      <div className="sim-results">
        <div className="result-banner"><div><div className="eyebrow">LIVE PROBABILITY OUTPUT</div><h2>From parents to offspring</h2><p>Expected distributions under the selected two-locus assumptions.</p></div><div className="result-badge"><Activity size={14}/> MODEL READY</div></div>
        <div className="generation-grid"><GenerationCard title="F1 generation" subtitle="P1 × P2" data={result.f1} primary/><GenerationCard title="F2 generation" subtitle="F1 × F1" data={result.f2}/></div>
        <div className="panel results-table-panel"><div className="panel-head"><div><div className="eyebrow">PARENT 1 GAMETE DISTRIBUTION</div><h3>Possible allele combinations</h3></div><span className="mini-tag">RECOMBINATION-AWARE</span></div><div className="gamete-grid">{result.f1.gametes.map((g,i)=><div className="gamete-chip" key={i}><span className="gamete-mark">{g.a}<i>{g.b}</i></span><div><b>{g.a} · {g.b}</b><small>{(g.p*100).toFixed(1)}% probability</small></div><div className="gamete-track"><i style={{width:`${g.p*100}%`}}/></div></div>)}</div></div>
        <div className="panel results-table-panel"><div className="panel-head"><div><div className="eyebrow">PHENOTYPE DISTRIBUTION</div><h3>What might the offspring look like?</h3></div><span className="mini-tag">F2 EXPECTED SHARE</span></div><DistributionBars data={result.f2.phenotypes}/></div>
        <div className="science-note"><div className="note-icon"><CircleHelp size={17}/></div><div><b>Interpret the result carefully</b><p>{org.example} The generic simulator assumes a coupling-phase arrangement for linked heterozygous loci. Real sex-linked systems, multiallelic loci and complex traits need more specialised models.</p></div></div>
      </div>
    </div>
  </>;
}
function GenerationCard({title,subtitle,data,primary}){
  const entries=Object.entries(data.phenotypes).sort((a,b)=>b[1]-a[1]);return <div className={classNames('generation-card',primary&&'generation-primary')}><div className="generation-head"><div><span>{subtitle}</span><h3>{title}</h3></div><div className="generation-icon">{primary?'F1':'F2'}</div></div><div className="generation-total"><strong>{entries.length}</strong><span>predicted phenotype<br/>groups</span></div><div className="compact-dist">{entries.slice(0,3).map(([name,p],i)=><div key={name}><span className="dist-name">{name}</span><div className="micro-track"><i style={{width:`${p*100}%`}}/></div><b>{(p*100).toFixed(1)}%</b></div>)}</div></div>;
}
function DistributionBars({data}){const items=Object.entries(data).sort((a,b)=>b[1]-a[1]);return <div className="distribution-list">{items.map(([name,p],i)=><div className="distribution-item" key={name}><div className="distribution-label"><span className={`legend-dot dot-${i%4}`}/><span>{name}</span><b>{(p*100).toFixed(1)}%</b></div><div className="distribution-track"><i className={`fill-${i%4}`} style={{width:`${p*100}%`}}/></div></div>)}</div>;}

function DNALab(){
  const [orgId,setOrgId]=useState('drosophila');const [sequence,setSequence]=useState(baseSequence);const [phase,setPhase]=useState(0);const [puff,setPuff]=useState(.78);const [locusA,setLocusA]=useState(250);const [locusB,setLocusB]=useState(620);const [dragging,setDragging]=useState(null);const [selectedBase,setSelectedBase]=useState(6);const svgRef=useRef(null);
  const org=organisms.find(o=>o.id===orgId);const complement=({A:'T',T:'A',G:'C',C:'G'});
  useEffect(()=>{setSequence([...baseSequence]);},[orgId]);
  const mutate=i=>{setSelectedBase(i);setSequence(s=>s.map((b,j)=>j===i?({A:'T',T:'G',G:'C',C:'A'})[b]:b));};
  const distance=Math.abs(locusB-locusA)/10;const theta=.5*(1-Math.exp(-2*(distance/100)));const parent=(1-theta)*50, recombinant=theta*50;
  const updateLocus=(e)=>{if(!dragging||!svgRef.current)return;const rect=svgRef.current.getBoundingClientRect();const x=Math.max(125,Math.min(875,((e.clientX-rect.left)/rect.width)*1000));dragging==='A'?setLocusA(x):setLocusB(x);};
  return <>
    <PageHeading page="dna" eyebrow="INTERACTIVE MOLECULAR LAB / 02"/>
    <div className="dna-lab-grid">
      <section className="panel helix-panel"><div className="panel-head"><div><div className="eyebrow">MOLECULAR STRUCTURE</div><h2>Double helix explorer</h2><p>Change the viewing angle or click a base pair to simulate a sequence substitution.</p></div><span className="mini-tag">DRAG TO ROTATE</span></div>
        <div className="helix-stage" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDragging('helix');}} onPointerMove={e=>{if(dragging==='helix')setPhase(v=>(v+(e.movementX*.75)+360)%360);}} onPointerUp={()=>setDragging(null)} onPointerCancel={()=>setDragging(null)}><DNAArt phase={phase} puff={puff} sequence={sequence} onMutate={mutate}/><div className="helix-hint"><MousePointer2 size={13}/> Drag anywhere to rotate · Click a rung to change a base</div></div>
        <div className="lab-control-grid"><RangeControl label="Helix rotation" value={phase} onChange={setPhase} min={0} max={360} step={1} format={v=>`${Math.round(v)}°`}/><RangeControl label="Chromatin openness" value={puff} onChange={setPuff} min={.1} max={1} step={.05} format={v=>v<.35?'Condensed':v>.65?'Open':'Partially open'}/></div>
        <div className="sequence-inspector"><div><span className="eyebrow">SELECTED NUCLEOTIDE</span><b>Pair {String(selectedBase+1).padStart(2,'0')} · {sequence[selectedBase]}–{complement[sequence[selectedBase]]}</b><small>Complementary base pairing keeps the two DNA strands aligned.</small></div><button className="btn-outline" onClick={()=>{setSequence([...baseSequence]);setSelectedBase(0);}}>Restore sequence <RotateCcw size={14}/></button></div>
      </section>
      <aside className="panel base-info-panel"><div className="eyebrow">BASE PAIRING KEY</div><h3>Four letters.<br/>One information system.</h3><p>DNA is made from nucleotides. The bases pair specifically across the two strands.</p><div className="base-key"><div className="base-key-row"><b className="base-a">A</b><span>Adenine</span><i>··</i><b className="base-t">T</b><span>Thymine</span></div><div className="base-key-row"><b className="base-g">G</b><span>Guanine</span><i>···</i><b className="base-c">C</b><span>Cytosine</span></div></div><div className="pair-fact"><strong>2</strong><div><b>A–T hydrogen bonds</b><small>Two bonds hold this pair together.</small></div></div><div className="pair-fact"><strong>3</strong><div><b>G–C hydrogen bonds</b><small>Three bonds hold this pair together.</small></div></div><div className="tiny-warning"><Zap size={14}/> The sequence shown is illustrative, not a reference genome sequence.</div></aside>
    </div>
    <section className="panel chromosome-panel"><div className="panel-head"><div><div className="eyebrow">CHROMOSOME MAPPING / 03</div><h2>Move genes along a chromosome</h2><p>Drag either marker to change the map distance and expected recombination fraction.</p></div><span className="mini-tag">POINTER-DRAGGABLE LOCI</span></div>
      <div className="organism-select-inline"><span>Organism context</span><div className="select-wrap"><select value={orgId} onChange={e=>setOrgId(e.target.value)}>{organisms.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select><ChevronDown size={15}/></div><span className="org-loci-hint">{org.loci.join(' · ')}</span></div>
      <svg ref={svgRef} className="chromosome-svg" viewBox="0 0 1000 190" onPointerMove={updateLocus} onPointerUp={()=>setDragging(null)} onPointerCancel={()=>setDragging(null)}>
        <defs><linearGradient id="chromA"><stop stopColor="#d7e9df"/><stop offset="1" stopColor="#9ec7b5"/></linearGradient></defs>
        <rect x="100" y="77" width="800" height="25" rx="13" fill="url(#chromA)" stroke="#6a9c89" strokeWidth="1.5"/><rect x="100" y="114" width="800" height="25" rx="13" fill="#f3d2bd" stroke="#d99b79" strokeWidth="1.5"/>
        {Array.from({length:31},(_,i)=><g key={i}><line x1={120+i*25} y1="78" x2={120+i*25} y2="101" stroke="#5f927e" strokeWidth="2" opacity=".55"/><line x1={120+i*25} y1="115" x2={120+i*25} y2="138" stroke="#cb8b6d" strokeWidth="2" opacity=".55"/></g>)}
        <path d={`M ${Math.min(locusA,locusB)} 70 Q ${(locusA+locusB)/2} 20 ${Math.max(locusA,locusB)} 70`} fill="none" stroke="#da916d" strokeDasharray="5 5" strokeWidth="2"/><text x={(locusA+locusB)/2} y="24" textAnchor="middle" className="map-svg-label">{distance.toFixed(1)} cM apart</text>
        {[{x:locusA,name:'A',label:org.loci[0]},{x:locusB,name:'B',label:org.loci[1]}].map((l,i)=><g key={l.name} className="locus-handle" onPointerDown={e=>{e.stopPropagation();e.currentTarget.ownerSVGElement.setPointerCapture(e.pointerId);setDragging(l.name);}}><line x1={l.x} y1="54" x2={l.x} y2="154" stroke={i?'#d9855f':'#287969'} strokeWidth="3"/><circle cx={l.x} cy="89" r="17" fill={i?'#d9855f':'#287969'} stroke="white" strokeWidth="3"/><text x={l.x} y="94" textAnchor="middle" fill="white" fontSize="12" fontWeight="800">{l.name}</text><text x={l.x} y="173" textAnchor="middle" className="map-svg-label">{l.name} · {l.label.split('·')[0].trim()}</text></g>)}
        <text x="100" y="158" className="map-svg-small">LEFT END</text><text x="900" y="158" textAnchor="end" className="map-svg-small">RIGHT END</text>
      </svg>
      <div className="map-metrics"><div><span>MAP DISTANCE</span><b>{distance.toFixed(1)} <small>cM</small></b></div><div><span>HALDANE ESTIMATE</span><b>{(theta*100).toFixed(2)}<small>%</small></b></div><div><span>PARENTAL GAMETES</span><b>{parent.toFixed(1)}<small>% each</small></b></div><div><span>RECOMBINANTS</span><b>{recombinant.toFixed(1)}<small>% each</small></b></div></div>
      <div className="map-footnote"><CircleHelp size={14}/> Haldane's mapping function assumes no crossover interference: θ = ½(1 − e<sup>−2d</sup>), where d is map distance in Morgans. For short intervals, 1 cM is approximately 1% recombination.</div>
    </section>
  </>;
}

const meiosisStages=[
  {name:'Interphase',phase:'Before division',copy:'The cell grows and replicates its DNA. Each chromosome now consists of two sister chromatids joined at the centromere.',detail:'DNA replication produces sister chromatids. The cell remains diploid (2n) at this point.',note:'DNA is copied once before meiosis begins.'},
  {name:'Prophase I',phase:'Pairing & recombination',copy:'Homologous chromosomes pair along their lengths. Non-sister chromatids can exchange corresponding DNA segments at crossover points.',detail:'Synapsis forms a paired structure called a bivalent (or tetrad). Crossing over creates recombinant chromatids.',note:'Crossing over reshuffles linked alleles.'},
  {name:'Metaphase I → Anaphase I',phase:'Homologues separate',copy:'Homologous pairs align at the cell equator. Their orientation is independent, then homologous chromosomes move to opposite poles.',detail:'This is the reductional division: homologous chromosomes separate, reducing the chromosome set from diploid to haploid.',note:'Independent orientation contributes to variation.'},
  {name:'Meiosis II',phase:'Sister chromatids separate',copy:'The chromosomes align again and sister chromatids separate, producing four haploid cells with different combinations of genetic material.',detail:'Meiosis II resembles mitosis, but starts with haploid cells whose chromosomes still have two sister chromatids.',note:'One diploid starting cell yields four haploid products.'}
];
function Meiosis({}){
  const [stage,setStage]=useState(0);const [playing,setPlaying]=useState(false);
  useEffect(()=>{if(!playing)return;const t=setInterval(()=>setStage(v=>{if(v===3){setPlaying(false);return 3;}return v+1;}),2200);return()=>clearInterval(t);},[playing]);
  const next=()=>{setStage(v=>Math.min(3,v+1));setPlaying(false);};const prev=()=>{setStage(v=>Math.max(0,v-1));setPlaying(false);};
  return <>
    <PageHeading page="meiosis" eyebrow="CELL DIVISION / 04"/>
    <div className="meiosis-hero"><div><div className="eyebrow">THE SOURCE OF GAMETE DIVERSITY</div><h2>One division sequence.<br/><em>Four unique outcomes.</em></h2><p>Meiosis halves chromosome number and reshuffles genetic information. Step through the stages and watch the chromosome set change.</p><div className="meiosis-hero-facts"><span><b>1</b> DNA replication</span><span><b>2</b> Nuclear divisions</span><span><b>4</b> Haploid products</span></div></div><div className="meiosis-hero-art"><MeiosisCells stage={stage} key={stage}/><span>SCHEMATIC CHROMOSOME VIEW</span></div></div>
    <section className="panel stage-panel"><div className="stage-tabs">{meiosisStages.map((s,i)=><button key={s.name} className={stage===i?'active':''} onClick={()=>{setStage(i);setPlaying(false);}}><span>{String(i+1).padStart(2,'0')}</span>{s.name}</button>)}</div><div className="stage-body"><div className="stage-diagram"><MeiosisCells stage={stage} key={stage}/><div className="stage-legend"><span><i className="maternal"/> Maternal homolog</span><span><i className="paternal"/> Paternal homolog</span><span><i className="recombined"/> Recombinant segment</span></div></div><div className="stage-copy"><div className="eyebrow">{meiosisStages[stage].phase.toUpperCase()}</div><h2>{meiosisStages[stage].name}</h2><p>{meiosisStages[stage].copy}</p><div className="stage-detail"><b>What is happening?</b><p>{meiosisStages[stage].detail}</p></div><div className="stage-note"><Sparkles size={15}/>{meiosisStages[stage].note}</div><div className="stage-actions"><button className="btn-outline" onClick={prev} disabled={stage===0}><ArrowLeft size={15}/> Previous</button><button className="btn-primary" onClick={next} disabled={stage===3}>Next stage <ArrowRight size={15}/></button><button className={classNames('play-button',playing&&'is-playing')} onClick={()=>{if(stage===3)setStage(0);setPlaying(v=>!v);}}>{playing?'Pause':<><Play size={14}/> Auto play</>}</button></div></div></div></section>
    <div className="meiosis-bottom-grid"><div className="panel"><div className="eyebrow">TWO DIVISIONS</div><h3>Meiosis I vs Meiosis II</h3><div className="comparison-table"><div><b>Meiosis I</b><span>Homologous chromosomes separate</span><strong>2n → n</strong></div><div><b>Meiosis II</b><span>Sister chromatids separate</span><strong>n → n</strong></div></div></div><div className="panel variation-panel"><div className="eyebrow">WHY IT MATTERS</div><h3>Three sources of variation</h3><div className="variation-list"><span><i>01</i> Crossing over</span><span><i>02</i> Independent assortment</span><span><i>03</i> Random fertilisation</span></div></div></div>
  </>;
}
function MeiosisCells({stage}){
  const Chrom=(props)=><g {...props}><path d="M0 0 C-8 14 -8 27 0 40 C8 27 8 14 0 0" fill="none" stroke={props.color||'#277d6c'} strokeWidth="7" strokeLinecap="round"/><path d="M0 0 C8 14 8 27 0 40 C-8 27 -8 14 0 0" fill="none" stroke={props.second||'#de9876'} strokeWidth="7" strokeLinecap="round"/></g>;
  if(stage===0)return <svg viewBox="0 0 440 245" className="meiosis-svg"><circle cx="220" cy="120" r="88" fill="#edf4ec" stroke="#9ab9a5" strokeWidth="2"/><circle cx="220" cy="120" r="67" fill="none" stroke="#c0d5c8" strokeDasharray="4 5"/><g transform="translate(178 82)"><Chrom/></g><g transform="translate(255 82)" opacity=".85"><Chrom color="#de9876" second="#277d6c"/></g><g transform="translate(178 132)"><Chrom/></g><g transform="translate(255 132)" opacity=".85"><Chrom color="#de9876" second="#277d6c"/></g><text x="220" y="226" textAnchor="middle" className="cell-svg-label">DIPLOID CELL · DNA REPLICATED</text></svg>;
  if(stage===1)return <svg viewBox="0 0 440 245" className="meiosis-svg"><circle cx="220" cy="120" r="88" fill="#edf4ec" stroke="#9ab9a5" strokeWidth="2"/><g transform="translate(183 91)"><Chrom/></g><g transform="translate(217 91)"><Chrom color="#de9876" second="#277d6c"/></g><g transform="translate(183 134)"><Chrom/></g><g transform="translate(217 134)"><Chrom color="#de9876" second="#277d6c"/></g><path d="M196 107 Q205 115 213 105" stroke="#d57c57" strokeWidth="8" fill="none" strokeLinecap="round"/><path d="M192 150 Q201 158 212 148" stroke="#d57c57" strokeWidth="8" fill="none" strokeLinecap="round"/><text x="220" y="226" textAnchor="middle" className="cell-svg-label">HOMOLOGOUS PAIRING · CROSSING OVER</text></svg>;
  if(stage===2)return <svg viewBox="0 0 440 245" className="meiosis-svg"><path d="M130 37 Q220 0 310 37 L310 202 Q220 240 130 202 Z" fill="#edf4ec" stroke="#9ab9a5" strokeWidth="2"/><path d="M220 37 V202" stroke="#b0cbbc" strokeDasharray="4 4"/><g transform="translate(160 92)"><path d="M-3 0 Q-13 20 -3 40" fill="none" stroke="#277d6c" strokeWidth="8" strokeLinecap="round"/><path d="M3 0 Q13 20 3 40" fill="none" stroke="#277d6c" strokeWidth="8" strokeLinecap="round"/></g><g transform="translate(280 92)"><path d="M-3 0 Q-13 20 -3 40" fill="none" stroke="#de9876" strokeWidth="8" strokeLinecap="round"/><path d="M3 0 Q13 20 3 40" fill="none" stroke="#de9876" strokeWidth="8" strokeLinecap="round"/></g><path d="M190 114 H145 M250 114 H295" stroke="#89a995" strokeWidth="2" strokeDasharray="4 4"/><text x="220" y="226" textAnchor="middle" className="cell-svg-label">HOMOLOGUES MOVE TO OPPOSITE POLES</text></svg>;
  return <svg viewBox="0 0 440 245" className="meiosis-svg"><g>{[[120,80],[320,80],[120,162],[320,162]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="42" fill="#edf4ec" stroke="#9ab9a5" strokeWidth="2"/><path d={`M${x-8} ${y-16} q-12 18 0 36`} stroke={i%2?'#de9876':'#277d6c'} strokeWidth="6" fill="none" strokeLinecap="round"/><path d={`M${x+8} ${y-16} q12 18 0 36`} stroke={i%2?'#277d6c':'#de9876'} strokeWidth="6" fill="none" strokeLinecap="round"/></g>)}</g><text x="220" y="238" textAnchor="middle" className="cell-svg-label">FOUR HAPLOID PRODUCTS</text></svg>;
}

function TheoryLibrary(){
  const [active,setActive]=useState('segregation');const [filter,setFilter]=useState('All');const current=theory.find(t=>t.id===active);
  const categories=['All',...new Set(theory.map(t=>t.category))];const visible=theory.filter(t=>filter==='All'||t.category===filter);
  return <>
    <PageHeading page="theory" eyebrow="THEORY, MADE VISUAL / 05"/>
    <div className="theory-layout"><aside className="theory-sidebar"><div className="eyebrow">CONCEPT INDEX</div><h3>Core ideas</h3><div className="theory-filter">{categories.map(c=><button key={c} className={filter===c?'active':''} onClick={()=>{setFilter(c);const match=theory.find(t=>c==='All'||t.category===c);if(match)setActive(match.id);}}>{c}</button>)}</div><div className="theory-list">{visible.map((t,i)=><button key={t.id} className={active===t.id?'active':''} onClick={()=>setActive(t.id)}><span>{String(theory.findIndex(x=>x.id===t.id)+1).padStart(2,'0')}</span><div><b>{t.title}</b><small>{t.category}</small></div><ArrowRight size={14}/></button>)}</div></aside><article className="theory-article" key={current.id}><div className="theory-article-top"><span className="concept-number">CONCEPT {String(theory.findIndex(t=>t.id===current.id)+1).padStart(2,'0')}</span><span className={`concept-category ${current.accent}`}>{current.category}</span></div><h2>{current.title}</h2><p className="theory-summary">{current.summary}</p><div className="theory-artwork">{current.id==='segregation'?<AlleleSplitDiagram/>:current.id==='assortment'?<AssortmentDiagram/>:current.id==='linkage'?<LinkageDiagram/>:current.id==='epistasis'?<EpistasisDiagram/>:current.id==='dominance'?<CodominanceDiagram/>:<PolygenicDiagram/>}</div><div className="theory-section-copy"><h3>The mechanism</h3><p>{current.body}</p></div><div className="example-box"><div className="example-icon"><Sparkles size={16}/></div><div><span>WORKED EXAMPLE</span><p>{current.example}</p></div></div><div className="formula-panel"><span>KEY RELATIONSHIP</span><strong>{current.formula}</strong></div><div className="article-pagination"><button onClick={()=>setActive(theory[Math.max(0,theory.findIndex(t=>t.id===active)-1)].id)} disabled={theory[0].id===active}><ArrowLeft size={14}/> Previous concept</button><button onClick={()=>setActive(theory[Math.min(theory.length-1,theory.findIndex(t=>t.id===active)+1)].id)} disabled={theory[theory.length-1].id===active}>Next concept <ArrowRight size={14}/></button></div></article></div>
  </>;
}
function AlleleSplitDiagram(){return <svg viewBox="0 0 650 215" className="theory-svg"><text x="325" y="25" textAnchor="middle" className="svg-kicker">ALLELE PAIR IN A HETEROZYGOTE</text><rect x="260" y="47" width="130" height="55" rx="14" fill="#e1f0e8" stroke="#75a994"/><text x="325" y="81" textAnchor="middle" className="big-allele">Rr</text><path d="M325 102 V127 M325 127 H170 V148 M325 127 H480 V148" fill="none" stroke="#85a997" strokeWidth="2.5"/><rect x="100" y="148" width="140" height="48" rx="12" fill="#287969"/><rect x="410" y="148" width="140" height="48" rx="12" fill="#d98d69"/><text x="170" y="178" textAnchor="middle" className="white-label">R gamete · ½</text><text x="480" y="178" textAnchor="middle" className="dark-label">r gamete · ½</text></svg>;}
function AssortmentDiagram(){return <svg viewBox="0 0 650 215" className="theory-svg"><text x="325" y="24" textAnchor="middle" className="svg-kicker">TWO UNLINKED LOCI · FOUR GAMETE TYPES</text>{[['R','Y'],['R','y'],['r','Y'],['r','y']].map(([a,b],i)=><g key={i} transform={`translate(${65+i*135},76)`}><rect width="105" height="95" rx="15" fill={i%2?'#fbefe7':'#e8f2eb'} stroke={i%2?'#dba58a':'#9ac2af'}/><circle cx="37" cy="35" r="17" fill="#287969"/><circle cx="70" cy="35" r="17" fill="#dc9876"/><text x="37" y="41" textAnchor="middle" className="white-label">{a}</text><text x="70" y="41" textAnchor="middle" className="dark-label">{b}</text><text x="52" y="76" textAnchor="middle" className="small-dark">25% expected</text></g>)}</svg>;}
function LinkageDiagram(){return <svg viewBox="0 0 650 215" className="theory-svg"><text x="325" y="23" textAnchor="middle" className="svg-kicker">LINKED LOCI ON A HOMOLOGOUS CHROMOSOME PAIR</text><rect x="75" y="62" width="500" height="26" rx="13" fill="#b5d4c2"/><rect x="75" y="118" width="500" height="26" rx="13" fill="#f0c5ad"/><g><line x1="190" y1="48" x2="190" y2="155" stroke="#287969" strokeWidth="3"/><line x1="450" y1="48" x2="450" y2="155" stroke="#d98d69" strokeWidth="3"/><circle cx="190" cy="75" r="13" fill="#287969"/><circle cx="450" cy="75" r="13" fill="#287969"/><circle cx="190" cy="131" r="13" fill="#d98d69"/><circle cx="450" cy="131" r="13" fill="#d98d69"/><text x="190" y="40" textAnchor="middle" className="svg-kicker">A / a</text><text x="450" y="40" textAnchor="middle" className="svg-kicker">B / b</text><path d="M300 70 C330 70 330 130 360 130 M300 130 C330 130 330 70 360 70" stroke="#8c6b56" strokeWidth="4" fill="none" strokeLinecap="round"/><text x="325" y="183" textAnchor="middle" className="small-dark">Crossing over can create recombinant chromatids</text></g></svg>;}
function CodominanceDiagram(){return <svg viewBox="0 0 650 215" className="theory-svg"><text x="325" y="24" textAnchor="middle" className="svg-kicker">BOTH ALLELE PRODUCTS ARE EXPRESSED</text><g><circle cx="210" cy="105" r="48" fill="#e7f0eb" stroke="#83ae99" strokeWidth="2"/><circle cx="440" cy="105" r="48" fill="#fae9df" stroke="#d79a7a" strokeWidth="2"/><text x="210" y="113" textAnchor="middle" className="big-allele">Iᴬ</text><text x="440" y="113" textAnchor="middle" className="big-allele">Iᴮ</text><path d="M264 105 H385" stroke="#8da99a" strokeWidth="2.5"/><path d="M375 97 L386 105 L375 113" fill="none" stroke="#8da99a" strokeWidth="2.5"/><rect x="260" y="156" width="130" height="39" rx="12" fill="#287969"/><text x="325" y="181" textAnchor="middle" className="white-label">AB phenotype</text></g></svg>;}
function EpistasisDiagram(){return <svg viewBox="0 0 650 215" className="theory-svg"><text x="325" y="24" textAnchor="middle" className="svg-kicker">ONE LOCUS CAN MASK THE EFFECT OF ANOTHER</text><rect x="65" y="68" width="150" height="78" rx="14" fill="#e5f0e8" stroke="#91b6a1"/><rect x="250" y="68" width="150" height="78" rx="14" fill="#fae9df" stroke="#dba489"/><rect x="435" y="68" width="150" height="78" rx="14" fill="#ecece4" stroke="#b7b9a7"/><text x="140" y="99" textAnchor="middle" className="svg-kicker">LOCUS A</text><text x="140" y="123" textAnchor="middle" className="big-allele">A / a</text><text x="325" y="99" textAnchor="middle" className="svg-kicker">LOCUS C</text><text x="325" y="123" textAnchor="middle" className="big-allele">c / c</text><text x="510" y="99" textAnchor="middle" className="svg-kicker">PHENOTYPE</text><text x="510" y="123" textAnchor="middle" className="big-allele">No pigment</text><path d="M215 107 H247 M400 107 H432" stroke="#8da99a" strokeWidth="2.5"/><text x="325" y="180" textAnchor="middle" className="small-dark">Recessive epistasis · simplified pigmentation example</text></svg>;}
function PolygenicDiagram(){return <svg viewBox="0 0 650 215" className="theory-svg"><text x="325" y="24" textAnchor="middle" className="svg-kicker">MANY SMALL EFFECTS CAN CREATE CONTINUOUS VARIATION</text><path d="M80 173 C155 173 175 48 325 48 C475 48 495 173 570 173" fill="none" stroke="#287969" strokeWidth="4"/><path d="M80 173 H570" stroke="#a6b9ad" strokeWidth="2"/><g fill="#df9976">{Array.from({length:13},(_,i)=><rect key={i} x={100+i*36} y={172-(i<6?i+1:13-i)*10} width="17" height={(i<6?i+1:13-i)*10} rx="4"/>)}</g><text x="325" y="203" textAnchor="middle" className="small-dark">Illustrative distribution of a quantitative trait</text></svg>;}

function OrganismAtlas({setPage,selectOrganism}){
  const [term,setTerm]=useState('');const [group,setGroup]=useState('All groups');
  const groups=['All groups',...new Set(organisms.map(o=>o.group))];const filtered=organisms.filter(o=>(group==='All groups'||o.group===group)&&`${o.name} ${o.common} ${o.group} ${o.description}`.toLowerCase().includes(term.toLowerCase()));
  return <>
    <PageHeading page="organisms" eyebrow="COMPARATIVE GENETICS / 06"/>
    <div className="atlas-intro"><div><div className="eyebrow">MODEL ORGANISM COLLECTION</div><h2>Different organisms.<br/><em>Different ways to ask.</em></h2><p>Model organisms help researchers investigate biological processes under controlled conditions. Each species offers a different window into genetics.</p></div><div className="atlas-stamp"><span>06</span><small>SPECIES<br/>PROFILES</small><div className="stamp-ring"/></div></div>
    <div className="atlas-toolbar"><div className="atlas-search"><Search size={15}/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Find an organism…"/></div><div className="atlas-filters">{groups.map(g=><button className={group===g?'active':''} key={g} onClick={()=>setGroup(g)}>{g}</button>)}</div></div>
    <div className="organism-grid">{filtered.map((o,i)=><motion.article layout initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className={`organism-card organism-${o.id}`} key={o.id}><div className="organism-card-top"><span className="organism-count">SPECIES / {String(i+1).padStart(2,'0')}</span><span className="organism-group">{o.group}</span></div><div className="organism-illustration"><img src={o.image} alt={`${o.common} (${o.name})`} loading="lazy" referrerPolicy="no-referrer"/><span className="image-caption">{o.common}</span></div><div className="organism-card-copy"><span className="common-name">{o.common.toUpperCase()}</span><h3>{o.name}</h3><p>{o.description}</p><div className="organism-facts"><div><span>CHROMOSOMES</span><b>{o.chromosome}</b></div><div><span>INHERITANCE SYSTEM</span><b>{o.system}</b></div></div><div className="locus-tags">{o.loci.map(l=><span key={l}>{l}</span>)}</div><button className="organism-action" onClick={()=>{selectOrganism(o.id);setPage('simulator');}}>Explore this organism <ArrowRight size={15}/></button></div></motion.article>)}</div>
    {filtered.length===0&&<div className="empty-state"><Search size={22}/><b>No matching organisms</b><span>Try a different name or filter.</span></div>}
    <div className="atlas-footnote"><CircleHelp size={15}/> Chromosome counts and descriptions are high-level educational references. Trait examples are simplified and should not be taken as complete models of each species' genetics.</div>
  </>;
}
const glossaryTerms=[
  ['Allele','An allele is one version of a gene found at a particular position (locus) on a chromosome. People and many other diploid organisms usually carry two alleles for an autosomal gene—one inherited from each parent. Different alleles can produce the same or different effects on a trait.'],
  ['Autosome','An autosome is any chromosome that is not classified as a sex chromosome. In humans, chromosomes 1–22 are autosomes; the X and Y chromosomes are the sex chromosomes. Genes on autosomes are generally inherited by people of all sexes under the same basic rules.'],
  ['Centimorgan (cM)','A centimorgan is a unit used to describe genetic map distance. A distance of 1 cM corresponds to about a 1% recombination frequency for short intervals. The relationship is approximate: recombination frequency cannot exceed 50%, and map distance can exceed 50 cM when multiple crossovers occur.'],
  ['Chromatin','Chromatin is the material that makes up chromosomes: DNA packaged with proteins, especially histones. Its level of packing helps organise the genome and influences which DNA regions are accessible for processes such as transcription, replication and repair.'],
  ['Codominance','Codominance occurs when both alleles in a heterozygote contribute clearly to the phenotype. Neither allele completely masks the other. In the human ABO blood-group system, an IᴬIᴮ genotype produces both A and B antigens on red blood cells, giving blood group AB.'],
  ['Crossing over','Crossing over is the exchange of corresponding DNA segments between non-sister chromatids of a pair of homologous chromosomes during prophase I of meiosis. It can create recombinant chromatids with new allele combinations and contributes to genetic variation.'],
  ['Diploid (2n)','A diploid cell contains two complete sets of chromosomes, usually one set inherited from each parent. Most human body cells are diploid, with 46 chromosomes arranged in 23 pairs. Gametes are normally haploid rather than diploid.'],
  ['Epistasis','Epistasis is an interaction between genes in which the genotype at one locus changes or masks the phenotypic effect of a different locus. For example, in a simplified mouse coat-colour model, a recessive genotype that prevents pigment production can mask the effect of a separate coat-pattern gene.'],
  ['Gamete','A gamete is a reproductive cell—such as an egg or sperm—with one set of chromosomes (haploid). During fertilisation, two gametes fuse and restore the diploid chromosome number in the resulting zygote.'],
  ['Gene','A gene is a region of DNA that contributes to a functional product, such as a protein or a functional RNA. Genes can influence traits, but many characteristics depend on several genes and environmental factors rather than on one gene alone.'],
  ['Genotype','A genotype describes the allele combination an organism carries at one or more genetic loci. For a single gene, examples include RR, Rr and rr. Genotype can influence phenotype, but the relationship may also depend on gene interactions and the environment.'],
  ['Haploid (n)','A haploid cell contains one complete set of chromosomes. In humans, sperm and egg cells are haploid and contain 23 chromosomes. Meiosis reduces the chromosome number from diploid to haploid so fertilisation can restore the usual diploid number.'],
  ['Haplotype','A haplotype is a combination of alleles or genetic markers located on the same chromosome copy and often inherited together. Nearby linked loci are more likely to remain together across generations, although crossing over can separate them.'],
  ['Heterozygous','An organism is heterozygous at a locus when it carries two different alleles, such as Rr. During meiosis, the alleles normally segregate so that each gamete receives one of them. The phenotype depends on the dominance relationship and other genetic or environmental influences.'],
  ['Homozygous','An organism is homozygous at a locus when it carries two copies of the same allele, such as RR or rr. Because both copies are the same, the organism generally produces only one allele type for that locus in its gametes, assuming ordinary segregation.'],
  ['Locus','A locus (plural: loci) is the specific position of a gene, DNA sequence or genetic marker on a chromosome. A gene can have different alleles at the same locus. Locus names help researchers describe and compare where genetic variants are located.'],
  ['Phenotype','A phenotype is an observable or measurable characteristic, such as flower colour, blood group or body size. It results from the interaction of an organism’s genotype with environmental influences and, for many traits, developmental conditions. A phenotype is not always a simple readout of one allele.'],
  ['Recombination fraction (θ)','The recombination fraction is the proportion of gametes or offspring that carry recombinant allele combinations for two loci. It ranges from 0 to 0.5: values near 0 indicate tight linkage, while 0.5 is consistent with independent assortment or genes so far apart that they behave as unlinked.']
];
function Glossary(){const [filter,setFilter]=useState('');const [expanded,setExpanded]=useState('Allele');const terms=glossaryTerms.filter(([term,desc])=>`${term} ${desc}`.toLowerCase().includes(filter.toLowerCase()));return <>
  <PageHeading page="glossary" eyebrow="REFERENCE DESK / 07"/>
  <div className="glossary-hero"><div><div className="eyebrow">YOUR QUICK REFERENCE</div><h2>Genetics has a language.<br/><em>Get comfortable with it.</em></h2><p>Use this glossary to decode the terminology used throughout the interactive lessons and experiments.</p></div><div className="glossary-hero-art"><BookOpen size={75} strokeWidth={1}/><span>A–Z</span></div></div>
  <div className="glossary-layout"><section className="panel glossary-panel"><div className="glossary-top"><div><div className="eyebrow">TERMINOLOGY</div><h3>Genetics glossary <span>{terms.length} terms</span></h3></div><div className="glossary-search"><Search size={14}/><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search a term…"/></div></div><div className="glossary-terms">{terms.map(([term,desc])=><div className={classNames('glossary-term',expanded===term&&'expanded')} key={term}><button onClick={()=>setExpanded(expanded===term?'':term)}><b>{term}</b><span>{expanded===term?'−':'+'}</span></button>{expanded===term&&<p>{desc}</p>}</div>)}</div></section>
    <aside className="method-column"><div className="panel method-panel"><div className="eyebrow">HOW THIS PROJECT WORKS</div><h3>From concept to calculation</h3><div className="method-steps">{[['01','Choose a model','Select an organism and the trait loci used in the example.'],['02','Set parental alleles','Choose genotypes for each of the two illustrative loci.'],['03','Generate gametes','The simulator assigns parental and recombinant probabilities.'],['04','Combine & summarise','It calculates expected F1 and F2 genotype and phenotype distributions.']].map(([n,t,d])=><div key={n}><span>{n}</span><section><b>{t}</b><small>{d}</small></section></div>)}</div></div>
      <div className="method-caution"><ShieldCheck size={17}/><div><b>Scientific transparency</b><p>The current simulator is a client-side probability demonstration. It is not connected to a trained machine-learning model by default. The puffing sliders are illustrative parameters, not measured expression values. For real prediction claims, connect and validate a backend against documented experimental data.</p></div></div>
      <div className="method-panel mini-method"><div className="eyebrow">MODEL ASSUMPTIONS</div><h3>Keep in mind</h3><ul><li>Allele segregation follows the selected genotype inputs.</li><li>Linked loci use a simplified coupling-phase assumption.</li><li>Finite sample sizes vary around expected probabilities.</li><li>Real traits can be polygenic and environment-sensitive.</li></ul></div>
    </aside>
  </div>
</>;}

export default function App(){
  const [page,setPage]=useState(()=>window.location.hash.replace('#','')||'overview');const [mobileOpen,setMobileOpen]=useState(false);const [selectedOrg,setSelectedOrg]=useState('pea');
  useEffect(()=>{if(!pageTitles[page])setPage('overview');},[]);
  useEffect(()=>{window.history.replaceState(null,'',`#${page}`);window.scrollTo({top:0,behavior:'smooth'});},[page]);
  const content={overview:<Overview setPage={setPage}/>,simulator:<CrossSimulator/>,dna:<DNALab/>,meiosis:<Meiosis/>,theory:<TheoryLibrary/>,organisms:<OrganismAtlas setPage={setPage} selectOrganism={setSelectedOrg}/>,glossary:<Glossary/>};
  return <div className="app-shell"><Sidebar page={page} setPage={setPage} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/><div className="main-shell"><Header page={page} onMenu={()=>setMobileOpen(v=>!v)} mobileOpen={mobileOpen} onNavigate={setPage}/><main className="main-content"><AnimatePresence mode="wait"><motion.div key={page} className="page-view" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}} transition={{duration:.24,ease:'easeOut'}}>{page==='simulator'?<CrossSimulator key={selectedOrg} initialOrg={selectedOrg}/>:content[page]||content.overview}</motion.div></AnimatePresence><footer className="app-footer"><span>GENOSCOPE <i>·</i> GENETICS LEARNING STUDIO</span><span>Learn by observing. Understand by experimenting.</span><span>COURSE PROJECT / BTS101</span></footer></main></div></div>;
}
