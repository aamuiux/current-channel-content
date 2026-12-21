export type HairStyle = 'curly' | 'spiky' | 'combover' | 'sidepart' | 'slick' | 'tupi' | 'bun' | 'short' | 'pigtails' | 'baldfringe' | 'orna' | 'braid';
export type TopType = 'fatua' | 'tshirt' | 'shirt' | 'school' | 'blazer' | 'panjabi' | 'kameez' | 'uniform' | 'frock' | 'saree';
export type BottomType = 'lungi' | 'jeans' | 'trousers' | 'shorts' | 'pajama' | 'salwar' | 'skirt' | 'sareeSkirt';

export type Spec = {
  id: string;
  H: number; // height in px
  headR: number;
  shoulderW: number;
  hipW: number;
  belly?: number; // extra belly bulge
  skin: string;
  skinShade: string;
  hair: HairStyle;
  hairColor: string;
  hairGrey?: string;
  top: TopType;
  topColor: string;
  topShade: string;
  topAccent?: string; // stripes / placket / tie
  sleeve: 'short' | 'long' | 'rolled';
  bottom: BottomType;
  bottomColor: string;
  bottomAccent?: string;
  shoe: 'sandal' | 'shoe' | 'sneaker';
  shoeColor: string;
  mustache?: 'bushy' | 'thin' | 'none';
  beard?: 'white' | 'stubble' | 'none';
  glasses?: boolean;
  shawl?: string;
  backpack?: string;
  towel?: string; // shoulder cloth
  browColor?: string;
  eyeScale?: number;
  cap?: string;
  monkey?: string;
  whistle?: boolean;
  lashes?: boolean;
  orna?: string;
  idCard?: boolean;
  tie?: string;
  ribbon?: string;
  lips?: string;
  keys?: boolean;
  teep?: string;
  tape?: string; // measuring tape around neck
  pocket?: boolean; // side pocket on panjabi
  bigNeck?: boolean;
  strain?: boolean; // tight shirt
  baggy?: boolean; // loose clothes
  patches?: string[]; // patchwork top
  torn?: boolean; // ragged clothes
  pencil?: boolean; // pencil behind ear
  gamcha?: string; // checked head wrap (base colour)
  scar?: boolean; // tiny scar above left brow
  cowlick?: string; // hair tuft colour on top
  tieLoose?: boolean;
};

const INK = '#2b1d16';
export {INK};

export const NURU: Spec = {
  id: 'NM', H: 820, headR: 128, shoulderW: 250, hipW: 230, belly: 18,
  skin: '#c98a5a', skinShade: '#a96d43',
  hair: 'curly', hairColor: '#3a2a22', hairGrey: '#bdb3a8',
  top: 'fatua', topColor: '#e7b43c', topShade: '#c48f22', topAccent: '#8c5a12', sleeve: 'rolled',
  bottom: 'lungi', bottomColor: '#7d2433', bottomAccent: '#b8475a',
  shoe: 'sandal', shoeColor: '#5b3a24',
  mustache: 'bushy', beard: 'stubble', towel: '#f3ede0', browColor: '#2e211b',
};

export const C1: Spec = {
  id: 'C1', H: 800, headR: 118, shoulderW: 210, hipW: 180,
  skin: '#d39a6a', skinShade: '#b37c4e',
  hair: 'spiky', hairColor: '#1f1714',
  top: 'tshirt', topColor: '#f47c3c', topShade: '#d2602a', topAccent: '#fff4e6', sleeve: 'short',
  bottom: 'jeans', bottomColor: '#3f5f9b', bottomAccent: '#2f4a7d',
  shoe: 'sneaker', shoeColor: '#f2f2f2', mustache: 'none', browColor: '#1f1714',
};

export const C2: Spec = {
  id: 'C2', H: 810, headR: 120, shoulderW: 190, hipW: 175,
  skin: '#c08458', skinShade: '#9c6740',
  hair: 'combover', hairColor: '#2a211d',
  top: 'shirt', topColor: '#a9b3bb', topShade: '#8a949d', topAccent: '#6d7780', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#5b4637', bottomAccent: '#3e2f25',
  shoe: 'shoe', shoeColor: '#2b2420', mustache: 'thin', browColor: '#2a211d', eyeScale: 0.82,
};

export const STUDENT: Spec = {
  id: 'ST', H: 590, headR: 112, shoulderW: 160, hipW: 145,
  skin: '#d9a172', skinShade: '#ba8253',
  hair: 'sidepart', hairColor: '#1d1512',
  top: 'school', topColor: '#fbfbf7', topShade: '#d9dde3', topAccent: '#1e3266', sleeve: 'short',
  bottom: 'shorts', bottomColor: '#1e3266', bottomAccent: '#152447',
  shoe: 'shoe', shoeColor: '#1c1c1c', backpack: '#d6383a', browColor: '#1d1512', eyeScale: 1.12,
};

export const GENT: Spec = {
  id: 'GM', H: 830, headR: 124, shoulderW: 250, hipW: 250, belly: 34,
  skin: '#cf9466', skinShade: '#ad7347',
  hair: 'slick', hairColor: '#231a16',
  top: 'blazer', topColor: '#8a5a36', topShade: '#6c4428', topAccent: '#c8323a', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#55585f', bottomAccent: '#3e4046',
  shoe: 'shoe', shoeColor: '#3a2318', mustache: 'thin', glasses: true, browColor: '#231a16',
};

export const RAHIM: Spec = {
  id: 'RC', H: 790, headR: 122, shoulderW: 215, hipW: 200,
  skin: '#c4875b', skinShade: '#a16a42',
  hair: 'tupi', hairColor: '#e9e6e0',
  top: 'panjabi', topColor: '#e3d5b8', topShade: '#c7b693', topAccent: '#b19e7a', sleeve: 'long',
  bottom: 'pajama', bottomColor: '#f2efe8', bottomAccent: '#d7d2c6',
  shoe: 'sandal', shoeColor: '#6a4a33',
  mustache: 'none', beard: 'white', shawl: '#6f7d4a', browColor: '#e9e6e0',
};

// Background extras (same art style, different palettes)
export const EXTRA1: Spec = {
  id: 'X1', H: 790, headR: 118, shoulderW: 205, hipW: 190,
  skin: '#bf8153', skinShade: '#9d653c', hair: 'short', hairColor: '#221a16',
  top: 'shirt', topColor: '#4f9a8c', topShade: '#3b7d71', topAccent: '#2f6a5f', sleeve: 'short',
  bottom: 'lungi', bottomColor: '#3d5a8a', bottomAccent: '#6f8fc2', shoe: 'sandal', shoeColor: '#4b3424',
  mustache: 'thin', browColor: '#221a16',
};
export const EXTRA2: Spec = {
  id: 'X2', H: 800, headR: 118, shoulderW: 200, hipW: 185,
  skin: '#d6a074', skinShade: '#b5804f', hair: 'spiky', hairColor: '#2c201b',
  top: 'tshirt', topColor: '#6c5fb8', topShade: '#554898', topAccent: '#6c5fb8', sleeve: 'short',
  bottom: 'jeans', bottomColor: '#2f3f5c', bottomAccent: '#22304a', shoe: 'sneaker', shoeColor: '#e9e4da',
  browColor: '#2c201b',
};
export const EXTRA3: Spec = {
  id: 'X3', H: 780, headR: 120, shoulderW: 210, hipW: 200, belly: 14,
  skin: '#b97a4d', skinShade: '#985f37', hair: 'short', hairColor: '#8d8780',
  top: 'panjabi', topColor: '#9fc3d8', topShade: '#7fa5bc', topAccent: '#7fa5bc', sleeve: 'long',
  bottom: 'pajama', bottomColor: '#ece7dc', bottomAccent: '#d3cdbf', shoe: 'sandal', shoeColor: '#4b3424',
  beard: 'stubble', mustache: 'thin', browColor: '#6d675f',
};
// Student's father (thought bubble only)
export const ABBU: Spec = {
  id: 'AB', H: 810, headR: 124, shoulderW: 230, hipW: 230, belly: 30,
  skin: '#d39a6a', skinShade: '#b37c4e', hair: 'sidepart', hairColor: '#1d1512',
  top: 'shirt', topColor: '#e8e3a5', topShade: '#c8c27f', topAccent: '#a9a25f', sleeve: 'short',
  bottom: 'lungi', bottomColor: '#2f6b4f', bottomAccent: '#5aa07c', shoe: 'sandal', shoeColor: '#4b3424',
  mustache: 'bushy', browColor: '#1d1512',
};

// ───────── Story 6: নুরু চাচার কালো ছাতা ─────────
export const CHACHA: Spec = {
  id: 'CH', H: 840, headR: 120, shoulderW: 215, hipW: 190,
  skin: '#b97c4f', skinShade: '#94603a',
  hair: 'short', hairColor: '#5a524a',
  top: 'uniform', topColor: '#c9b07a', topShade: '#a8905c', topAccent: '#6d5a34', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#b39a66', bottomAccent: '#8f7a4c',
  shoe: 'shoe', shoeColor: '#2b2420', mustache: 'thin', beard: 'stubble', browColor: '#4a423a',
  cap: '#a88f58', whistle: true,
};
export const CHACHA_OLD: Spec = {
  ...CHACHA, id: 'CO', H: 810, hairColor: '#e8e4dc', browColor: '#d9d4ca', skinShade: '#8c5a36',
  topColor: '#d2c19c', topShade: '#b3a27c', bottomColor: '#bfae86', cap: '#b9a77e', beard: 'stubble' as const, mustache: 'bushy' as const,
};
export const TANHA: Spec = {
  id: 'TA', H: 560, headR: 112, shoulderW: 150, hipW: 140,
  skin: '#d9a172', skinShade: '#b9814f',
  hair: 'pigtails', hairColor: '#1d1512', ribbon: '#e2483c',
  top: 'frock', topColor: '#8fc9ec', topShade: '#6aa9d0', topAccent: '#2f6f9a', sleeve: 'short',
  bottom: 'skirt', bottomColor: '#8fc9ec', bottomAccent: '#6aa9d0',
  shoe: 'shoe', shoeColor: '#2a2222', backpack: '#ec7fa4', browColor: '#1d1512', eyeScale: 1.15, lashes: true,
};
export const TANHA_BIG: Spec = {
  id: 'TB', H: 800, headR: 116, shoulderW: 180, hipW: 175,
  skin: '#d9a172', skinShade: '#b9814f',
  hair: 'bun', hairColor: '#1d1512',
  top: 'saree', topColor: '#1f8a85', topShade: '#17706c', topAccent: '#26a39d', sleeve: 'short',
  bottom: 'sareeSkirt', bottomColor: '#1f8a85', bottomAccent: '#e6b84a',
  shoe: 'sandal', shoeColor: '#7a4a2e', glasses: true, lashes: true, browColor: '#1d1512', eyeScale: 1.05, lips: '#a8414f',
};
export const SALMA: Spec = {
  id: 'SA', H: 780, headR: 114, shoulderW: 180, hipW: 175,
  skin: '#c88b5c', skinShade: '#a56d42',
  hair: 'orna', hairColor: '#1d1512', orna: '#d65f7a',
  top: 'kameez', topColor: '#3f9a6a', topShade: '#2f7d55', topAccent: '#f1c94a', sleeve: 'long',
  bottom: 'salwar', bottomColor: '#e9e3d2', bottomAccent: '#cfc7b2',
  shoe: 'sandal', shoeColor: '#5a3a24', lashes: true, idCard: true, browColor: '#1d1512', lips: '#9a3a40',
};
export const HEADSIR: Spec = {
  id: 'HS', H: 810, headR: 124, shoulderW: 230, hipW: 230, belly: 30,
  skin: '#c98d60', skinShade: '#a8703f',
  hair: 'baldfringe', hairColor: '#2a211d',
  top: 'shirt', topColor: '#f6f6f2', topShade: '#d8dbe0', topAccent: '#9aa2aa', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#3e4a5e', bottomAccent: '#2c3545',
  shoe: 'shoe', shoeColor: '#2b2420', mustache: 'thin', glasses: true, tie: '#2f5aa8', browColor: '#2a211d',
};
export const BOY1: Spec = {
  id: 'B1', H: 620, headR: 112, shoulderW: 165, hipW: 150,
  skin: '#c98d60', skinShade: '#a8703f',
  hair: 'spiky', hairColor: '#1d1512',
  top: 'school', topColor: '#fbfbf7', topShade: '#d9dde3', topAccent: '#1e3266', sleeve: 'short',
  bottom: 'trousers', bottomColor: '#1e3266', bottomAccent: '#152447',
  shoe: 'shoe', shoeColor: '#1c1c1c', backpack: '#3d9be0', browColor: '#1d1512', eyeScale: 1.1,
};
export const BOY2: Spec = {
  id: 'B2', H: 610, headR: 118, shoulderW: 180, hipW: 175, belly: 20,
  skin: '#d6a074', skinShade: '#b5804f',
  hair: 'sidepart', hairColor: '#241a15',
  top: 'school', topColor: '#fbfbf7', topShade: '#d9dde3', topAccent: '#1e3266', sleeve: 'short',
  bottom: 'trousers', bottomColor: '#1e3266', bottomAccent: '#152447',
  shoe: 'shoe', shoeColor: '#1c1c1c', backpack: '#f0a23a', browColor: '#241a15', eyeScale: 1.05,
};
export const DADA: Spec = {
  id: 'DD', H: 780, headR: 118, shoulderW: 205, hipW: 195,
  skin: '#bf8153', skinShade: '#9d653c', hair: 'tupi', hairColor: '#ece8e0',
  top: 'panjabi', topColor: '#f2efe8', topShade: '#d6d1c4', topAccent: '#bdb6a6', sleeve: 'long',
  bottom: 'lungi', bottomColor: '#3d5a8a', bottomAccent: '#6f8fc2', shoe: 'sandal', shoeColor: '#4b3424',
  beard: 'white', browColor: '#e9e6e0',
};

// ───────── Story 7: শাশুড়ির নিয়ন্ত্রণ ─────────
export const RASHED: Spec = {
  id: 'RA', H: 830, headR: 118, shoulderW: 215, hipW: 185,
  skin: '#cf9466', skinShade: '#ad7347',
  hair: 'sidepart', hairColor: '#1d1512',
  top: 'shirt', topColor: '#f4f6f8', topShade: '#d3d9e0', topAccent: '#9fb2c8', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#4a4f5c', bottomAccent: '#363a45',
  shoe: 'shoe', shoeColor: '#2b2420', mustache: 'none', beard: 'stubble', browColor: '#1d1512',
};
export const RASHED_HOME: Spec = {
  ...RASHED, id: 'RH', top: 'tshirt', topColor: '#3f7f8c', topShade: '#2f6670', topAccent: '#3f7f8c', sleeve: 'short',
  bottom: 'pajama', bottomColor: '#d9d3c4', bottomAccent: '#bdb6a6', shoe: 'sandal', shoeColor: '#5a3a24',
};
export const MITA: Spec = {
  id: 'MI', H: 770, headR: 114, shoulderW: 175, hipW: 170,
  skin: '#d6a074', skinShade: '#b5804f',
  hair: 'braid', hairColor: '#1a1210', ribbon: '#d2402f',
  top: 'saree', topColor: '#f2a07b', topShade: '#d9805c', topAccent: '#f6b28f', sleeve: 'short',
  bottom: 'sareeSkirt', bottomColor: '#f2a07b', bottomAccent: '#b8364a',
  shoe: 'sandal', shoeColor: '#7a4a2e', lashes: true, browColor: '#1a1210', eyeScale: 1.06, lips: '#b04a52', teep: '#c8283c',
};
export const SHASHURI: Spec = {
  id: 'SH', H: 760, headR: 122, shoulderW: 215, hipW: 225, belly: 26,
  skin: '#c88b5c', skinShade: '#a56d42',
  hair: 'bun', hairColor: '#a49c92',
  top: 'saree', topColor: '#f4f1e8', topShade: '#d8d2c2', topAccent: '#ece6d6', sleeve: 'short',
  bottom: 'sareeSkirt', bottomColor: '#f4f1e8', bottomAccent: '#2f8a4f',
  shoe: 'sandal', shoeColor: '#5a3a24', glasses: true, browColor: '#7d766c', eyeScale: 0.92, lips: '#9a4a4a', keys: true,
};
export const BHABI: Spec = {
  id: 'BH', H: 780, headR: 116, shoulderW: 185, hipW: 185, belly: 10,
  skin: '#c28659', skinShade: '#a06840',
  hair: 'orna', hairColor: '#1d1512', orna: '#7b5bb3',
  top: 'kameez', topColor: '#e6c14a', topShade: '#c9a32f', topAccent: '#7b5bb3', sleeve: 'long',
  bottom: 'salwar', bottomColor: '#efe8d6', bottomAccent: '#d4ccb6',
  shoe: 'sandal', shoeColor: '#5a3a24', lashes: true, browColor: '#1d1512', lips: '#9a3a40',
};

// ───────── Story 8: নাপিত মামার অদ্ভুত বাকি ─────────
export const KASHEM: Spec = {
  id: 'KS', H: 830, headR: 126, shoulderW: 240, hipW: 215, belly: 12,
  skin: '#c98a5a', skinShade: '#a96d43',
  hair: 'slick', hairColor: '#231813', hairGrey: '#8a7f76',
  top: 'shirt', topColor: '#5aa9d6', topShade: '#3f86b2', topAccent: '#2f6f96', sleeve: 'rolled',
  bottom: 'trousers', bottomColor: '#3c3f4a', bottomAccent: '#2c2e37',
  shoe: 'sandal', shoeColor: '#5b3a24',
  mustache: 'bushy', beard: 'stubble', towel: '#f6f2e8', browColor: '#231813',
};
export const ST8: Spec = {
  id: 'S8', H: 760, headR: 118, shoulderW: 200, hipW: 180,
  skin: '#d39a6a', skinShade: '#b17a4c',
  hair: 'spiky', hairColor: '#1d1512',
  top: 'tshirt', topColor: '#ef6a3a', topShade: '#cc5128', topAccent: '#ef6a3a', sleeve: 'short',
  bottom: 'jeans', bottomColor: '#3f6aa6', bottomAccent: '#2f5285',
  shoe: 'sneaker', shoeColor: '#f4f4f4', backpack: '#2f8a6f', browColor: '#1d1512',
};
export const JOB: Spec = {
  id: 'JB', H: 800, headR: 120, shoulderW: 215, hipW: 190,
  skin: '#bf8457', skinShade: '#9d6740',
  hair: 'sidepart', hairColor: '#1a1210',
  top: 'shirt', topColor: '#f4f6f8', topShade: '#d0d7df', topAccent: '#c9d2dc', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#5a5f6c', bottomAccent: '#454a55',
  shoe: 'shoe', shoeColor: '#2b2420', tie: '#c0392b', browColor: '#1a1210', eyeScale: 1.05,
};
export const KIPTA8: Spec = {
  id: 'KP', H: 790, headR: 124, shoulderW: 225, hipW: 220, belly: 30,
  skin: '#b97f52', skinShade: '#98623b',
  hair: 'combover', hairColor: '#2a1f1a',
  top: 'panjabi', topColor: '#b9d98a', topShade: '#97b96a', topAccent: '#7a9a4e', sleeve: 'long',
  bottom: 'lungi', bottomColor: '#3d5a9a', bottomAccent: '#6f8fd0',
  shoe: 'sandal', shoeColor: '#5b3a24', mustache: 'thin', browColor: '#2a1f1a', eyeScale: 0.9,
};
export const BURO: Spec = {
  id: 'BC', H: 760, headR: 120, shoulderW: 205, hipW: 190,
  skin: '#c2865a', skinShade: '#a06a42',
  hair: 'baldfringe', hairColor: '#ece8e0',
  top: 'panjabi', topColor: '#efe4cf', topShade: '#d3c5aa', topAccent: '#b8a888', sleeve: 'long',
  bottom: 'pajama', bottomColor: '#e9e2d2', bottomAccent: '#cfc6b2',
  shoe: 'sandal', shoeColor: '#5b3a24', mustache: 'thin', glasses: true, browColor: '#d9d4ca', eyeScale: 0.92,
};
export const BURO_YOUNG: Spec = {
  ...BURO, id: 'BY', hair: 'curly', hairColor: '#1d1512', browColor: '#1d1512', glasses: false,
  top: 'shirt', topColor: '#e8e0c8', topShade: '#cfc4a6', topAccent: '#b9ad8c', sleeve: 'rolled', bottom: 'trousers', bottomColor: '#6a5a48', bottomAccent: '#544636',
};
export const KID_KASHEM: Spec = {
  id: 'KK', H: 540, headR: 118, shoulderW: 150, hipW: 140,
  skin: '#c98a5a', skinShade: '#a96d43',
  hair: 'short', hairColor: '#231813',
  top: 'tshirt', topColor: '#e8c65a', topShade: '#c9a63a', topAccent: '#e8c65a', sleeve: 'short',
  bottom: 'shorts', bottomColor: '#5a6a8a', bottomAccent: '#45536e',
  shoe: 'sandal', shoeColor: '#5b3a24', browColor: '#231813', eyeScale: 1.1,
};
export const NEWC: Spec = {
  id: 'NC', H: 800, headR: 120, shoulderW: 215, hipW: 195,
  skin: '#c88d60', skinShade: '#a66e45',
  hair: 'slick', hairColor: '#2a1a40',
  top: 'shirt', topColor: '#b05fb6', topShade: '#8e4694', topAccent: '#e9c2ec', sleeve: 'long',
  bottom: 'jeans', bottomColor: '#2f3e5e', bottomAccent: '#233049',
  shoe: 'shoe', shoeColor: '#6a3a24', mustache: 'thin', browColor: '#2a1a40',
};

// ───────── Story 9: দর্জি মামার অদ্ভুত ডেলিভারি ─────────
export const DORJI: Spec = {
  id: 'DJ', H: 800, headR: 126, shoulderW: 235, hipW: 220, belly: 22,
  skin: '#c48555', skinShade: '#a2683e',
  hair: 'baldfringe', hairColor: '#3a2a22', hairGrey: '#cfc6ba',
  top: 'fatua', topColor: '#3f9a8c', topShade: '#2f7a6e', topAccent: '#f2d27a', sleeve: 'rolled',
  bottom: 'lungi', bottomColor: '#7a3a2a', bottomAccent: '#c46a4a',
  shoe: 'sandal', shoeColor: '#5b3a24',
  mustache: 'bushy', beard: 'stubble', glasses: true, browColor: '#cfc6ba', tape: '#f4c63a', pencil: true, eyeScale: 0.95,
};
export const TORUN: Spec = {
  id: 'TR', H: 800, headR: 118, shoulderW: 205, hipW: 185,
  skin: '#d39a6a', skinShade: '#b17a4c',
  hair: 'spiky', hairColor: '#1d1512',
  top: 'panjabi', topColor: '#f6e7b8', topShade: '#e0c98a', topAccent: '#c9973a', sleeve: 'long',
  bottom: 'pajama', bottomColor: '#fbf7ee', bottomAccent: '#e3dccb',
  shoe: 'sandal', shoeColor: '#7a4a2e', browColor: '#1d1512', pocket: true, eyeScale: 1.05,
};
export const CUST1: Spec = {
  id: 'CA', H: 830, headR: 122, shoulderW: 230, hipW: 205, belly: 10,
  skin: '#bf8457', skinShade: '#9d6740',
  hair: 'sidepart', hairColor: '#1a1210',
  top: 'shirt', topColor: '#e8504a', topShade: '#c23a36', topAccent: '#f6d6d2', sleeve: 'rolled',
  bottom: 'trousers', bottomColor: '#3c3f4a', bottomAccent: '#2c2e37',
  shoe: 'sandal', shoeColor: '#4b3424', mustache: 'thin', beard: 'stubble', browColor: '#1a1210',
};
export const CUST2: Spec = {
  id: 'CB', H: 790, headR: 120, shoulderW: 220, hipW: 200, belly: 14,
  skin: '#c98d60', skinShade: '#a8703f',
  hair: 'curly', hairColor: '#241a15',
  top: 'panjabi', topColor: '#7fc3e8', topShade: '#5aa2c9', topAccent: '#2f6f96', sleeve: 'short',
  bottom: 'pajama', bottomColor: '#fbf7ee', bottomAccent: '#e3dccb',
  shoe: 'sandal', shoeColor: '#5b3a24', browColor: '#241a15', bigNeck: true,
};
export const CUST3: Spec = {
  id: 'CC', H: 780, headR: 128, shoulderW: 270, hipW: 280, belly: 46,
  skin: '#c48a5c', skinShade: '#a46c40',
  hair: 'short', hairColor: '#231813',
  top: 'shirt', topColor: '#f2c94c', topShade: '#d6a92e', topAccent: '#8a5a12', sleeve: 'short',
  bottom: 'trousers', bottomColor: '#4a5a3a', bottomAccent: '#3a482c',
  shoe: 'sandal', shoeColor: '#4b3424', mustache: 'thin', browColor: '#231813', strain: true,
};
export const CUST4: Spec = {
  id: 'CD', H: 860, headR: 108, shoulderW: 290, hipW: 270,
  skin: '#c88d60', skinShade: '#a66e45',
  hair: 'combover', hairColor: '#2a1f1a',
  top: 'panjabi', topColor: '#b98fd6', topShade: '#9670b4', topAccent: '#6a4a8a', sleeve: 'long',
  bottom: 'pajama', bottomColor: '#fbf7ee', bottomAccent: '#e3dccb',
  shoe: 'sandal', shoeColor: '#5b3a24', browColor: '#2a1f1a', baggy: true, eyeScale: 0.95,
};
export const KID1: Spec = {
  id: 'K1', H: 560, headR: 118, shoulderW: 150, hipW: 140,
  skin: '#b97f52', skinShade: '#98623b',
  hair: 'curly', hairColor: '#1d1512',
  top: 'tshirt', topColor: '#9aa39a', topShade: '#7d867d', topAccent: '#9aa39a', sleeve: 'short',
  bottom: 'shorts', bottomColor: '#5a5048', bottomAccent: '#45403a',
  shoe: 'sandal', shoeColor: '#5b3a24', browColor: '#1d1512', eyeScale: 1.12, torn: true,
};
export const KID2: Spec = {
  id: 'K2', H: 540, headR: 116, shoulderW: 140, hipW: 135,
  skin: '#c48a5c', skinShade: '#a46c40',
  hair: 'pigtails', hairColor: '#1a1210', ribbon: '#d2402f',
  top: 'frock', topColor: '#b8a89a', topShade: '#9a8a7c', topAccent: '#8a7a6c', sleeve: 'short',
  bottom: 'skirt', bottomColor: '#b8a89a', bottomAccent: '#9a8a7c',
  shoe: 'sandal', shoeColor: '#5b3a24', browColor: '#1a1210', eyeScale: 1.15, lashes: true, torn: true,
};
export const KID3: Spec = {
  id: 'K3', H: 500, headR: 114, shoulderW: 135, hipW: 130,
  skin: '#c98a5a', skinShade: '#a96d43',
  hair: 'short', hairColor: '#231813',
  top: 'tshirt', topColor: '#a88a6a', topShade: '#8a6e52', topAccent: '#a88a6a', sleeve: 'short',
  bottom: 'shorts', bottomColor: '#4a5a6a', bottomAccent: '#3a4855',
  shoe: 'sandal', shoeColor: '#5b3a24', browColor: '#231813', eyeScale: 1.15, torn: true,
};
const PATCH = ['#e8504a', '#f2c94c', '#3d9be0', '#47b26b', '#b05fb6', '#ef8a3a', '#f6e7b8'];
export const KID1_NEW: Spec = {...KID1, id: 'K1N', top: 'panjabi', topColor: '#f2c94c', topShade: '#d6a92e', topAccent: '#c0392b', sleeve: 'long', bottom: 'pajama', bottomColor: '#fbf7ee', bottomAccent: '#e3dccb', torn: false, patches: PATCH};
export const KID2_NEW: Spec = {...KID2, id: 'K2N', topColor: '#e8504a', topShade: '#c23a36', topAccent: '#f2c94c', bottomColor: '#e8504a', torn: false, patches: PATCH};
export const KID3_NEW: Spec = {...KID3, id: 'K3N', top: 'panjabi', topColor: '#3d9be0', topShade: '#2f7ab5', topAccent: '#f2c94c', sleeve: 'long', bottom: 'pajama', bottomColor: '#fbf7ee', bottomAccent: '#e3dccb', torn: false, patches: PATCH};

// ───────── Story 11: জব্বার মামার অদ্ভুত ভাঙা মুড়ি ─────────
export const JABBAR: Spec = {
  id: 'JB', H: 800, headR: 128, shoulderW: 240, hipW: 220, belly: 18,
  skin: '#b8774a', skinShade: '#96592f',
  hair: 'short', hairColor: '#2b201a', hairGrey: '#cfc6ba',
  top: 'fatua', topColor: '#f0a43a', topShade: '#cf8424', topAccent: '#8c4f12', sleeve: 'rolled',
  bottom: 'lungi', bottomColor: '#2f6f8f', bottomAccent: '#77b3cf',
  shoe: 'sandal', shoeColor: '#5b3a24',
  mustache: 'bushy', beard: 'stubble', browColor: '#2b201a', gamcha: '#d8343a', eyeScale: 1.02,
};
export const SAJIB_KID: Spec = {
  id: 'SK', H: 560, headR: 116, shoulderW: 150, hipW: 136,
  skin: '#c48a5c', skinShade: '#a46c40',
  hair: 'short', hairColor: '#1d1512', cowlick: '#1d1512',
  top: 'school', topColor: '#ece8dc', topShade: '#cfc9b8', topAccent: '#ece8dc', sleeve: 'rolled',
  bottom: 'shorts', bottomColor: '#2b3a5e', bottomAccent: '#1f2b47',
  shoe: 'sandal', shoeColor: '#5b3a24', backpack: '#6b7a5a', browColor: '#1d1512', eyeScale: 1.2, scar: true, baggy: true,
};
export const SAJIB_MAN: Spec = {
  id: 'SM', H: 830, headR: 120, shoulderW: 215, hipW: 190,
  skin: '#c48a5c', skinShade: '#a46c40',
  hair: 'sidepart', hairColor: '#1d1512', cowlick: '#1d1512',
  top: 'shirt', topColor: '#8fb8e0', topShade: '#6f98c2', topAccent: '#5a7fa8', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#3a3f4e', bottomAccent: '#2a2e3a',
  shoe: 'shoe', shoeColor: '#2b2420', browColor: '#1d1512', eyeScale: 1.08, scar: true, tie: '#7a2f3a', tieLoose: true,
};
export const BORO_BHAI: Spec = {
  id: 'BB', H: 700, headR: 112, shoulderW: 185, hipW: 160,
  skin: '#c98d60', skinShade: '#a8703f',
  hair: 'slick', hairColor: '#1a1210',
  top: 'school', topColor: '#fbfbf7', topShade: '#d9dde3', topAccent: '#1e3266', sleeve: 'short',
  bottom: 'trousers', bottomColor: '#1e3266', bottomAccent: '#152447',
  shoe: 'shoe', shoeColor: '#1c1c1c', browColor: '#1a1210', eyeScale: 0.95,
};
export const MEYE: Spec = {
  id: 'MY', H: 600, headR: 114, shoulderW: 150, hipW: 145,
  skin: '#d9a172', skinShade: '#b9814f',
  hair: 'pigtails', hairColor: '#1d1512', ribbon: '#e2483c',
  top: 'frock', topColor: '#fbfbf7', topShade: '#d9dde3', topAccent: '#1e3266', sleeve: 'short',
  bottom: 'skirt', bottomColor: '#1e3266', bottomAccent: '#152447',
  shoe: 'shoe', shoeColor: '#2a2222', browColor: '#1d1512', eyeScale: 1.15, lashes: true,
};
export const SIR11: Spec = {
  id: 'HX', H: 810, headR: 124, shoulderW: 230, hipW: 230, belly: 30,
  skin: '#c98d60', skinShade: '#a8703f',
  hair: 'baldfringe', hairColor: '#5a524a', hairGrey: '#d8d2c8',
  top: 'shirt', topColor: '#f6f6f2', topShade: '#d8dbe0', topAccent: '#9aa2aa', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#3e4a5e', bottomAccent: '#2c3545',
  shoe: 'shoe', shoeColor: '#2b2420', mustache: 'bushy', glasses: true, browColor: '#7a726a', shawl: '#8a5a3a',
};
const SCH = {top: 'school' as const, topColor: '#fbfbf7', topShade: '#d9dde3', topAccent: '#1e3266', sleeve: 'short' as const, bottomColor: '#1e3266', bottomAccent: '#152447', shoe: 'shoe' as const, shoeColor: '#1c1c1c'};
export const SK1: Spec = {id: 'Q1', H: 540, headR: 114, shoulderW: 146, hipW: 136, skin: '#b97f52', skinShade: '#98623b', hair: 'curly', hairColor: '#1d1512', bottom: 'shorts', browColor: '#1d1512', eyeScale: 1.14, backpack: '#3d9be0', ...SCH};
export const SK2: Spec = {id: 'Q2', H: 530, headR: 114, shoulderW: 140, hipW: 135, skin: '#d39a6a', skinShade: '#b17a4c', hair: 'pigtails', hairColor: '#1a1210', ribbon: '#2f8a5a', bottom: 'skirt', browColor: '#1a1210', eyeScale: 1.16, lashes: true, ...SCH, top: 'frock'};
export const SK3: Spec = {id: 'Q3', H: 520, headR: 112, shoulderW: 140, hipW: 132, skin: '#c98a5a', skinShade: '#a96d43', hair: 'spiky', hairColor: '#231813', bottom: 'shorts', browColor: '#231813', eyeScale: 1.12, backpack: '#e8504a', ...SCH};
export const SK4: Spec = {id: 'Q4', H: 550, headR: 116, shoulderW: 150, hipW: 140, skin: '#c48a5c', skinShade: '#a46c40', hair: 'sidepart', hairColor: '#1d1512', bottom: 'shorts', browColor: '#1d1512', eyeScale: 1.1, backpack: '#f2c94c', ...SCH};
export const SK5: Spec = {id: 'Q5', H: 535, headR: 114, shoulderW: 142, hipW: 136, skin: '#b8774a', skinShade: '#96592f', hair: 'braid', hairColor: '#1a1210', ribbon: '#e2483c', bottom: 'skirt', browColor: '#1a1210', eyeScale: 1.16, lashes: true, ...SCH, top: 'frock'};
export const SADKID: Spec = {id: 'Q6', H: 545, headR: 114, shoulderW: 146, hipW: 136, skin: '#d39a6a', skinShade: '#b17a4c', hair: 'short', hairColor: '#231813', bottom: 'shorts', browColor: '#231813', eyeScale: 1.14, backpack: '#47b26b', ...SCH};
export const VENDOR_NOW: Spec = {
  id: 'VN', H: 790, headR: 118, shoulderW: 205, hipW: 185,
  skin: '#c08458', skinShade: '#9c6740',
  hair: 'short', hairColor: '#1d1512',
  top: 'tshirt', topColor: '#3d9be0', topShade: '#2f7ab5', topAccent: '#3d9be0', sleeve: 'short',
  bottom: 'lungi', bottomColor: '#4a5a3a', bottomAccent: '#7a8a5a',
  shoe: 'sandal', shoeColor: '#4b3424', cap: '#2f6fd0', browColor: '#1d1512', beard: 'stubble',
};

// ───────── Story 12: রাশেদ ভাইয়ের "একটা কথা ছিল" ─────────
export const R12: Spec = {
  id: 'R2', H: 830, headR: 118, shoulderW: 212, hipW: 182,
  skin: '#c98e60', skinShade: '#a8703f',
  hair: 'sidepart', hairColor: '#1d1512',
  top: 'shirt', topColor: '#a9c6d8', topShade: '#86a7bc', topAccent: '#7d9db3', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#4a4f5c', bottomAccent: '#363a45',
  shoe: 'shoe', shoeColor: '#211c1a', beard: 'stubble', browColor: '#1d1512', eyeScale: 0.98,
};
export const R12_HOME: Spec = {...R12, id: 'R3', top: 'tshirt', topColor: '#8a9a7a', topShade: '#6e7e60', topAccent: '#8a9a7a', sleeve: 'short', bottom: 'lungi', bottomColor: '#3a5a8a', bottomAccent: '#7a9ac8', shoe: 'sandal', shoeColor: '#5a3a24'};
export const R12_EID: Spec = {...R12, id: 'R4', top: 'panjabi', topColor: '#e9e2cf', topShade: '#cdc4ab', topAccent: '#b9ae90', bottom: 'pajama', bottomColor: '#f4f0e6', bottomAccent: '#dbd5c6', shoe: 'sandal', shoeColor: '#6a4426'};
export const TANIM: Spec = {
  id: 'TN', H: 790, headR: 118, shoulderW: 198, hipW: 175,
  skin: '#d39a6a', skinShade: '#b17a4c',
  hair: 'spiky', hairColor: '#1a1210',
  top: 'tshirt', topColor: '#f2b632', topShade: '#d49820', topAccent: '#f2b632', sleeve: 'short',
  bottom: 'jeans', bottomColor: '#3f6aa6', bottomAccent: '#2f5285',
  shoe: 'sneaker', shoeColor: '#f4f4f4', backpack: '#2f8a6f', browColor: '#1a1210', eyeScale: 1.08,
};
export const TANIM_EID: Spec = {...TANIM, id: 'TE', top: 'panjabi', topColor: '#5aa9d6', topShade: '#3f86b2', topAccent: '#f2d27a', sleeve: 'long', bottom: 'pajama', bottomColor: '#fbf7ee', bottomAccent: '#e3dccb', shoe: 'sandal', shoeColor: '#7a4a2e', backpack: undefined};
export const RUMI: Spec = {
  id: 'RM', H: 760, headR: 114, shoulderW: 170, hipW: 168,
  skin: '#d6a074', skinShade: '#b5804f',
  hair: 'orna', hairColor: '#1a1210', orna: '#e86a8a',
  top: 'kameez', topColor: '#7a5bc4', topShade: '#5f43a3', topAccent: '#f2c94c', sleeve: 'long',
  bottom: 'salwar', bottomColor: '#efe8d6', bottomAccent: '#d4ccb6',
  shoe: 'sandal', shoeColor: '#7a4a2e', lashes: true, browColor: '#1a1210', eyeScale: 1.08, lips: '#b04a5a',
};
export const AMMA: Spec = {
  id: 'AM', H: 740, headR: 120, shoulderW: 205, hipW: 215, belly: 18,
  skin: '#c4875b', skinShade: '#a16a42',
  hair: 'orna', hairColor: '#8a8178', orna: '#f1ece0',
  top: 'saree', topColor: '#f1ece0', topShade: '#d6cfbd', topAccent: '#e9e2d2', sleeve: 'short',
  bottom: 'sareeSkirt', bottomColor: '#f1ece0', bottomAccent: '#2f7a5a',
  shoe: 'sandal', shoeColor: '#5a3a24', browColor: '#6a625a', eyeScale: 0.95, lips: '#9a5a52',
};
export const KALU: Spec = {
  id: 'KL', H: 790, headR: 124, shoulderW: 228, hipW: 210, belly: 10,
  skin: '#8e5a36', skinShade: '#6e4224',
  hair: 'short', hairColor: '#3a332d', hairGrey: '#bdb5aa',
  top: 'fatua', topColor: '#e8e2d2', topShade: '#c9c1ad', topAccent: '#a89f88', sleeve: 'short',
  bottom: 'lungi', bottomColor: '#5a3a6a', bottomAccent: '#9a7aaa',
  shoe: 'sandal', shoeColor: '#4b3424',
  mustache: 'bushy', beard: 'stubble', browColor: '#3a332d', towel: '#d8343a', eyeScale: 1.0,
};
export const KHALA: Spec = {
  id: 'KH', H: 750, headR: 120, shoulderW: 210, hipW: 220, belly: 24,
  skin: '#b97f52', skinShade: '#98623b',
  hair: 'orna', hairColor: '#2a211d', orna: '#d8543a',
  top: 'saree', topColor: '#f0a43a', topShade: '#d08424', topAccent: '#f6c060', sleeve: 'short',
  bottom: 'sareeSkirt', bottomColor: '#f0a43a', bottomAccent: '#a83a2a',
  shoe: 'sandal', shoeColor: '#5a3a24', browColor: '#2a211d', lips: '#9a3a3a', teep: undefined,
};
export const FRIEND1: Spec = {
  id: 'F1', H: 780, headR: 116, shoulderW: 195, hipW: 175,
  skin: '#c48a5c', skinShade: '#a46c40', hair: 'curly', hairColor: '#1d1512',
  top: 'tshirt', topColor: '#3f9a8c', topShade: '#2f7a6e', topAccent: '#3f9a8c', sleeve: 'short',
  bottom: 'jeans', bottomColor: '#2f3e5e', bottomAccent: '#233049', shoe: 'sneaker', shoeColor: '#e9e4da', browColor: '#1d1512',
};
export const FRIEND2: Spec = {
  id: 'F2', H: 760, headR: 114, shoulderW: 172, hipW: 168,
  skin: '#d9a172', skinShade: '#b9814f', hair: 'orna', hairColor: '#1d1512', orna: '#3d9be0',
  top: 'kameez', topColor: '#f2f0ea', topShade: '#d8d4c8', topAccent: '#3d9be0', sleeve: 'long',
  bottom: 'salwar', bottomColor: '#3d9be0', bottomAccent: '#2f7ab5', shoe: 'sandal', shoeColor: '#7a4a2e', lashes: true, browColor: '#1d1512', lips: '#a8414f',
};
export const COLLEAGUE: Spec = {
  id: 'CL', H: 800, headR: 120, shoulderW: 215, hipW: 200, belly: 16,
  skin: '#bf8457', skinShade: '#9d6740', hair: 'combover', hairColor: '#2a1f1a',
  top: 'shirt', topColor: '#f4f6f8', topShade: '#d0d7df', topAccent: '#c9d2dc', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#3a3f4e', bottomAccent: '#2a2e3a', shoe: 'shoe', shoeColor: '#2b2420', mustache: 'thin', browColor: '#2a1f1a', tie: '#2f5aa8',
};

// ───────── Story 13: বড় ছেলে ─────────
export const BABA: Spec = {
  id: 'BA', H: 760, headR: 118, shoulderW: 196, hipW: 190,
  skin: '#b97c4f', skinShade: '#94603a',
  hair: 'short', hairColor: '#cfc9be', hairGrey: '#e6e2da',
  top: 'fatua', topColor: '#ddd6c2', topShade: '#bdb49c', topAccent: '#a89f88', sleeve: 'short',
  bottom: 'lungi', bottomColor: '#4a5f7a', bottomAccent: '#7a8fac',
  shoe: 'sandal', shoeColor: '#4b3424',
  mustache: 'bushy', beard: 'white', browColor: '#d9d4ca', towel: '#c9473a', eyeScale: 0.96, glasses: true,
};

// ───────── Story 14: আমার খিদে নেই ─────────
export const RAFI_BIG: Spec = {
  id: 'RF', H: 830, headR: 118, shoulderW: 215, hipW: 185,
  skin: '#c98d60', skinShade: '#a76f45', hair: 'sidepart', hairColor: '#1d1512',
  top: 'shirt', topColor: '#e8eef6', topShade: '#c5d0de', topAccent: '#3a4a6a', sleeve: 'long',
  bottom: 'trousers', bottomColor: '#3b4252', bottomAccent: '#2b303b',
  shoe: 'shoe', shoeColor: '#2b2420', beard: 'stubble', tie: '#3a4a6a', tieLoose: true, browColor: '#1d1512',
};
export const RAFI_HOME: Spec = {...RAFI_BIG, id: 'RFH', top: 'tshirt', topColor: '#e8eef6', topShade: '#c5d0de', topAccent: '#e8eef6', sleeve: 'short', bottom: 'pajama', bottomColor: '#4a5266', bottomAccent: '#363c4d', shoe: 'sandal', shoeColor: '#5a3a24', tie: undefined, tieLoose: false};
export const RAFI_KID: Spec = {
  id: 'RK', H: 610, headR: 118, shoulderW: 170, hipW: 160,
  skin: '#c98d60', skinShade: '#a76f45', hair: 'short', hairColor: '#1d1512',
  top: 'tshirt', topColor: '#7aa0b8', topShade: '#5f8299', topAccent: '#7aa0b8', sleeve: 'short',
  bottom: 'shorts', bottomColor: '#7a6a52', bottomAccent: '#5f523f',
  shoe: 'sandal', shoeColor: '#5a3a24', browColor: '#1d1512', eyeScale: 1.14, patches: ['#b98a5a'],
};
export const RAFI_TEEN: Spec = {...RAFI_KID, id: 'RT', H: 740, headR: 116, shoulderW: 195, hipW: 170, top: 'shirt', topColor: '#d8d2c2', topShade: '#b5ae9a', topAccent: '#a89f88', bottom: 'trousers', bottomColor: '#4a4f5c', bottomAccent: '#363a45', shoe: 'sandal', patches: undefined};
export const BABA48: Spec = {
  id: 'B48', H: 790, headR: 118, shoulderW: 205, hipW: 185,
  skin: '#a8714a', skinShade: '#865632', hair: 'short', hairColor: '#241a15', hairGrey: '#8a8178',
  top: 'fatua', topColor: '#d9d2bc', topShade: '#b8af94', topAccent: '#a39a82', sleeve: 'short',
  bottom: 'lungi', bottomColor: '#4a5f7a', bottomAccent: '#7a8fac', shoe: 'sandal', shoeColor: '#4b3424',
  mustache: 'thin', browColor: '#241a15', towel: '#c9473a', eyeScale: 0.96,
};
export const BABA68: Spec = {
  ...BABA48, id: 'B68', H: 760, hair: 'short', hairColor: '#e8e4dc', hairGrey: '#f2efe8', top: 'panjabi', topColor: '#f2efe8', topShade: '#d6d1c4', topAccent: '#bdb6a6',
  sleeve: 'long', mustache: 'none', glasses: true, browColor: '#d9d4ca', towel: '#c9473a', pocket: true,
};
export const MITU: Spec = {
  ...TANHA, id: 'MT', topColor: '#f2c94c', topShade: '#d6a92e', topAccent: '#c0392b', bottomColor: '#f2c94c', bottomAccent: '#d6a92e', ribbon: '#e2483c', backpack: undefined, H: 540,
};
export const AUNT14: Spec = {...KHALA, id: 'AU', topColor: '#6aa88a', topShade: '#4d8a6c', topAccent: '#9fcfb4', bottomColor: '#6aa88a', bottomAccent: '#c9473a', orna: '#c9473a', H: 740};
