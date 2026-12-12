import { LanguageCode } from './i18n';
import { RecipeId, SpiceLevel } from './recipes';

export type CustomerArchetypeId =
  | 'office_worker'
  | 'uni_student'
  | 'delivery_rider'
  | 'neighborhood_uncle'
  | 'midnight_visitor';

export type CustomerAccessoryType =
  | 'tie'
  | 'hoodie_backpack'
  | 'rider_vest_helmet'
  | 'shoulder_towel'
  | 'trench_cap';

export interface CustomerVisualPalette {
  readonly skinBase: string;
  readonly skinLight: string;
  readonly skinShadow: string;
  readonly hairBase: string;
  readonly hairHighlight: string;
  readonly hairDeep: string;
  readonly shirtBase: string;
  readonly shirtLight: string;
  readonly shirtDeep: string;
  readonly pantsBase: string;
  readonly pantsDeep: string;
  readonly shoeColor: string;
  readonly accentColor: string;
  readonly accentLight: string;
  readonly accessory: CustomerAccessoryType;
}

export interface CustomerReactionLines {
  readonly name: string;
  readonly sniffAroma: string;
  readonly orderedLine: string;
  readonly rankS: string;
  readonly rankA: string;
  readonly rankB: string;
  readonly wrongMod: string;
  readonly coldOrBurnt: string;
  readonly angryLeave: string;
}

export interface CustomerArchetypeConfig {
  readonly id: CustomerArchetypeId;
  readonly walkSpeed: number;
  readonly decidingSeconds: number;
  readonly orderTakePatienceSeconds: number;
  readonly foodPatienceSeconds: number;
  readonly eatSeconds: number;
  readonly baseTipThb: number;
  readonly tipMultiplier: number;
  readonly photoChanceOnRankS: number;
  readonly pairSpawnChance: number;
  readonly aromaSusceptibility: number;
  readonly favoriteRecipes: readonly RecipeId[];
  readonly spiceWeights: Record<SpiceLevel, number>;
  readonly friedEggChance: number;
  readonly peakWindow: 'evening' | 'midnight' | 'late' | 'any';
  readonly palette: CustomerVisualPalette;
  readonly copy: Record<LanguageCode, CustomerReactionLines>;
}

export const ARCHETYPE_BY_ID: Record<CustomerArchetypeId, CustomerArchetypeConfig> = {
  office_worker: {
    id: 'office_worker',
    walkSpeed: 58,
    decidingSeconds: 2.0,
    orderTakePatienceSeconds: 44,
    foodPatienceSeconds: 68,
    eatSeconds: 8.5,
    baseTipThb: 14,
    tipMultiplier: 1.35,
    photoChanceOnRankS: 0.75,
    pairSpawnChance: 0.25,
    aromaSusceptibility: 1.15,
    favoriteRecipes: ['pad_kra_pao', 'thai_iced_coffee', 'thai_fried_rice'],
    spiceWeights: { mild: 0.25, medium: 0.5, hellfire: 0.25 },
    friedEggChance: 0.72,
    peakWindow: 'evening',
    palette: {
      skinBase: '#e6ac7e',
      skinLight: '#f7cca6',
      skinShadow: '#c48358',
      hairBase: '#211c2b',
      hairHighlight: '#3b324f',
      hairDeep: '#130f1a',
      shirtBase: '#dbeafe',
      shirtLight: '#f8fafc',
      shirtDeep: '#93c5fd',
      pantsBase: '#1e293b',
      pantsDeep: '#0f172a',
      shoeColor: '#18181b',
      accentColor: '#9f1239',
      accentLight: '#e11d48',
      accessory: 'tie',
    },
    copy: {
      th: {
        name: 'พนักงานออฟฟิศกะดึก',
        sniffAroma: 'หอมกะเพรามาก แวะกินก่อนกลับบ้านดีกว่า',
        orderedLine: 'ขอจานร้อนๆ เลยนะครับ เลิกงานมาหิวมาก',
        rankS: 'กะเพราหอมกลิ่นกระทะมากครับ เหมือนได้ชาร์จพลังเลย!',
        rankA: 'อร่อยมากครับ รสชาติเข้มข้นกำลังดี',
        rankB: 'ทานง่ายอิ่มท้องดีครับ ขอบคุณนะ',
        wrongMod: 'อ้าว สั่งไว้อีกแบบนึงนะ แต่ไม่เป็นไรครับ',
        coldOrBurnt: 'จานนี้เย็นชืดไปหน่อยนะ เสียดายจัง',
        angryLeave: 'รอนานเกินไปแล้วครับ ขอตัวกลับก่อนนะ',
      },
      en: {
        name: 'Late-Shift Office Worker',
        sniffAroma: 'That basil aroma pulled me right off the sidewalk!',
        orderedLine: 'Hot off the wok, please. Long shift tonight.',
        rankS: 'The wok aroma on this basil stir-fry is incredible!',
        rankA: 'Rich, balanced flavor. Just what I needed after overtime.',
        rankB: 'Solid midnight meal. Appreciate it!',
        wrongMod: 'Ah, not quite what I ordered, but I will manage.',
        coldOrBurnt: 'A bit cold or overdone... shame.',
        angryLeave: 'Sorry, waited too long. Heading home.',
      },
    },
  },
  uni_student: {
    id: 'uni_student',
    walkSpeed: 54,
    decidingSeconds: 2.5,
    orderTakePatienceSeconds: 56,
    foodPatienceSeconds: 86,
    eatSeconds: 10.5,
    baseTipThb: 9,
    tipMultiplier: 0.95,
    photoChanceOnRankS: 1.0,
    pairSpawnChance: 0.35,
    aromaSusceptibility: 1.1,
    favoriteRecipes: ['thai_omelette', 'thai_iced_tea', 'tom_yum_mama'],
    spiceWeights: { mild: 0.4, medium: 0.45, hellfire: 0.15 },
    friedEggChance: 0.35,
    peakWindow: 'midnight',
    palette: {
      skinBase: '#ecc097',
      skinLight: '#fae0c4',
      skinShadow: '#c99367',
      hairBase: '#2d2238',
      hairHighlight: '#4e3c61',
      hairDeep: '#181121',
      shirtBase: '#2563eb',
      shirtLight: '#60a5fa',
      shirtDeep: '#1d4ed8',
      pantsBase: '#334155',
      pantsDeep: '#1e293b',
      shoeColor: '#e2e8f0',
      accentColor: '#ca8a04',
      accentLight: '#facc15',
      accessory: 'hoodie_backpack',
    },
    copy: {
      th: {
        name: 'นักศึกษาติวสอบ',
        sniffAroma: 'กลิ่นหอมทะลุร้านมาเลย แวะเติมพลังก่อนอ่านหนังสือต่อ',
        orderedLine: 'ขอแบบจัดเต็มเลยนะครับ พรุ่งนี้มีสอบเช้า',
        rankS: 'ถ่ายรูปลงสตอรี่แป๊บ น่ากินสุดๆ เลยครับ!',
        rankA: 'อร่อยมากครับ คุ้มค่าสุดๆ มีแรงอ่านต่อแล้ว',
        rankB: 'โอเคเลยครับ กินอิ่มกำลังดี',
        wrongMod: 'อันนี้ผิดสูตรไปนิดนึงนะ แต่ยังกินได้อยู่ครับ',
        coldOrBurnt: 'อื้อ เย็นไปหน่อยเลยแฮะ',
        angryLeave: 'ขอโทษนะครับ ต้องรีบกลับไปปั่นงานต่อแล้ว',
      },
      en: {
        name: 'Night-Owl University Student',
        sniffAroma: 'Smells amazing out here. Brain fuel before finals!',
        orderedLine: 'Something comforting, please. Cramming all night.',
        rankS: 'Snapping a photo of this! Looks unreal!',
        rankA: 'So good! Totally worth staying up for.',
        rankB: 'Tasty and filling. Thanks!',
        wrongMod: 'Oops, slightly different order, still tasty though.',
        coldOrBurnt: 'Oof, tastes a bit burnt or lukewarm...',
        angryLeave: 'Gotta run back to study, sorry!',
      },
    },
  },
  delivery_rider: {
    id: 'delivery_rider',
    walkSpeed: 74,
    decidingSeconds: 1.4,
    orderTakePatienceSeconds: 34,
    foodPatienceSeconds: 50,
    eatSeconds: 6.5,
    baseTipThb: 16,
    tipMultiplier: 1.45,
    photoChanceOnRankS: 0.65,
    pairSpawnChance: 0.0,
    aromaSusceptibility: 1.2,
    favoriteRecipes: ['thai_fried_rice', 'pad_kra_pao', 'thai_iced_coffee'],
    spiceWeights: { mild: 0.2, medium: 0.45, hellfire: 0.35 },
    friedEggChance: 0.65,
    peakWindow: 'any',
    palette: {
      skinBase: '#d69769',
      skinLight: '#edb387',
      skinShadow: '#ad6d44',
      hairBase: '#1b1824',
      hairHighlight: '#352f45',
      hairDeep: '#0d0b12',
      shirtBase: '#15803d',
      shirtLight: '#22c55e',
      shirtDeep: '#14532d',
      pantsBase: '#1c1917',
      pantsDeep: '#0c0a09',
      shoeColor: '#292524',
      accentColor: '#eab308',
      accentLight: '#fef08a',
      accessory: 'rider_vest_helmet',
    },
    copy: {
      th: {
        name: 'ไรเดอร์ส่งอาหาร',
        sniffAroma: 'โห กลิ่นกระทะเตะจมูกมาก ขอพักเบรกจานด่วนเลย',
        orderedLine: 'ขอไวๆ นิดนึงนะครับ เดี๋ยวต้องรับงานรอบดึกต่อ',
        rankS: 'ไวด้วยอร่อยด้วย เอาทิปไปเลยครับเชฟ!',
        rankA: 'รสจัดสะใจมาก หายเหนื่อยเลยครับ!',
        rankB: 'อิ่มไวดีครับ ขอบคุณมาก',
        wrongMod: 'รีบอยู่นะเนี่ย สั่งไว้อีกแบบแต่อะไรก็กินได้ครับ',
        coldOrBurnt: 'ไม่ค่อยร้อนเลยแฮะ เสียเวลาวิ่งงาน',
        angryLeave: 'งานเด้งแล้วครับ รอไม่ไหวจริงๆ ขอไปก่อน!',
      },
      en: {
        name: 'Midnight Delivery Rider',
        sniffAroma: 'That wok smoke hit my helmet from the street!',
        orderedLine: 'Make it quick if you can, next ping is coming!',
        rankS: 'Fast AND sizzling hot! Huge tip for the chef!',
        rankA: 'Bold punchy flavor! Woke me right up!',
        rankB: 'Quick fuel, back on the bike soon.',
        wrongMod: 'Wrong modifier, buddy, but I am too hungry to care.',
        coldOrBurnt: 'Cold plate on a busy night... tough break.',
        angryLeave: 'Order pinged! Cannot wait any longer!',
      },
    },
  },
  neighborhood_uncle: {
    id: 'neighborhood_uncle',
    walkSpeed: 46,
    decidingSeconds: 2.8,
    orderTakePatienceSeconds: 60,
    foodPatienceSeconds: 92,
    eatSeconds: 12.0,
    baseTipThb: 12,
    tipMultiplier: 1.15,
    photoChanceOnRankS: 0.55,
    pairSpawnChance: 0.2,
    aromaSusceptibility: 1.0,
    favoriteRecipes: ['tom_yum_mama', 'thai_iced_tea', 'thai_omelette'],
    spiceWeights: { mild: 0.45, medium: 0.4, hellfire: 0.15 },
    friedEggChance: 0.45,
    peakWindow: 'any',
    palette: {
      skinBase: '#d4956a',
      skinLight: '#eab188',
      skinShadow: '#a66b43',
      hairBase: '#64748b',
      hairHighlight: '#cbd5e1',
      hairDeep: '#475569',
      shirtBase: '#f1f5f9',
      shirtLight: '#ffffff',
      shirtDeep: '#cbd5e1',
      pantsBase: '#78350f',
      pantsDeep: '#451a03',
      shoeColor: '#44403c',
      accentColor: '#b91c1c',
      accentLight: '#fca5a5',
      accessory: 'shoulder_towel',
    },
    copy: {
      th: {
        name: 'คุณลุงประจำซอย',
        sniffAroma: 'คืนนี้ผัดหอมฟุ้งไปทั้งซอยเลยนะหลาน',
        orderedLine: 'เอาแบบรสมือเดิมเลยหลาน ลุงนั่งรอได้สบาย',
        rankS: 'สุดยอดฝีมือ! น้ำซุปและกลิ่นกระทะเหมือนร้านในตำนานเลย',
        rankA: 'อร่อยกลมกล่อมมากหลาน กินแล้วอุ่นใจดีแท้',
        rankB: 'ใช้ได้ๆ ซอยเรายังมีร้านดีๆ เปิดดึกอยู่',
        wrongMod: 'หลานคงยุ่งเลยใส่ผิดไปหน่อย ลุงกินได้หมดแหละ',
        coldOrBurnt: 'วันนี้ดูรีบไปหน่อยนะหลาน ไฟแรงเกินนิดนึง',
        angryLeave: 'สงสัยคืนนี้คนเยอะ ลุงเดินไปดูร้านปากซอยก่อนนะ',
      },
      en: {
        name: 'Neighborhood Uncle',
        sniffAroma: 'Your wok smoke floats all the way down our alley!',
        orderedLine: 'No rush, kid. Cook it with heart like always.',
        rankS: 'Masterful! Tastes just like the legendary old night stalls!',
        rankA: 'Warm and comforting. Makes this alley feel alive.',
        rankB: 'Not bad at all, good honest midnight food.',
        wrongMod: 'Must be busy tonight, mixed up the extras a bit.',
        coldOrBurnt: 'A little scorched or cool tonight, careful with the flame.',
        angryLeave: 'Looks too packed tonight. Uncle will head home.',
      },
    },
  },
  midnight_visitor: {
    id: 'midnight_visitor',
    walkSpeed: 56,
    decidingSeconds: 2.2,
    orderTakePatienceSeconds: 42,
    foodPatienceSeconds: 66,
    eatSeconds: 9.5,
    baseTipThb: 28,
    tipMultiplier: 1.85,
    photoChanceOnRankS: 0.95,
    pairSpawnChance: 0.0,
    aromaSusceptibility: 1.3,
    favoriteRecipes: ['pad_kra_pao', 'tom_yum_mama', 'thai_fried_rice', 'thai_iced_coffee'],
    spiceWeights: { mild: 0.15, medium: 0.35, hellfire: 0.5 },
    friedEggChance: 0.8,
    peakWindow: 'late',
    palette: {
      skinBase: '#e3b086',
      skinLight: '#f5cfa8',
      skinShadow: '#ba8257',
      hairBase: '#18181b',
      hairHighlight: '#3f3f46',
      hairDeep: '#09090b',
      shirtBase: '#27272a',
      shirtLight: '#3f3f46',
      shirtDeep: '#18181b',
      pantsBase: '#09090b',
      pantsDeep: '#000000',
      shoeColor: '#18181b',
      accentColor: '#0e7490',
      accentLight: '#38bdf8',
      accessory: 'trench_cap',
    },
    copy: {
      th: {
        name: 'ลูกค้าปริศนายามดึก',
        sniffAroma: 'แสงไฟนีออนกับกลิ่นคั่วกระทะ... ร้านนี้ยังมีชีวิตอยู่สินะ',
        orderedLine: 'ขอตามที่สั่งเป๊ะๆ นะ ฉันชอบความสมบูรณ์แบบ',
        rankS: 'ยอดเยี่ยมไร้ที่ติ... คืนนี้ร้านนี้สมควรได้ทิปพิเศษ',
        rankA: 'รสมือแม่นยำและสดใหม่ดีมาก น่าประทับใจ',
        rankB: 'พอใช้ได้ แต่ยังดึงเสน่ห์ของจานนี้ได้มากกว่านี้',
        wrongMod: 'รายละเอียดยังไม่ตรงตามที่ขอไปนะ ระวังหน่อย',
        coldOrBurnt: 'ความร้อนและกลิ่นยังไม่ถึงเกณฑ์ น่าผิดหวัง',
        angryLeave: 'เวลาไม่คอยใคร ฉันต้องไปก่อนแล้ว',
      },
      en: {
        name: 'Mysterious Midnight Visitor',
        sniffAroma: 'Neon rain and drifting wok smoke... this diner still breathes.',
        orderedLine: 'Exact specifications, please. Details matter at 2 AM.',
        rankS: 'Immaculate craft. Every pillar sang. Take this extra tip.',
        rankA: 'Sharp execution and vivid freshness. Impressive.',
        rankB: 'Passable, though this dish holds deeper potential.',
        wrongMod: 'You missed my exact modifier preference.',
        coldOrBurnt: 'Temperature and execution fell short tonight.',
        angryLeave: 'Midnight waits for no one. Farewell.',
      },
    },
  },
};

export const CUSTOMER_ARCHETYPES: readonly CustomerArchetypeConfig[] = [
  ARCHETYPE_BY_ID.office_worker,
  ARCHETYPE_BY_ID.uni_student,
  ARCHETYPE_BY_ID.delivery_rider,
  ARCHETYPE_BY_ID.neighborhood_uncle,
  ARCHETYPE_BY_ID.midnight_visitor,
];
