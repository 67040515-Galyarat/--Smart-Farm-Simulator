import type { CropDefinition, CropId, RankInfo, WeatherInfo } from './types';

export const STARTING_CASH = 10000;
export const TOTAL_MONTHS = 12;
export const PLOT_COUNT = 4;
export const BASE_UPKEEP_COST = 300;
export const INSURANCE_COST = 600;
export const MAX_STORAGE_SLOTS = 8;

export const THAI_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

export const CROPS: Record<CropId, CropDefinition> = {
  rice: {
    id: 'rice',
    name: 'ข้าวหอมมะลิ',
    shortName: 'ข้าว',
    emoji: '🌾',
    seedCost: 1500,
    growthMonths: 2,
    basePrice: 3800,
    waterCost: 250,
    fertilizerCost: 450,
    trapCost: 350,
    droughtVulnerability: 18,
    pestVulnerability: 20,
    stormVulnerability: 12,
    spoilageRate: 0,
    resilienceLabel: 'ทนทานสูง',
    tip: 'เก็บเข้าคลังได้ไม่เสื่อมราคา เหมาะเป็นฐานรายได้มั่นคง',
    accentHex: '#C7922E',
  },
  durian: {
    id: 'durian',
    name: 'ทุเรียนหมอนทอง',
    shortName: 'ทุเรียน',
    emoji: '🍈',
    seedCost: 3500,
    growthMonths: 4,
    basePrice: 12200,
    waterCost: 400,
    fertilizerCost: 800,
    trapCost: 550,
    droughtVulnerability: 28,
    pestVulnerability: 32,
    stormVulnerability: 24,
    spoilageRate: 0.08,
    resilienceLabel: 'ความเสี่ยงสูง · ผลตอบแทนสูง',
    tip: 'ใช้เวลานาน 4 เดือน ควรมีเงินสดสำรองและทำประกันป้องกันภัย',
    accentHex: '#6E8B3D',
  },
  hydro: {
    id: 'hydro',
    name: 'ผักไฮโดรโปนิกส์',
    shortName: 'ผักสลัด',
    emoji: '🥬',
    seedCost: 1100,
    growthMonths: 1,
    basePrice: 2350,
    waterCost: 200,
    fertilizerCost: 350,
    trapCost: 300,
    droughtVulnerability: 24,
    pestVulnerability: 26,
    stormVulnerability: 16,
    spoilageRate: 0.15,
    resilienceLabel: 'หมุนเงินเร็ว · เน่าเสียง่าย',
    tip: 'เก็บเกี่ยวได้ทุกเดือน ช่วยหมุนกระแสเงินสด แต่เก็บในคลังนานจะเสื่อมราคา',
    accentHex: '#3D8C5C',
  },
};

export const CROP_ORDER: CropId[] = ['hydro', 'rice', 'durian'];

export const WEATHERS: WeatherInfo[] = [
  {
    id: 'sunny',
    name: 'แดดอ่อนอากาศดี',
    emoji: '☀️',
    description: 'แสงแดดเหมาะกับการสังเคราะห์แสง พืชเจริญเติบโตตามปกติ',
    isHazard: false,
    tip: 'รดน้ำตามรอบเพื่อให้สุขภาพพืชเต็มร้อย',
  },
  {
    id: 'rainy',
    name: 'ฝนตกชุ่มฉ่ำ',
    emoji: '🌧️',
    description: 'ประหยัดค่าน้ำ! พืชทุกแปลงได้รับความชื้นเพิ่มอัตโนมัติ',
    isHazard: false,
    tip: 'นำงบที่ประหยัดได้ไปใส่ปุ๋ยหรือทำประกันรับเดือนถัดไป',
  },
  {
    id: 'breeze',
    name: 'อากาศเย็นสบาย',
    emoji: '🍃',
    description: 'สภาพอากาศเป็นใจ ต้นพืชแข็งแรงและมีโอกาสผลผลิตคุณภาพดี',
    isHazard: false,
    tip: 'เหมาะสำหรับการปลูกพืชที่ไวต่ออากาศอย่างผักและทุเรียน',
  },
  {
    id: 'drought',
    name: 'แดดจัดฝนทิ้งช่วง',
    emoji: '🥵',
    description: 'แปลงที่ไม่ได้รดน้ำจะเสียสุขภาพมากขึ้นกว่าปกติ',
    isHazard: true,
    tip: 'ควรรดน้ำให้ครบทุกแปลงก่อนกดจบเดือน',
  },
  {
    id: 'storm',
    name: 'พายุฝนลมแรง',
    emoji: '⛈️',
    description: 'ลมแรงอาจกระทบสุขภาพพืชโดยเฉพาะพืชที่ยังไม่มีประกัน',
    isHazard: true,
    tip: 'ประกันภัยพืชผลช่วยลดผลกระทบและชดเชยความเสียหายได้',
  },
];

export const RANKS: RankInfo[] = [
  {
    title: 'เจ้าสัว AgriTech',
    badgeEmoji: '👑',
    summary: 'บริหารความเสี่ยง กระแสเงินสด และจังหวะตลาดได้ระดับมืออาชีพ',
    minProfit: 24000,
  },
  {
    title: 'เถ้าแก่สวนทุเรียน',
    badgeEmoji: '🏆',
    summary: 'วางแผนระยะยาวเก่ง สร้างกำไรก้อนโตได้เหนือกว่าค่าเฉลี่ย',
    minProfit: 14000,
  },
  {
    title: 'พ่อค้าตลาดเกษตร',
    badgeEmoji: '💼',
    summary: 'อ่านจังหวะราคาตลาดได้ดี เก็บเกี่ยวและขายได้คุ้มค่า',
    minProfit: 7000,
  },
  {
    title: 'นักปลูกพอเพียง',
    badgeEmoji: '🌿',
    summary: 'คุมต้นทุนได้ดี ประคองฟาร์มตลอด 12 เดือนอย่างมีกำไร',
    minProfit: 1500,
  },
  {
    title: 'เกษตรกรมือใหม่',
    badgeEmoji: '🌱',
    summary: 'เริ่มต้นได้ดี ลองปรับสัดส่วนพืชและจังหวะการขายในรอบหน้า',
    minProfit: -999999,
  },
];

export const BANKRUPT_RANK: RankInfo = {
  title: 'บทเรียนกระแสเงินสด',
  badgeEmoji: '📉',
  summary: 'เงินทุนติดลบก่อนครบ 12 เดือน ลองกระจายความเสี่ยงด้วยพืชหมุนเร็วและสำรองเงินสด',
  minProfit: -999999,
};
