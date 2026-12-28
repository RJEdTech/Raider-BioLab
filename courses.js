/* Course pathways: Regis Jesuit biology courses in the order they are taught
   (taken from the courses' Canvas modules, Fall 2026 and Spring 2026).
   Within each unit, tools are listed in the order the topics come up in class.
   Tool ids that are not built yet are skipped automatically. */
BioLab.COURSES = [
  { id: 'bio',finals:[{"t": "Biology fall final review", "units": [0, 2, 3, 4], "note": "Covers Units 1 to 4 (nature of science, chemistry of life, cells, cell energy). Your teacher decides what is on the final, so check the study guide."}, {"t": "Biology spring final review", "units": [5, 6, 7, 8, 9], "note": "Covers Units 5 to 9: cell cycle, meiosis, genetics, DNA and evolution. Your teacher decides what is on the final, so check the study guide."}], name: 'Biology',
    blurb: 'Tools in the order the Biology course covers them, unit by unit.',
    units: [
      { n: 'Unit 1', t: 'Nature of science', ids: ['expdesign', 'pillbug'] },
      { n: 'New', t: 'Ecology', ids: ['energy', 'carboncycle', 'popgrowth', 'wolfmoose', 'predprey', 'niche', 'biodiversity', 'mountain'], note: 'Ecology is being added to Biology. These are the tools Honors Biology uses for it.' },
      { n: 'Unit 2', t: 'Chemistry of life', ids: ['lifebonds', 'waterprops', 'water', 'macromolecules', 'phlife', 'foodtests'] },
      { n: 'Unit 3', t: 'Cells and microscopes', ids: ['cellexplorer', 'microscope', 'transport', 'potato'] },
      { n: 'Unit 4', t: 'Cell energy', ids: ['enz', 'photo', 'chloroplast', 'glycolysis', 'yeast', 'resp'] },
      { n: 'Unit 5', t: 'Cell cycle and cancer', ids: ['cellcycle', 'division', 'roottip'] },
      { n: 'Unit 6', t: 'Meiosis', ids: ['division', 'karyotype'] },
      { n: 'Unit 7', t: 'Genetics', ids: ['crosses', 'bloodtype', 'pedigree'] },
      { n: 'Unit 8', t: 'DNA, protein synthesis and mutations', ids: ['replication', 'expression'] },
      { n: 'Unit 9', t: 'Evolution', ids: ['beaks', 'evolution', 'cladogram'] }
    ],
    further: ['crispr', 'epidemic', 'antibiotic'] },
  { id: 'honors',finals:[{"t": "Honors Biology fall final review", "units": [0, 1, 2, 3, 4, 5, 6], "note": "Covers Fall 1 to 7, from experimental design through cellular respiration. Your teacher decides what is on the final, so check the study guide."}, {"t": "Honors Biology spring final review", "units": [7, 8, 9, 10, 11, 12], "note": "Covers photosynthesis, cell division, inheritance, DNA, evolution, and anatomy and homeostasis. Your teacher decides what is on the final, so check the study guide."}], name: 'Honors Biology',
    blurb: 'Tools in the order Honors Biology covers them: first semester, then second.',
    units: [
      { n: 'Fall 1', t: 'Science skills: experimental design and data', ids: ['expdesign', 'pillbug'] },
      { n: 'Fall 2', t: 'Ecology', ids: ['energy', 'carboncycle', 'popgrowth', 'wolfmoose', 'predprey', 'niche', 'biodiversity', 'mountain'] },
      { n: 'Fall 3', t: 'Biochemistry and water', ids: ['lifebonds', 'waterprops', 'water', 'macromolecules', 'phlife', 'protein', 'foodtests'] },
      { n: 'Fall 4', t: 'Cells', ids: ['cellexplorer', 'microscope', 'sav'] },
      { n: 'Fall 5', t: 'Membranes and transport', ids: ['transport', 'potato'] },
      { n: 'Fall 6', t: 'Enzymes', ids: ['enz'] },
      { n: 'Fall 7', t: 'Cellular respiration', ids: ['glycolysis', 'yeast', 'resp'] },
      { n: 'Spring 1', t: 'Photosynthesis', ids: ['photo', 'chloroplast', 'transpiration'] },
      { n: 'Spring 2', t: 'Cell division', ids: ['cellcycle', 'division', 'roottip', 'karyotype'] },
      { n: 'Spring 3', t: 'Mendel and inheritance', ids: ['crosses', 'bloodtype', 'pedigree'] },
      { n: 'Spring 4', t: 'DNA and protein synthesis', ids: ['replication', 'expression'] },
      { n: 'Spring 5', t: 'Evolution', ids: ['evolution', 'beaks', 'hardyweinberg', 'cladogram', 'hominids'] },
      { n: 'Spring 6', t: 'Anatomy, dissection and homeostasis', ids: ['dissection', 'homeostasis'] }
    ],
    further: ['sanger', 'crispr', 'synthbio', 'epidemic', 'antibiotic', 'molclock', 'whogetscare'] },
  { id: 'ap',finals:[{"t": "AP Biology fall final review", "units": [0, 1, 2, 3, 4, 5], "note": "Covers ecology, chemistry of life, cells, cell communication, cell energetics and the cell cycle. Your teacher decides what is on the final, so check the study guide."}, {"t": "AP Biology spring final review", "units": [6, 7, 8, 9], "note": "Covers heredity, gene expression, viruses and biotechnology, and evolution. Your teacher decides what is on the final, so check the study guide."}, {"t": "AP Biology exam review", "units": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "note": "Covers every unit that has a Raider Labs tool, in class order. For official practice questions, use AP Classroom."}], name: 'AP Biology',
    blurb: 'Tools in the order AP Biology covers them, starting with the summer ecology unit.',
    units: [
      { n: 'Summer', t: 'Ecology (AP Unit 8) and science practices', ids: ['pillbug', 'popgrowth', 'wolfmoose', 'predprey', 'niche', 'biodiversity', 'energy', 'carboncycle'], note: 'Chi-square, population growth, communities and ecosystems.' },
      { n: 'Unit 1', t: 'Chemistry of life', ids: ['lifebonds', 'waterprops', 'water', 'macromolecules', 'phlife', 'protein', 'foodtests'] },
      { n: 'Unit 2', t: 'Cells, membranes and water potential', ids: ['cellexplorer', 'sav', 'transport', 'potato', 'wpotential', 'transpiration'] },
      { n: 'Unit 4', t: 'Cell communication and neurons', ids: ['signaling', 'neuron'] },
      { n: 'Unit 3', t: 'Enzymes, respiration and photosynthesis', ids: ['enz', 'glycolysis', 'yeast', 'resp', 'chloroplast', 'photo'] },
      { n: 'Unit 4', t: 'Cell cycle', ids: ['cellcycle', 'division', 'roottip'] },
      { n: 'Unit 5', t: 'Meiosis and heredity', ids: ['division', 'karyotype', 'crosses', 'bloodtype', 'pedigree'] },
      { n: 'Unit 6', t: 'DNA, gene expression and regulation', ids: ['replication', 'expression', 'lacoperon'] },
      { n: 'Unit 6', t: 'Viruses and biotechnology', ids: ['virus', 'gel', 'transformation', 'pcr'] },
      { n: 'Unit 7', t: 'Evolution', ids: ['evolution', 'hardyweinberg', 'beaks', 'cladogram'] },
      { n: 'Review', t: 'Body systems and ecosystems review', ids: ['homeostasis'] }
    ],
    further: ['sanger', 'crispr', 'synthbio', 'qpcr', 'epidemic', 'antibiotic', 'molclock'] },
  { id: 'apes',finals:[{"t": "APES fall final review", "units": [0, 1, 2, 3, 4], "note": "Covers Units 1 to 5. Your teacher decides what is on the final, so check the study guide."}, {"t": "APES spring final review", "units": [5, 6, 7, 8], "note": "Covers Unit 9, then Units 6 to 8: global change, energy, and air, water and land pollution. Your teacher decides what is on the final, so check the study guide."}, {"t": "APES exam review", "units": [0, 1, 2, 3, 4, 5, 6, 7, 8], "note": "Covers every unit that has a Raider Labs tool, in class order. For official practice questions, use AP Classroom."}], name: 'AP Environmental Science',
    blurb: 'Tools in the order AP Environmental Science covers them: Units 1–5 in the fall, then Unit 9 and Units 6–8 in the spring.',
    units: [
      { n: 'Unit 1', t: 'Ecosystems', ids: ['niche', 'commons', 'carboncycle', 'productivity', 'energy', 'biomes'], note: 'Resource partitioning, biogeochemical cycles, primary productivity, trophic levels and biomes.' },
      { n: 'Unit 2', t: 'Biodiversity', ids: ['biodiversity', 'islandbio', 'succession', 'evolution'], note: 'Ecosystem services, island biogeography, tolerance, succession and bottlenecks.' },
      { n: 'Unit 3', t: 'Populations', ids: ['popgrowth', 'wolfmoose', 'predprey', 'humanpop'], note: 'r- and K-selection, survivorship, carrying capacity and human populations.' },
      { n: 'Unit 4', t: 'Earth systems and resources', ids: ['plates', 'plateexplorer', 'soil', 'soillab', 'seasons', 'windsatacama', 'albedo', 'enso', 'ensoexplorer'], note: 'Plate tectonics, soil, solar radiation and seasons, albedo, atmospheric circulation, ocean currents and ENSO. Four tools by Dr. Sandy Robertson sit beside ours.' },
      { n: 'Unit 5', t: 'Land and water use', ids: ['commons', 'farm', 'gmotrial', 'footprint', 'treecarbon', 'mining', 'mountain', 'cityscore'], note: 'Tragedy of the commons, agriculture (irrigation, fertilizer and pest control), forestry and tree carbon, mining and reclamation, carbon footprints, and urbanization and sustainability indicators.' },
      { n: 'Unit 9', t: 'Global change', ids: ['climate', 'carboncycle'], note: 'Greenhouse effect, climate impacts, stabilization wedges and ocean acidification.' },
      { n: 'Unit 6', t: 'Energy resources and consumption', ids: ['energycalc', 'gridmix', 'evwhatif'], note: 'Energy sources, efficiency calculations and the lightbulb lab.' },
      { n: 'Unit 7', t: 'Atmospheric pollution', ids: ['smog', 'acidrain'], note: 'Denver air quality, smog, thermal inversions and acid rain.' },
      { n: 'Unit 8', t: 'Aquatic and terrestrial pollution', ids: ['eutrophication', 'ld50', 'energy'], note: 'Eutrophication, dose–response and LD50, biomagnification.' }
    ],
    further: ['epidemic', 'antibiotic'] },
  { id: 'ge',finals:[{"t": "Genetic Engineering review", "units": [0, 1, 2], "note": "Covers lab techniques, GE 101 and GE 102. Your teacher decides what is on the final, so check the study guide."}], name: 'Genetic Engineering',
    blurb: 'Tools for Molecular Biology & Genetic Engineering Techniques Lab, in the order the techniques are taught.',
    units: [
      { n: 'Module 1', t: 'Introduction to lab techniques', ids: ['pipette', 'gel', 'plasmid'], note: 'Micropipetting, conversions, gel loading, plasmid mapping, DNA extraction and electrophoresis.' },
      { n: 'Module 2', t: 'Genetic engineering 101', ids: ['pcr', 'blast', 'transformation'], note: 'PCR and primer design, BLAST, and CaCl₂ transformation.' },
      { n: 'Module 3', t: 'Genetic engineering 102', ids: ['plasmid', 'sanger'], note: 'Plasmid miniprep and reading DNA sequences.' },
      { n: 'Review', t: 'Molecular biology foundations', ids: ['replication', 'expression', 'lacoperon'] }
    ],
    further: ['sanger', 'qpcr', 'crispr', 'synthbio', 'molclock', 'gmotrial'] }
];

/* "By topic" view: tools inside each section, in the order the topics are taught. */
BioLab.TOPIC_ORDER = {
  0: ['expdesign', 'pillbug'],
  1: ['lifebonds', 'waterprops', 'water', 'macromolecules', 'phlife', 'protein', 'foodtests'],
  2: ['cellexplorer', 'microscope', 'sav', 'transport', 'potato', 'wpotential', 'transpiration'],
  3: ['enz', 'glycolysis', 'yeast', 'resp', 'chloroplast', 'photo'],
  4: ['signaling', 'neuron', 'cellcycle', 'division', 'roottip'],
  5: ['karyotype', 'crosses', 'bloodtype', 'pedigree'],
  6: ['replication', 'expression', 'lacoperon', 'virus'],
  7: ['evolution', 'beaks', 'hardyweinberg', 'cladogram', 'hominids'],
  8: ['productivity', 'energy', 'carboncycle', 'biomes', 'biodiversity', 'islandbio', 'succession', 'popgrowth', 'wolfmoose', 'predprey', 'niche', 'humanpop'],
  9: ['dissection', 'homeostasis'],
  10: ['pipette', 'gel', 'plasmid', 'pcr', 'blast', 'transformation'],
  12: ['plates', 'soil', 'seasons', 'albedo', 'enso', 'climate'],
  13: ['commons', 'farm', 'gmotrial', 'footprint', 'treecarbon', 'mining', 'mountain', 'energycalc', 'gridmix', 'evwhatif', 'cityscore'],
  14: ['smog', 'acidrain', 'eutrophication', 'ld50'],
  11: ['sanger', 'crispr', 'synthbio', 'qpcr', 'epidemic', 'antibiotic', 'molclock']
};
