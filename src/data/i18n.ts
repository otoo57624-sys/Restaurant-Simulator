import { ShiftPhase } from '../core/GameTime';
import { IngredientId } from './ingredients';
import { CookingStationType, RecipeId, SpiceLevel } from './recipes';
import { StationId } from './stations';
import type { DishEvaluationResult } from '../systems/CookingSystem';

export type LanguageCode = 'th' | 'en';

export interface StationTextEntry {
  readonly name: string;
  readonly description: string;
  readonly actionHint: string;
}

export interface RecipeTextEntry {
  readonly name: string;
  readonly subtitle: string;
  readonly secretVariantName: string;
  readonly secretVariantDesc: string;
}

export interface TranslationDictionary {
  readonly gameTitle: string;
  readonly gameSubtitle: string;
  readonly phaseTag: string;
  readonly startNewNight: string;
  readonly continueNight: string;
  readonly settingsButton: string;
  readonly backToTitle: string;
  readonly hud: {
    readonly nightLabel: (night: number) => string;
    readonly timeLabel: (hhmm: string) => string;
    readonly cashLabel: (amount: number) => string;
    readonly reputationLabel: (rep: number) => string;
    readonly shopOpen: string;
    readonly shopClosed: string;
    readonly speedLabel: (speed: number) => string;
    readonly phases: Record<ShiftPhase, string>;
    readonly inspectPrompt: (stationName: string) => string;
    readonly inspectTapButton: string;
    readonly quickTimeButton: string;
    readonly aromaLabel: (value: number) => string;
    readonly ticketBoardButton: string;
    readonly carryingTrayLabel: string;
    readonly carryingDishLabel: string;
    readonly tempBadge: (temp: number) => string;
  };
  readonly settings: {
    readonly title: string;
    readonly close: string;
    readonly languageLabel: string;
    readonly thaiOption: string;
    readonly englishOption: string;
    readonly viewportScaleLabel: string;
    readonly autoModeLabel: string;
    readonly autoModeActive: string;
    readonly scaleValueLabel: (percent: number) => string;
    readonly audioTitle: string;
    readonly masterVolume: string;
    readonly musicVolume: string;
    readonly sfxVolume: string;
    readonly muteLabel: string;
    readonly unmuteLabel: string;
    readonly controlsTitle: string;
    readonly moveHint: string;
    readonly interactHint: string;
    readonly quickHint: string;
    readonly settingsHint: string;
    readonly touchHint: string;
  };
  readonly stations: Record<StationId, StationTextEntry>;
  readonly ingredients: Record<IngredientId, string>;
  readonly recipes: Record<RecipeId, RecipeTextEntry>;
  readonly cooking: {
    readonly stationBadges: Record<CookingStationType, string>;
    readonly spiceTitle: string;
    readonly spiceLabels: Record<SpiceLevel, string>;
    readonly friedEggLabel: string;
    readonly secretVariantLabel: string;
    readonly secretLockedHint: string;
    readonly masteryLevel: (level: number) => string;
    readonly masteryMax: string;
    readonly cookedCount: (count: number) => string;
    readonly prepTitle: string;
    readonly prepSubtitle: string;
    readonly freshnessScore: (score: number) => string;
    readonly grabTrayButton: string;
    readonly replaceHandWarning: string;
    readonly showAllRecipes: string;
    readonly wokTitle: string;
    readonly wokHeatPrompt: string;
    readonly wokSeasonPrompt: string;
    readonly wokPlatePrompt: string;
    readonly wokSweetZone: string;
    readonly wokOverheat: string;
    readonly wokActionHeat: string;
    readonly wokActionSeason: string;
    readonly wokActionPlate: string;
    readonly boilerActiveTitle: string;
    readonly boilerSimmering: string;
    readonly boilerPeakReady: string;
    readonly boilerOverboiled: string;
    readonly boilerLiftButton: string;
    readonly drinkTitle: string;
    readonly drinkScoopPrompt: string;
    readonly drinkPourPrompt: string;
    readonly drinkMilkPrompt: string;
    readonly drinkActionScoop: string;
    readonly drinkActionPour: string;
    readonly drinkActionMilk: string;
    readonly passTitle: string;
    readonly passSubtitle: string;
    readonly practiceBoardTitle: string;
    readonly refreshTickets: string;
    readonly passSlotsTitle: string;
    readonly emptyPassSlot: string;
    readonly placeOnPass: string;
    readonly pickUpDish: string;
    readonly serveAndEvaluate: string;
    readonly noDishReadyHint: string;
    readonly handTrayReadyHint: string;
    readonly evalTitle: string;
    readonly evalTicketMatched: string;
    readonly evalMasteryGained: (xp: number) => string;
    readonly evalSecretUnlocked: string;
    readonly evalClose: string;
    readonly pillars: {
      readonly taste: string;
      readonly freshness: string;
      readonly temperature: string;
      readonly presentation: string;
      readonly total: string;
    };
    readonly feedback: Record<DishEvaluationResult['feedbackKey'], string>;
  };
  readonly service: {
    readonly liveOrdersTitle: string;
    readonly liveOrdersEmpty: string;
    readonly tableBadge: (tableNumber: number) => string;
    readonly takeOrderPrompt: (tableNumber: number) => string;
    readonly serveTablePrompt: (tableNumber: number) => string;
    readonly seatedCountBadge: (count: number) => string;
    readonly earnedCashText: (base: number, tip: number) => string;
    readonly repDeltaText: (delta: number) => string;
    readonly photoSnappedBadge: string;
    readonly rankStampLabel: (rank: string, score: number) => string;
    readonly orderTakenToast: (tableNumber: number, dishName: string) => string;
    readonly customerWalkedOutToast: string;
    readonly collapseOrders: string;
    readonly expandOrders: (count: number) => string;
    readonly eggShort: string;
    readonly liveTableTag: string;
    readonly openDinerHint: string;
  };
}

/**
 * Complete Thai (th) and English (en) localization dictionary.
 * Strictly enforces bilateral spaces before and after every number and English/Latin word in Thai text.
 */
export const I18N: Record<LanguageCode, TranslationDictionary> = {
  th: {
    gameTitle: 'LAST ORDER',
    gameSubtitle: 'คืนสุดท้ายยังไม่มาถึง',
    phaseTag: 'เปิดเตาต้อนรับคนนอนดึก • ย่านซอย 2 AM',
    startNewNight: 'เริ่มกะดึกใหม่',
    continueNight: 'เล่นต่อจากคืนล่าสุด',
    settingsButton: 'ตั้งค่า',
    backToTitle: 'กลับหน้าแรก',
    hud: {
      nightLabel: (night) => `คืนที่ ${night}`,
      timeLabel: (hhmm) => `เวลา ${hhmm} น.`,
      cashLabel: (amount) => `เงินสด ${amount} บาท`,
      reputationLabel: (rep) => `ชื่อเสียง ${rep}`,
      shopOpen: 'เปิดร้าน',
      shopClosed: 'ปิดร้าน',
      speedLabel: (speed) => `ความเร็ว ${speed} เท่า`,
      phases: {
        PRE_OPENING: 'เตรียมร้านก่อนเปิด',
        NIGHT_SHIFT: 'เปิดขายรอบดึก',
        CLOSING_TIME: 'ใกล้เวลาปิดร้าน',
      },
      inspectPrompt: (stationName) => `กด E หรือ แตะ เพื่อใช้งาน ${stationName}`,
      inspectTapButton: 'ใช้งาน',
      quickTimeButton: 'เร่งเวลา',
      aromaLabel: (value) => `กลิ่นหอมหน้าร้าน ${Math.round(value)} %`,
      ticketBoardButton: 'กระดานออเดอร์',
      carryingTrayLabel: 'ถือถาดเตรียมปรุง',
      carryingDishLabel: 'ถือจานพร้อมเสิร์ฟ',
      tempBadge: (temp) => `ความร้อน ${Math.round(temp)} %`,
    },
    settings: {
      title: 'ตั้งค่าระบบ',
      close: 'ปิด',
      languageLabel: 'ภาษา',
      thaiOption: 'ไทย',
      englishOption: 'English',
      viewportScaleLabel: 'ขนาดการแสดงผล',
      autoModeLabel: 'เปิดโหมด Auto อัตโนมัติ',
      autoModeActive: 'Auto',
      scaleValueLabel: (percent) => `ปรับสเกล ${percent} %`,
      audioTitle: 'ระดับเสียง',
      masterVolume: 'เสียงรวม',
      musicVolume: 'ดนตรีและบรรยากาศ',
      sfxVolume: 'เอฟเฟกต์',
      muteLabel: 'ปิดเสียง',
      unmuteLabel: 'เปิดเสียง',
      controlsTitle: 'การควบคุม',
      moveHint: 'เดิน : กดปุ่ม WASD หรือ ลูกศร',
      interactHint: 'โต้ตอบ : กดปุ่ม E หรือ Enter',
      quickHint: 'เร่งเวลา : กดปุ่ม Space',
      settingsHint: 'ตั้งค่า : กดปุ่ม Esc',
      touchHint: 'หน้าจอสัมผัส : ใช้จอยสติ๊กซ้าย และปุ่มขวา',
    },
    stations: {
      wok: {
        name: 'เตากระทะเหล็กไฟแรง',
        description: 'เตาแก๊สคู่พร้อมกระทะเหล็กสำหรับผัดกะเพรา ข้าวผัด และไข่เจียว',
        actionHint: 'ถือถาดเตรียมปรุงมาที่เตา หรือกด E เพื่อเปิดเมนูเตรียมวัตถุดิบ',
      },
      boiler: {
        name: 'หม้อต้มน้ำซุป',
        description: 'หม้อต้มเดือดปุดๆ สำหรับต้มยำมาม่าหมูกรอบรสเข้มข้น',
        actionHint: 'นำถาดมาม่ามาลงหม้อ แล้วกลับมายกเมื่อแถบเดือดถึงโซนสีทอง',
      },
      drink: {
        name: 'เคาน์เตอร์เครื่องดื่ม',
        description: 'ชงชาไทยเย็นและกาแฟโบราณเย็นราดนมข้นหอมมัน',
        actionHint: 'ถือถาดเครื่องดื่มมาชงด้วยจังหวะ 2 ขั้นตอน',
      },
      fridge: {
        name: 'ตู้แช่วัตถุดิบ',
        description: 'เลือกหยิบวัตถุดิบสดและเตรียมถาดปรุงเมนูทั้ง 6 รายการ',
        actionHint: 'กด E เพื่อเปิดคลังวัตถุดิบและจัดถาดเตรียมปรุง',
      },
      prep: {
        name: 'โต๊ะเตรียมวัตถุดิบ',
        description: 'เขียงไม้ มีดปังตอ ครกหิน และใบกะเพราสดพร้อมปรุง',
        actionHint: 'กด E เพื่อจัดถาดเตรียมปรุง ปรับระดับความเผ็ด และไข่ดาว',
      },
      pass: {
        name: 'ช่องเสิร์ฟอาหาร',
        description: 'โคมอุ่นจาน 3 ช่อง และกระดานออเดอร์ทดสอบคุณภาพอาหาร 4 ด้าน',
        actionHint: 'กด E เพื่อวางพักจาน หรือเสิร์ฟประเมินคะแนนอาหาร',
      },
      table_1: {
        name: 'โต๊ะไม้หมายเลข 1',
        description: 'โต๊ะนั่งสำหรับลูกค้าประจำ พร้อมพวงเครื่องปรุงครบชุด',
        actionHint: 'รองรับลูกค้าได้สูงสุด 4 ที่นั่ง',
      },
      table_2: {
        name: 'โต๊ะไม้หมายเลข 2',
        description: 'โต๊ะกลางร้านใต้แสงไฟทังสเตนอุ่นสบายตา',
        actionHint: 'รองรับลูกค้าได้สูงสุด 4 ที่นั่ง',
      },
      table_3: {
        name: 'โต๊ะไม้หมายเลข 3',
        description: 'โต๊ะริมทางเดินใกล้ประตูร้าน มองเห็นวิวซอยยามดึก',
        actionHint: 'รองรับลูกค้าได้สูงสุด 4 ที่นั่ง',
      },
      door_sign: {
        name: 'ป้ายหน้าร้าน เปิด - ปิด',
        description: 'พลิกป้ายหน้าร้านเพื่อสลับสถานะและชมควันหอมหน้าร้านยามดึก',
        actionHint: 'กดโต้ตอบเพื่อสลับช่วงเวลา 16:00 ถึง 04:00 น.',
      },
    },
    ingredients: {
      minced_pork: 'หมูสับ',
      crispy_pork: 'หมูกรอบ',
      chicken: 'เนื้อไก่',
      egg: 'ไข่ไก่สด',
      jasmine_rice: 'ข้าวหอมมะลิ',
      instant_noodles: 'เส้นมาม่า',
      holy_basil: 'ใบกะเพรา',
      chili_garlic: 'พริกกระเทียมตำ',
      spring_onion_kale: 'ต้นหอมและคะน้า',
      fish_oyster_sauce: 'ซอสปรุงรส',
      dark_soy_sugar: 'ซีอิ๊วดำและน้ำตาล',
      thai_tea_leaf: 'ใบชาไทย',
      roasted_coffee: 'กาแฟคั่วบด',
      condensed_milk_ice: 'นมข้นและน้ำแข็ง',
    },
    recipes: {
      pad_kra_pao: {
        name: 'ผัดกะเพราหมูสับ',
        subtitle: 'กะเพราไฟแรงคั่วพริกกระเทียมหอมฉุย ราดข้าวหอมมะลิ',
        secretVariantName: 'สูตรลับ : กะเพราพริกแห้งคั่วกระทะ',
        secretVariantDesc: 'เพิ่มพริกแห้งคั่วหอมทะลุซอย ยกระดับกลิ่น Wok Hei และรสชาติ',
      },
      thai_fried_rice: {
        name: 'ข้าวผัดไข่ไก่',
        subtitle: 'ข้าวเรียงเม็ดผัดไฟแรง คุมจังหวะไม่ให้ติดกระทะ',
        secretVariantName: 'สูตรลับ : ข้าวผัดเนยกระเทียมไฟลุก',
        secretVariantDesc: 'เม็ดข้าวเคลือบกลิ่นหอมกระทะและเนยกระเทียมอย่างลงตัว',
      },
      thai_omelette: {
        name: 'ข้าวไข่เจียวหมูสับ',
        subtitle: 'ไข่เจียวฟูกรอบนอกนุ่มในคู่ข้าวสวยร้อนๆ',
        secretVariantName: 'สูตรลับ : ไข่เจียวคอนโดกรอบทอง',
        secretVariantDesc: 'ฟูกรอบสีเหลืองทองระดับตำนานรอบดึก',
      },
      tom_yum_mama: {
        name: 'ต้มยำมาม่าหมูกรอบ',
        subtitle: 'น้ำซุปต้มยำหม้อไฟเข้มข้น ใส่หมูกรอบและไข่ลวก',
        secretVariantName: 'สูตรลับ : ต้มยำน้ำข้นมันกุ้งพริกเผา',
        secretVariantDesc: 'น้ำซุปเข้มข้นหอมเครื่องต้มยำและมันกุ้ง',
      },
      thai_iced_tea: {
        name: 'ชาไทยเย็น',
        subtitle: 'ชานมสีส้มสดเข้มข้น แยกชั้นนมสดบนน้ำแข็งป่น',
        secretVariantName: 'สูตรลับ : ชาชักฟองนุ่ม',
        secretVariantDesc: 'ฟองนมนุ่มละมุนและกลิ่นชาไทยเข้มข้นพิเศษ',
      },
      thai_iced_coffee: {
        name: 'กาแฟโบราณเย็น',
        subtitle: 'กาแฟคั่วเข้มชงถุงผ้าโบราณ ตัดรสหวานมันนมข้น',
        secretVariantName: 'สูตรลับ : กาแฟถุงผ้าคั่วถ่าน',
        secretVariantDesc: 'กลิ่นคั่วหอมลึก ปลุกความสดชื่นให้คนนอนดึก',
      },
    },
    cooking: {
      stationBadges: {
        wok: 'กระทะ Wok',
        boiler: 'หม้อต้ม',
        drink: 'เครื่องดื่ม',
      },
      spiceTitle: 'ระดับความเผ็ด',
      spiceLabels: {
        mild: 'เผ็ดน้อย',
        medium: 'เผ็ดกลาง',
        hellfire: 'เผ็ดนรก',
      },
      friedEggLabel: 'โปะไข่ดาวกรอบ',
      secretVariantLabel: 'เปิดใช้สูตรลับร้าน',
      secretLockedHint: 'ปลดล็อกเมื่อความชำนาญถึงระดับ 3',
      masteryLevel: (level) => `ความชำนาญระดับ ${level}`,
      masteryMax: 'ระดับสูงสุด 5',
      cookedCount: (count) => `ทำสำเร็จ ${count} จาน`,
      prepTitle: 'จัดถาดเตรียมปรุง',
      prepSubtitle: 'เลือกเมนู วัตถุดิบสด และระดับเครื่องปรุงเพื่อถือไปประจำเตา',
      freshnessScore: (score) => `ความสด ${score} %`,
      grabTrayButton: 'หยิบถาดเตรียมปรุง',
      replaceHandWarning: 'วางหรือส่งของที่ถืออยู่ก่อน จึงจะหยิบถาดใหม่ได้',
      showAllRecipes: 'ดูเมนูทั้งหมด 6 รายการ',
      wokTitle: 'มินิเกมกระทะไฟแรง Wok Hei',
      wokHeatPrompt: 'กด Space หรือ แตะ เมื่อเข็มความร้อนเข้าสู่โซนสีทองเพื่อสะบัดกระทะไฟลุก',
      wokSeasonPrompt: 'กด Space หรือ แตะ ให้ตรงเป้าความเผ็ดของใบออเดอร์',
      wokPlatePrompt: 'กด Space หรือ แตะ เพื่อตักเสิร์ฟลงจานเมลามีน',
      wokSweetZone: 'โซนไฟลุก Wok Hei',
      wokOverheat: 'ระวังไหม้!',
      wokActionHeat: 'สะบัดกระทะ!',
      wokActionSeason: 'ใส่เครื่องปรุง!',
      wokActionPlate: 'ตักใส่จาน!',
      boilerActiveTitle: 'หม้อต้มกำลังเดือด',
      boilerSimmering: 'กำลังเคี่ยวน้ำซุป...',
      boilerPeakReady: 'เดือดได้ที่แล้ว! กดยกหม้อได้เลย',
      boilerOverboiled: 'ต้มนานเกินไป! รีบยกหม้อขึ้น',
      boilerLiftButton: 'ยกหม้อต้มเสิร์ฟ',
      drinkTitle: 'มินิเกมชงเครื่องดื่ม',
      drinkScoopPrompt: 'ขั้นที่ 1 : กด Space หรือ แตะ ตรงกึ่งกลางเพื่อตักน้ำแข็งใส่แก้ว',
      drinkPourPrompt: 'ขั้นที่ 2 : กด Space หรือ แตะ ตรงกึ่งกลางเพื่อชงชาหรือกาแฟโบราณ',
      drinkMilkPrompt: 'ขั้นที่ 3 : กด Space หรือ แตะ ตรงกึ่งกลางเพื่อราดนมข้นหอมมัน',
      drinkActionScoop: 'ตักน้ำแข็ง!',
      drinkActionPour: 'เทน้ำชง!',
      drinkActionMilk: 'ราดนมสด!',
      passTitle: 'ช่องเสิร์ฟอาหารและกระดานออเดอร์',
      passSubtitle: 'วางพักจานใต้โคมอุ่น หรือเลือกจานเพื่อประเมินคุณภาพ 4 ด้าน',
      practiceBoardTitle: 'กระดานออเดอร์ฝึกมือ',
      refreshTickets: 'สุ่มออเดอร์ใหม่',
      passSlotsTitle: 'จานบนเคาน์เตอร์อุ่น',
      emptyPassSlot: 'ช่องวางว่าง',
      placeOnPass: 'วางพักจานที่ถือบนเคาน์เตอร์',
      pickUpDish: 'หยิบจาน',
      serveAndEvaluate: 'เสิร์ฟและตรวจคะแนน',
      noDishReadyHint: 'ปรุงอาหารเสร็จแล้วถือมาที่ช่องเสิร์ฟเพื่อตรวจคะแนนคุณภาพ',
      handTrayReadyHint: 'คุณกำลังถือถาดเตรียมปรุง เดินไปที่เตากระทะ หม้อต้ม หรือมุมเครื่องดื่ม',
      evalTitle: 'ผลประเมินคุณภาพอาหาร',
      evalTicketMatched: 'ตรงตามใบออเดอร์ฝึกมือ! ได้รับโบนัสรสชาติและ XP พิเศษ',
      evalMasteryGained: (xp) => `ได้รับค่าความชำนาญ +${xp} XP`,
      evalSecretUnlocked: 'ปลดล็อกสูตรลับระดับ 3 ประจำเมนูนี้แล้ว!',
      evalClose: 'ตกลงและทำจานต่อไป',
      pillars: {
        taste: 'รสชาติ',
        freshness: 'ความสด',
        temperature: 'อุณหภูมิ',
        presentation: 'หน้าตาอาหาร',
        total: 'คะแนนรวม',
      },
      feedback: {
        rank_s_wok_hei: 'กลิ่นกระทะ Wok Hei หอมฟุ้งทะลุซอย! ระดับตำนานร้านโต้รุ่ง',
        rank_s_clean: 'ปรุงได้อย่างประณีตทุกขั้นตอน รสชาติและอุณหภูมิสมบูรณ์แบบ',
        rank_a: 'จานนี้อร่อยมาก! อีกนิดเดียวจะแตะระดับ S แล้ว',
        rank_b: 'รสชาติใช้ได้ตามมาตรฐาน ลองเล็งโซนสีทองให้แม่นขึ้นอีกนิด',
        rank_c_burnt: 'ไฟแรงเกินไปจนมีกลิ่นไหม้ ระวังอย่าปล่อยเข็มเลยโซนสีทอง',
        rank_c_cold: 'อาหารเริ่มเย็นแล้ว รีบนำเสิร์ฟทันทีหลังปรุงเสร็จ',
      },
    },
    service: {
      liveOrdersTitle: 'บิลออเดอร์โต๊ะลูกค้า',
      liveOrdersEmpty: 'ยังไม่มีบิลค้างเสิร์ฟ เปิดร้านหรือผัดเรียกกลิ่นหอมได้เลย',
      tableBadge: (tableNumber) => `โต๊ะ ${tableNumber}`,
      takeOrderPrompt: (tableNumber) => `กด E หรือ แตะ เพื่อรับออเดอร์โต๊ะ ${tableNumber}`,
      serveTablePrompt: (tableNumber) => `กด E หรือ แตะ เพื่อเสิร์ฟอาหารโต๊ะ ${tableNumber}`,
      seatedCountBadge: (count) => `ลูกค้านั่ง ${count} คน`,
      earnedCashText: (base, tip) =>
        tip > 0 ? `+${base} บาท +${tip} ทิป` : `+${base} บาท`,
      repDeltaText: (delta) =>
        delta >= 0 ? `+${delta} ชื่อเสียง` : `ลด ${Math.abs(delta)} ชื่อเสียง`,
      photoSnappedBadge: 'ถ่ายรูปจานระดับ S !',
      rankStampLabel: (rank, score) => `ระดับ ${rank} ( ${score} / 100 )`,
      orderTakenToast: (tableNumber, dishName) =>
        `จดออเดอร์โต๊ะ ${tableNumber} : ${dishName}`,
      customerWalkedOutToast: 'ลูกค้าหมดความอดทนเดินออกจากร้าน (ลด 2 ชื่อเสียง)',
      collapseOrders: 'พับเก็บ',
      expandOrders: (count) => `บิลโต๊ะ ${count} ใบ`,
      eggShort: 'ไข่ดาว',
      liveTableTag: 'โหมดขายจริงรอบดึก',
      openDinerHint: 'พลิกป้ายหน้าร้านหรือรอเวลา 18:00 น. เพื่อเปิดรับลูกค้ารอบดึก',
    },
  },
  en: {
    gameTitle: 'LAST ORDER',
    gameSubtitle: 'The Final Night Has Not Yet Come',
    phaseTag: 'Firing Up the Wok for Night Owls • Soi 2 AM',
    startNewNight: 'Start New Night',
    continueNight: 'Continue Last Night',
    settingsButton: 'Settings',
    backToTitle: 'Title Screen',
    hud: {
      nightLabel: (night) => `Night ${night}`,
      timeLabel: (hhmm) => `${hhmm}`,
      cashLabel: (amount) => `Cash: ${amount} THB`,
      reputationLabel: (rep) => `Reputation: ${rep}`,
      shopOpen: 'OPEN',
      shopClosed: 'CLOSED',
      speedLabel: (speed) => `${speed}x Speed`,
      phases: {
        PRE_OPENING: 'Pre-Opening Prep',
        NIGHT_SHIFT: 'Night Shift',
        CLOSING_TIME: 'Closing Time',
      },
      inspectPrompt: (stationName) => `Press E / Tap to Use ${stationName}`,
      inspectTapButton: 'Use',
      quickTimeButton: 'Speed',
      aromaLabel: (value) => `Street Aroma ${Math.round(value)}%`,
      ticketBoardButton: 'Tickets',
      carryingTrayLabel: 'Carrying Prep Tray',
      carryingDishLabel: 'Carrying Dish',
      tempBadge: (temp) => `Temp ${Math.round(temp)}%`,
    },
    settings: {
      title: 'Settings',
      close: 'Close',
      languageLabel: 'Language',
      thaiOption: 'ไทย',
      englishOption: 'English',
      viewportScaleLabel: 'Viewport Scale',
      autoModeLabel: 'Auto Fit Scale',
      autoModeActive: 'Auto',
      scaleValueLabel: (percent) => `Scale ${percent}%`,
      audioTitle: 'Audio Mix',
      masterVolume: 'Master',
      musicVolume: 'Music & Ambience',
      sfxVolume: 'Sound FX',
      muteLabel: 'Mute',
      unmuteLabel: 'Unmute',
      controlsTitle: 'Controls',
      moveHint: 'Move: WASD or Arrow Keys',
      interactHint: 'Interact: E or Enter',
      quickHint: 'Clock Speed: Space',
      settingsHint: 'Settings: Esc',
      touchHint: 'Touch: Left Thumbstick & Right Buttons',
    },
    stations: {
      wok: {
        name: 'Wok Stove',
        description: 'Dual cast-iron gas wok burner seasoned for high-flame Thai stir-fries.',
        actionHint: 'Bring a Prep Tray here to fire up the wok, or press E to prep',
      },
      boiler: {
        name: 'Soup Boiler',
        description: 'Simmering pork-bone and Tom Yum stockpots steaming through the night.',
        actionHint: 'Drop a Tom Yum tray in to simmer, then lift at the golden peak band',
      },
      drink: {
        name: 'Drink Counter',
        description: 'Brewing Thai iced tea and dark roasted coffee poured over crushed ice.',
        actionHint: 'Bring a Drink Prep Tray for a snappy 2-tap pour and ice swirl',
      },
      fridge: {
        name: 'Ingredient Fridge',
        description: 'Chilled glass-door cooler stocked with fresh herbs, meats, and eggs.',
        actionHint: 'Press E to inspect freshness and grab a Prep Tray',
      },
      prep: {
        name: 'Prep Counter',
        description: 'Hardwood butcher block, cleaver, stone mortar, and fresh holy basil.',
        actionHint: 'Press E to pick one of 6 starter recipes and customize spice or egg',
      },
      pass: {
        name: 'Serving Pass',
        description: 'Heated 3-slot stainless pass and Practice Ticket Board for 4-pillar scoring.',
        actionHint: 'Press E to rest warm plates or serve and evaluate dish quality',
      },
      table_1: {
        name: 'Wooden Table 1',
        description: 'Corner table with red stools and full Thai condiment caddy.',
        actionHint: 'Seats up to 4 guests',
      },
      table_2: {
        name: 'Wooden Table 2',
        description: 'Center dining table beneath warm tungsten bulbs.',
        actionHint: 'Seats up to 4 guests',
      },
      table_3: {
        name: 'Wooden Table 3',
        description: 'Street-view table beside the entrance overlooking the midnight soi.',
        actionHint: 'Seats up to 4 guests',
      },
      door_sign: {
        name: 'Front Door / Open-Close Sign',
        description: 'Flip the storefront sign to toggle Open/Closed and watch aroma smoke drift outside.',
        actionHint: 'Interact to sweep lighting from 16:00 to 04:00',
      },
    },
    ingredients: {
      minced_pork: 'Minced Pork',
      crispy_pork: 'Crispy Pork Belly',
      chicken: 'Chicken Breast',
      egg: 'Fresh Farm Egg',
      jasmine_rice: 'Jasmine Rice',
      instant_noodles: 'Instant Noodles',
      holy_basil: 'Holy Basil',
      chili_garlic: 'Crushed Chili & Garlic',
      spring_onion_kale: 'Spring Onion & Kale',
      fish_oyster_sauce: 'Fish & Oyster Sauce',
      dark_soy_sugar: 'Dark Soy & Sugar',
      thai_tea_leaf: 'Thai Tea Leaf',
      roasted_coffee: 'Dark Roast Coffee',
      condensed_milk_ice: 'Condensed Milk & Ice',
    },
    recipes: {
      pad_kra_pao: {
        name: 'Pad Kra Pao (Minced Pork)',
        subtitle: 'Fiery wok-tossed holy basil pork over steamed jasmine rice',
        secretVariantName: 'Secret: Roasted Dried-Chili Kra Pao',
        secretVariantDesc: 'Blistered dried chilies double the midnight street aroma and Wok Hei punch',
      },
      thai_fried_rice: {
        name: 'Thai Fried Rice',
        subtitle: 'High-heat wok-kissed jasmine rice with chicken, egg, and kale',
        secretVariantName: 'Secret: Garlic-Butter Wok Fried Rice',
        secretVariantDesc: 'Toasted garlic butter glazes every grain without sticking',
      },
      thai_omelette: {
        name: 'Thai Omelette on Rice',
        subtitle: 'Crispy-edged golden minced pork omelette served piping hot',
        secretVariantName: 'Secret: Crispy Souffle Condo Omelette',
        secretVariantDesc: 'Puffed lace edges and airy golden center',
      },
      tom_yum_mama: {
        name: 'Tom Yum Mama Crispy Pork',
        subtitle: 'Creamy spicy noodle pot topped with crispy pork belly and egg',
        secretVariantName: 'Secret: Chili-Paste Prawn Oil Broth',
        secretVariantDesc: 'Rich umami tom yum broth perfuming the entire counter',
      },
      thai_iced_tea: {
        name: 'Thai Iced Tea',
        subtitle: 'Sweet spiced amber tea crowned with evaporated milk over ice',
        secretVariantName: 'Secret: Pulled Frothy Cha Chak',
        secretVariantDesc: 'Silky micro-foam top with extra deep tea aromatics',
      },
      thai_iced_coffee: {
        name: 'Thai Iced Coffee',
        subtitle: 'Traditional sock-brewed dark roast sweetened with condensed milk',
        secretVariantName: 'Secret: Charcoal-Roasted Oliang Cream',
        secretVariantDesc: 'Bold smoky roast built for the 2 AM shift',
      },
    },
    cooking: {
      stationBadges: {
        wok: 'Wok Stove',
        boiler: 'Soup Boiler',
        drink: 'Drink Bar',
      },
      spiceTitle: 'Spice Level',
      spiceLabels: {
        mild: 'Mild',
        medium: 'Medium',
        hellfire: 'Hellfire',
      },
      friedEggLabel: 'Add Crispy Fried Egg',
      secretVariantLabel: 'Use Secret Variant',
      secretLockedHint: 'Unlocks at Dish Mastery Lv 3',
      masteryLevel: (level) => `Mastery Lv ${level}`,
      masteryMax: 'Max Lv 5',
      cookedCount: (count) => `${count} cooked`,
      prepTitle: 'Prep Tray Drawer',
      prepSubtitle: 'Select a starter dish, inspect fresh ingredients, and carry to its station',
      freshnessScore: (score) => `Freshness ${score}%`,
      grabTrayButton: 'Grab Prep Tray',
      replaceHandWarning: 'Finish or place what you are holding before grabbing a new tray',
      showAllRecipes: 'Show All 6 Recipes',
      wokTitle: 'Wok Hei Blaze Mini-Game',
      wokHeatPrompt: 'Press Space or Tap inside the Golden Zone to ignite Wok Hei!',
      wokSeasonPrompt: 'Press Space or Tap on the ticket spice marker!',
      wokPlatePrompt: 'Press Space or Tap to plate onto the melamine dish!',
      wokSweetZone: 'Wok Hei Zone',
      wokOverheat: 'Burning!',
      wokActionHeat: 'Toss Wok!',
      wokActionSeason: 'Season!',
      wokActionPlate: 'Plate Dish!',
      boilerActiveTitle: 'Boiler Simmering',
      boilerSimmering: 'Simmering broth...',
      boilerPeakReady: 'Peak Boil! Lift pot now!',
      boilerOverboiled: 'Overboiling! Lift immediately!',
      boilerLiftButton: 'Lift Pot',
      drinkTitle: 'Drink Counter Rhythm',
      drinkScoopPrompt: 'Step 1: Press Space or Tap near center to scoop crushed ice',
      drinkPourPrompt: 'Step 2: Press Space or Tap near center to pour tea or coffee base',
      drinkMilkPrompt: 'Step 3: Press Space or Tap near center to swirl condensed milk',
      drinkActionScoop: 'Scoop Ice!',
      drinkActionPour: 'Pour Base!',
      drinkActionMilk: 'Swirl Milk!',
      passTitle: 'Serving Pass & Practice Tickets',
      passSubtitle: 'Rest hot plates under heat lamps or serve to test 4-pillar quality scoring',
      practiceBoardTitle: 'Practice Ticket Board',
      refreshTickets: 'New Tickets',
      passSlotsTitle: 'Heat-Lamp Pass Slots',
      emptyPassSlot: 'Empty Slot',
      placeOnPass: 'Place Held Dish on Pass',
      pickUpDish: 'Pick Up',
      serveAndEvaluate: 'Serve & Evaluate',
      noDishReadyHint: 'Cook a dish first and bring it here to evaluate quality & gain Mastery XP',
      handTrayReadyHint: 'You are holding a Prep Tray. Walk to the Wok, Boiler, or Drink Counter!',
      evalTitle: 'Dish Quality Evaluation',
      evalTicketMatched: 'Matched Practice Ticket! Bonus taste & Mastery XP earned!',
      evalMasteryGained: (xp) => `Mastery Gained: +${xp} XP`,
      evalSecretUnlocked: 'Lv 3 Secret Variant Unlocked for this Dish!',
      evalClose: 'Continue Cooking',
      pillars: {
        taste: 'Taste',
        freshness: 'Freshness',
        temperature: 'Temperature',
        presentation: 'Presentation',
        total: 'Total Score',
      },
      feedback: {
        rank_s_wok_hei: 'Blazing Wok Hei aroma drifted down the street! True midnight street legend.',
        rank_s_clean: 'Impeccable timing, freshness, and temperature from stove to pass.',
        rank_a: 'Delicious plate! One crisp touch closer to an S-Rank masterpiece.',
        rank_b: 'Solid street standard. Aim closer to the golden sweet spot next fire.',
        rank_c_burnt: 'Scorched in the wok! Toss earlier before the needle enters red.',
        rank_c_cold: 'Dish cooled down too much before serving. Plate and serve hot!',
      },
    },
    service: {
      liveOrdersTitle: 'Live Table Orders',
      liveOrdersEmpty: 'No active table slips. Open the sign or fire up the wok!',
      tableBadge: (tableNumber) => `Table ${tableNumber}`,
      takeOrderPrompt: (tableNumber) => `Press E / Tap to Take Order (Table ${tableNumber})`,
      serveTablePrompt: (tableNumber) => `Press E / Tap to Serve Table ${tableNumber}`,
      seatedCountBadge: (count) => `${count} Seated`,
      earnedCashText: (base, tip) =>
        tip > 0 ? `+${base} THB +${tip} Tip` : `+${base} THB`,
      repDeltaText: (delta) =>
        delta >= 0 ? `+${delta} Rep` : `${delta} Rep`,
      photoSnappedBadge: 'Rank S Photo!',
      rankStampLabel: (rank, score) => `Rank ${rank} (${score}/100)`,
      orderTakenToast: (tableNumber, dishName) =>
        `Table ${tableNumber} Order: ${dishName}`,
      customerWalkedOutToast: 'A guest walked out after waiting too long (-2 Rep)',
      collapseOrders: 'Hide',
      expandOrders: (count) => `Orders (${count})`,
      eggShort: 'Fried Egg',
      liveTableTag: 'Live Night Shift',
      openDinerHint: 'Flip the front sign or wait until 18:00 to welcome night-shift guests',
    },
  },
};
