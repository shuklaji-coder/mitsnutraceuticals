export type ProductCategoryId =
  | 'protein'
  | 'critical-care'
  | 'diabetes'
  | 'renal'
  | 'pregnancy'
  | 'bones-blood'
  | 'daily-wellness';

export interface ProductCategory {
  id: ProductCategoryId;
  name: string;
  needLabel: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  isConceptVisual: boolean;
  isClinicalCategory: boolean;
  bentoSpan: 'hero' | 'tall' | 'standard' | 'wide';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: ProductCategoryId;
  categoryName: string;
  descriptor: string;
  format: 'Powder Tin' | 'Tablet / Capsule' | 'Oral Liquid / Oil';
  image: string;
  imageAlt: string;
  clinicalSupervision: boolean;
  flavourOrVariant: string;
  compositionSummary: string;
  packSize: string;
  price: number;
  mrp?: number;
  featured: boolean;
}

export interface Certification {
  code: string;
  label: string;
  scope: string;
}

export interface QualityStep {
  stepNumber: string;
  title: string;
  subtitle: string;
  summary: string;
  verificationNote: string;
  image: string;
  imageAlt: string;
}

export const COMPANY_INFO = {
  name: 'Mits Nutraceuticals Pvt. Ltd.',
  shortName: 'Mits Nutraceuticals',
  foundedYear: 2013,
  tagline: 'Nutrition, guided by science.',
  positioning: 'Research-oriented clinical nutrition',
  address: {
    line1: 'Unit 519, 5th Floor, Dattani Prism 1, IT Park',
    line2: 'Sandor, Vasai (W), Palghar 401202',
    city: 'Vasai (W), Maharashtra',
    full: 'Unit 519, 5th Floor, Dattani Prism 1, IT Park, Sandor, Vasai (W), Palghar 401202',
  },
  phones: ['+91 98928 78916', '0250 2323000'],
  whatsapp: {
    display: '+91 96195 22139',
    digits: '919619522139',
  },
  email: 'info@mitsnutraceuticals.com',
  hours: '10:00 AM to 6:00 PM',
  demoNotice:
    'Concept redesign demo — forms are for demonstration only and do not transmit live orders or medical advice.',
};

export const CERTIFICATIONS: Certification[] = [
  { code: 'WHO-GMP', label: 'WHO-GMP', scope: 'Good Manufacturing Practice' },
  { code: 'ISO 22000:2018', label: 'ISO 22000:2018', scope: 'Food Safety Management' },
  { code: 'ISO 9001:2015', label: 'ISO 9001:2015', scope: 'Quality Management System' },
  { code: 'HACCP', label: 'HACCP', scope: 'Hazard Analysis Critical Control' },
  { code: 'FSSAI', label: 'FSSAI', scope: 'Food Safety & Standards Authority' },
  { code: 'HALAL', label: 'HALAL', scope: 'Halal Compliance Certified' },
];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'protein',
    name: 'Protein',
    needLabel: 'Strength & Recovery',
    shortDescription: 'Targeted high-protein, whey concentrate, and albumen-rich formulations.',
    image: '/images/cat-protein.jpg',
    imageAlt: 'Concept visual of MITSPro Protein strength and recovery jar with shake and almonds',
    isConceptVisual: true,
    isClinicalCategory: true,
    bentoSpan: 'hero',
  },
  {
    id: 'critical-care',
    name: 'Critical Care',
    needLabel: 'Intensive Support',
    shortDescription: 'Semi-elemental, L-glutamine, and MCT oil clinical nutrition.',
    image: '/images/cat-critical-care.jpg',
    imageAlt: 'Concept visual of MITSPro Critical Care, MCT Oil, and clinical nutrition sachet',
    isConceptVisual: true,
    isClinicalCategory: true,
    bentoSpan: 'tall',
  },
  {
    id: 'diabetes',
    name: 'Diabetes',
    needLabel: 'Glycaemic Care',
    shortDescription: 'Formulated for nutritional support in diabetes care.',
    image: '/images/cat-diabetes.jpg',
    imageAlt: 'Concept visual of MITSPro Diabetes Nutrition glycaemic care jar with oats and almonds',
    isConceptVisual: true,
    isClinicalCategory: true,
    bentoSpan: 'standard',
  },
  {
    id: 'pregnancy',
    name: 'Pregnancy',
    needLabel: 'Maternal Care',
    shortDescription: 'Dedicated maternal nutrition support with PRIMIMOM.',
    image: '/images/cat-pregnancy.jpg',
    imageAlt: 'Concept visual of MITSPro PrimiMom maternal care jar with mother and baby',
    isConceptVisual: true,
    isClinicalCategory: true,
    bentoSpan: 'standard',
  },
  {
    id: 'renal',
    name: 'Renal',
    needLabel: 'Renal Nutrition',
    shortDescription: 'Specialised renal formulation for use under medical supervision.',
    image: '/images/cat-renal.jpg',
    imageAlt: 'Concept visual of MITSPro Renal Nutrition specialised renal formulation jar',
    isConceptVisual: true,
    isClinicalCategory: true,
    bentoSpan: 'standard',
  },
  {
    id: 'bones-blood',
    name: 'Bones & Blood',
    needLabel: 'Structural & Haematinic',
    shortDescription: 'Coral calcium with Vitamin D and iron, zinc, folic acid & B12.',
    image: '/images/supplements.png',
    imageAlt: 'Concept image of unbranded clinical supplement tablet bottle',
    isConceptVisual: true,
    isClinicalCategory: false,
    bentoSpan: 'standard',
  },
  {
    id: 'daily-wellness',
    name: 'Daily Wellness',
    needLabel: 'Everyday Balance',
    shortDescription: 'Multivitamins, antioxidants, wheat dextrin fibre, and low-calorie support.',
    image: '/images/elderly.jpg',
    imageAlt: 'Senior Indian man sharing a wholesome breakfast with family',
    isConceptVisual: false,
    isClinicalCategory: false,
    bentoSpan: 'wide',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'mitspro-2',
    slug: 'mitspro-2-0',
    name: 'MITSPRO 2.0',
    categoryId: 'protein',
    categoryName: 'Protein',
    descriptor: 'High calorie, high protein formulation',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO 2.0 unbranded nutrition tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Vanilla Cream',
    compositionSummary: 'High calorie, high protein',
    packSize: '400g Tin',
    price: 795,
    mrp: 920,
    featured: true,
  },
  {
    id: 'mitspro-hp',
    slug: 'mitspro-hp',
    name: 'MITSPRO HP',
    categoryId: 'protein',
    categoryName: 'Protein',
    descriptor: 'Whey concentrate protein nutrition',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO HP unbranded nutrition tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Chocolate',
    compositionSummary: 'Whey concentrate',
    packSize: '400g Tin',
    price: 685,
    mrp: 790,
    featured: true,
  },
  {
    id: 'mitspro-ab',
    slug: 'mitspro-ab',
    name: 'MITSPRO-AB',
    categoryId: 'protein',
    categoryName: 'Protein',
    descriptor: 'Albumen-rich, low fat, low carb protein',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO-AB unbranded nutrition tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Classic Vanilla',
    compositionSummary: 'Albumen-rich, low fat, low carb',
    packSize: '400g Tin',
    price: 740,
    mrp: 850,
    featured: false,
  },
  {
    id: 'mitspro-peptide',
    slug: 'mitspro-peptide',
    name: 'MITSPRO PEPTIDE',
    categoryId: 'critical-care',
    categoryName: 'Critical Care',
    descriptor: 'Semi-elemental clinical nutrition',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO PEPTIDE unbranded clinical tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Mild Vanilla',
    compositionSummary: 'Semi-elemental hydrolysed peptides',
    packSize: '400g Tin',
    price: 1120,
    mrp: 1290,
    featured: true,
  },
  {
    id: 'mitspro-g',
    slug: 'mitspro-g',
    name: 'MITSPRO G',
    categoryId: 'critical-care',
    categoryName: 'Critical Care',
    descriptor: 'L-glutamine clinical nutrition support',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO G unbranded clinical tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Unflavoured',
    compositionSummary: 'L-glutamine',
    packSize: '200g Jar',
    price: 620,
    mrp: 720,
    featured: false,
  },
  {
    id: 'mitspro-mct-oil',
    slug: 'mitspro-mct-oil',
    name: 'MITSPRO MCT OIL',
    categoryId: 'critical-care',
    categoryName: 'Critical Care',
    descriptor: 'Medium-chain triglyceride clinical support',
    format: 'Oral Liquid / Oil',
    image: '/images/supplements.png',
    imageAlt: 'Concept image of MITSPRO MCT OIL unbranded clinical bottle',
    clinicalSupervision: true,
    flavourOrVariant: 'Neutral Oil',
    compositionSummary: 'Medium-chain triglycerides (MCT)',
    packSize: '200ml Bottle',
    price: 540,
    mrp: 625,
    featured: false,
  },
  {
    id: 'mitspro-diabetic',
    slug: 'mitspro-diabetic',
    name: 'MITSPRO DIABETIC',
    categoryId: 'diabetes',
    categoryName: 'Diabetes',
    descriptor: 'Diabetes nutrition in saffron & cookies profiles',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO DIABETIC unbranded nutrition tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Saffron & Cookies',
    compositionSummary: 'Diabetes care formulation (Saffron & Cookies)',
    packSize: '400g Tin',
    price: 660,
    mrp: 760,
    featured: true,
  },
  {
    id: 'mitspro-renal',
    slug: 'mitspro-renal',
    name: 'MITSPRO RENAL',
    categoryId: 'renal',
    categoryName: 'Renal',
    descriptor: 'Dedicated renal clinical nutrition',
    format: 'Powder Tin',
    image: '/images/cat-renal.jpg',
    imageAlt: 'Concept visual of MITSPRO RENAL nutrition jar',
    clinicalSupervision: true,
    flavourOrVariant: 'Cardamom Vanilla',
    compositionSummary: 'Specialised renal protein & electrolyte balance',
    packSize: '400g Tin',
    price: 890,
    mrp: 1020,
    featured: true,
  },
  {
    id: 'primimom',
    slug: 'primimom',
    name: 'PRIMIMOM',
    categoryId: 'pregnancy',
    categoryName: 'Pregnancy',
    descriptor: 'Maternal nutrition formulation',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of PRIMIMOM unbranded maternal nutrition tin',
    clinicalSupervision: true,
    flavourOrVariant: 'Kesar Badam',
    compositionSummary: 'Maternal DHA, protein, iron & folic support',
    packSize: '400g Tin',
    price: 645,
    mrp: 740,
    featured: true,
  },
  {
    id: 'mytsocal',
    slug: 'mytsocal',
    name: 'MYTSOCAL',
    categoryId: 'bones-blood',
    categoryName: 'Bones & Blood',
    descriptor: 'Coral calcium + Vitamin D formulation',
    format: 'Tablet / Capsule',
    image: '/images/supplements.png',
    imageAlt: 'Concept image of MYTSOCAL unbranded supplement bottle',
    clinicalSupervision: false,
    flavourOrVariant: 'Unflavoured tablet',
    compositionSummary: 'Coral calcium + Vitamin D3',
    packSize: '30 Tablets',
    price: 380,
    mrp: 440,
    featured: true,
  },
  {
    id: 'mytsofer-xt',
    slug: 'mytsofer-xt',
    name: 'MYTSOFER-XT',
    categoryId: 'bones-blood',
    categoryName: 'Bones & Blood',
    descriptor: 'Iron, zinc, folic acid & B12 formulation',
    format: 'Tablet / Capsule',
    image: '/images/supplements.png',
    imageAlt: 'Concept image of MYTSOFER-XT unbranded supplement bottle',
    clinicalSupervision: false,
    flavourOrVariant: 'Unflavoured tablet',
    compositionSummary: 'Iron, zinc, folic acid, B12',
    packSize: '30 Tablets',
    price: 345,
    mrp: 395,
    featured: false,
  },
  {
    id: 'sorovit',
    slug: 'sorovit',
    name: 'SOROVIT',
    categoryId: 'daily-wellness',
    categoryName: 'Daily Wellness',
    descriptor: 'Daily multivitamin formulation',
    format: 'Tablet / Capsule',
    image: '/images/supplements.png',
    imageAlt: 'Concept image of SOROVIT unbranded supplement bottle',
    clinicalSupervision: false,
    flavourOrVariant: 'Unflavoured tablet',
    compositionSummary: 'Daily multivitamin & trace minerals',
    packSize: '30 Tablets',
    price: 320,
    mrp: 375,
    featured: false,
  },
  {
    id: 'plamopro-d',
    slug: 'plamopro-d',
    name: 'PLAMOPRO-D',
    categoryId: 'daily-wellness',
    categoryName: 'Daily Wellness',
    descriptor: 'Vitamins, minerals & antioxidants',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of PLAMOPRO-D unbranded nutrition tin',
    clinicalSupervision: false,
    flavourOrVariant: 'Chocolate Malt',
    compositionSummary: 'Vitamins, minerals, antioxidants',
    packSize: '400g Tin',
    price: 560,
    mrp: 650,
    featured: false,
  },
  {
    id: 'mitspro-fibre',
    slug: 'mitspro-fibre',
    name: 'MITSPRO FIBRE',
    categoryId: 'daily-wellness',
    categoryName: 'Daily Wellness',
    descriptor: 'Wheat dextrin dietary fibre',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO FIBRE unbranded nutrition tin',
    clinicalSupervision: false,
    flavourOrVariant: 'Neutral Soluble',
    compositionSummary: 'Wheat dextrin soluble dietary fibre',
    packSize: '200g Jar',
    price: 450,
    mrp: 520,
    featured: false,
  },
  {
    id: 'mitspro-lc',
    slug: 'mitspro-lc',
    name: 'MITSPRO LC',
    categoryId: 'daily-wellness',
    categoryName: 'Daily Wellness',
    descriptor: 'Low calorie daily nutrition',
    format: 'Powder Tin',
    image: '/images/product.png',
    imageAlt: 'Concept image of MITSPRO LC unbranded nutrition tin',
    clinicalSupervision: false,
    flavourOrVariant: 'Belgian Chocolate',
    compositionSummary: 'Low calorie balanced daily nutrition',
    packSize: '400g Tin',
    price: 590,
    mrp: 680,
    featured: false,
  },
];

export const QUALITY_STEPS: QualityStep[] = [
  {
    stepNumber: '01',
    title: 'Research',
    subtitle: 'Clinical literature & formulation design',
    summary:
      'Formulations are structured around therapeutic nutrition needs across hospital, outpatient, and home-care contexts. Detailed R&D protocol notes to be provided by Mits Nutraceuticals.',
    verificationNote: 'For client verification',
    image: '/images/lab.jpg',
    imageAlt: 'Modern pharmaceutical quality-control laboratory interior',
  },
  {
    stepNumber: '02',
    title: 'Sourcing',
    subtitle: 'Ingredient qualification & traceability',
    summary:
      'Raw materials are aligned with documented vendor qualification and food-safety standards. Specific supplier and origin specifications to be provided upon client review.',
    verificationNote: 'For client verification',
    image: '/images/protein.jpg',
    imageAlt: 'Close-up of fine whey protein powder in an unbranded scoop',
  },
  {
    stepNumber: '03',
    title: 'Manufacturing',
    subtitle: 'WHO-GMP & ISO-aligned production',
    summary:
      'Produced under frameworks aligned with WHO-GMP, ISO 22000:2018, ISO 9001:2015, HACCP, FSSAI, and HALAL requirements. Facility workflow details to be provided.',
    verificationNote: 'For client verification',
    image: '/images/product.png',
    imageAlt: 'Concept image of unbranded clinical nutrition powder tin',
  },
  {
    stepNumber: '04',
    title: 'Quality Check',
    subtitle: 'Batch verification & release documentation',
    summary:
      'Batch-level quality checks and stability verification prior to hospital and retail distribution. Exact QC test parameters to be provided by the quality team.',
    verificationNote: 'For client verification',
    image: '/images/clinical.jpg',
    imageAlt: 'Indian clinical dietitian consulting with a patient',
  },
];
