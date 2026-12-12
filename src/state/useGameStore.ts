import { create } from 'zustand';
import { AudioVolumeSettings } from '../audio/ProceduralAudioEngine';
import { ShiftPhase } from '../core/GameTime';
import { GameSceneId } from '../core/SceneManager';
import { LanguageCode } from '../data/i18n';
import {
  createInitialFreshnessMap,
  IngredientFreshnessMap,
} from '../data/ingredients';
import { CookingStationType } from '../data/recipes';
import { StationId } from '../data/stations';
import {
  BoilerSession,
  CarriedItem,
  CookedDishItem,
  createInitialMasteryMap,
  DishEvaluationResult,
  DrinkSession,
  MasteryMap,
  PracticeTicket,
  WokSession,
} from '../systems/CookingSystem';
import { LiveOrder } from '../systems/OrderSystem';
import { CustomerArchetypeId } from '../data/customerArchetypes';

const STORAGE_KEY = 'last_order_phase1_state_v1';

export type ControlMode = 'auto' | 'pc' | 'touch';

export interface PlayerSettings {
  readonly language: LanguageCode;
  readonly autoScale: boolean;
  readonly viewportScale: number; // 0.5 .. 1.5
  readonly audio: AudioVolumeSettings;
  readonly controlMode: ControlMode;
}

export interface HudTelemetry {
  readonly nightNumber: number;
  readonly formattedTime: string;
  readonly phase: ShiftPhase;
  readonly isOpen: boolean;
  readonly cash: number;
  readonly reputation: number;
  readonly timeSpeed: 1 | 8;
  readonly activeStationId: StationId | null;
  readonly inspectedStationId: StationId | null;
}

export interface CookingUiSnapshot {
  readonly streetAromaAppeal: number;
  readonly carried: CarriedItem | null;
  readonly passSlots: readonly CookedDishItem[];
  readonly tickets: readonly PracticeTicket[];
  readonly activeWok: WokSession | null;
  readonly activeBoiler: BoilerSession | null;
  readonly activeDrink: DrinkSession | null;
}

export type TableActionHint = 'serve_dish' | 'take_order' | 'inspect';

export interface ServiceBannerToast {
  readonly id: string;
  readonly kind: 'served' | 'order_taken' | 'walkout';
  readonly archetypeId?: CustomerArchetypeId;
  readonly tableNumber?: 1 | 2 | 3;
  readonly dishName?: string;
  readonly basePriceThb?: number;
  readonly tipThb?: number;
  readonly reputationDelta?: number;
  readonly quoteText?: string;
  readonly isPhotoOpS?: boolean;
}

interface PersistedData {
  readonly settings: PlayerSettings;
  readonly nightNumber: number;
  readonly minutesSince1600: number;
  readonly isOpen: boolean;
  readonly cash: number;
  readonly reputation: number;
  readonly masteryMap?: MasteryMap;
  readonly freshnessMap?: IngredientFreshnessMap;
}

const DEFAULT_SETTINGS: PlayerSettings = {
  language: 'th',
  autoScale: true,
  viewportScale: 1.0,
  audio: {
    master: 0.75,
    music: 0.65,
    sfx: 0.8,
    masterMuted: false,
    musicMuted: false,
    sfxMuted: false,
  },
  controlMode: 'auto',
};

function loadPersistedState(): PersistedData | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    return {
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        audio: {
          ...DEFAULT_SETTINGS.audio,
          ...(parsed.settings?.audio ?? {}),
        },
      },
      nightNumber: typeof parsed.nightNumber === 'number' ? Math.max(1, parsed.nightNumber) : 1,
      minutesSince1600:
        typeof parsed.minutesSince1600 === 'number'
          ? Math.max(0, Math.min(720, parsed.minutesSince1600))
          : 0,
      isOpen: Boolean(parsed.isOpen),
      cash: typeof parsed.cash === 'number' ? parsed.cash : 500,
      reputation: typeof parsed.reputation === 'number' ? parsed.reputation : 0,
      masteryMap: {
        ...createInitialMasteryMap(),
        ...(parsed.masteryMap ?? {}),
      },
      freshnessMap: {
        ...createInitialFreshnessMap(),
        ...(parsed.freshnessMap ?? {}),
      },
    };
  } catch {
    return null;
  }
}

function savePersistedState(data: PersistedData): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

interface GameStoreState {
  readonly scene: GameSceneId;
  readonly hasSavedSession: boolean;
  readonly savedMinutesSince1600: number;
  readonly settingsOpen: boolean;
  readonly isTouchDevice: boolean;
  readonly settings: PlayerSettings;
  readonly hud: HudTelemetry;

  // Phase 2 Cooking UI State
  readonly masteryMap: MasteryMap;
  readonly freshnessMap: IngredientFreshnessMap;
  readonly cooking: CookingUiSnapshot;
  readonly prepModalOpen: boolean;
  readonly prepFilterStation: CookingStationType | null;
  readonly ticketModalOpen: boolean;
  readonly evaluationResult: DishEvaluationResult | null;

  // Phase 3 Live Customer & Table Service State
  readonly liveOrders: readonly LiveOrder[];
  readonly seatedCount: number;
  readonly activeTableHint: TableActionHint;
  readonly serviceBanner: ServiceBannerToast | null;

  setScene: (scene: GameSceneId) => void;
  setSettingsOpen: (open: boolean) => void;
  toggleSettingsOpen: () => void;
  setIsTouchDevice: (isTouch: boolean) => void;
  setLanguage: (language: LanguageCode) => void;
  setAutoScale: (autoScale: boolean) => void;
  setViewportScale: (scale: number) => void;
  updateAudioVolume: (channel: 'master' | 'music' | 'sfx', value: number) => void;
  toggleAudioMute: (channel: 'masterMuted' | 'musicMuted' | 'sfxMuted') => void;
  setTimeSpeed: (speed: 1 | 8) => void;
  syncHudClock: (
    nightNumber: number,
    formattedTime: string,
    phase: ShiftPhase,
    isOpen: boolean,
    minutesSince1600: number,
  ) => void;
  setActiveStationId: (stationId: StationId | null) => void;
  setInspectedStationId: (stationId: StationId | null) => void;
  openPrepModal: (filterStation: CookingStationType | null) => void;
  closePrepModal: () => void;
  setPrepFilterStation: (filterStation: CookingStationType | null) => void;
  setTicketModalOpen: (open: boolean) => void;
  setEvaluationResult: (result: DishEvaluationResult | null) => void;
  setMasteryMap: (masteryMap: MasteryMap) => void;
  syncCookingSnapshot: (snapshot: CookingUiSnapshot) => void;
  syncServiceSnapshot: (
    liveOrders: readonly LiveOrder[],
    seatedCount: number,
    activeTableHint: TableActionHint,
  ) => void;
  applyServiceEarnings: (cashDelta: number, reputationDelta: number) => void;
  setServiceBanner: (banner: ServiceBannerToast | null) => void;
  resetNewGameSession: () => void;
}

const initialPersisted = loadPersistedState();

function persistSnapshot(state: GameStoreState, overrides?: Partial<PersistedData>): void {
  savePersistedState({
    settings: overrides?.settings ?? state.settings,
    nightNumber: overrides?.nightNumber ?? state.hud.nightNumber,
    minutesSince1600: overrides?.minutesSince1600 ?? state.savedMinutesSince1600,
    isOpen: overrides?.isOpen ?? state.hud.isOpen,
    cash: overrides?.cash ?? state.hud.cash,
    reputation: overrides?.reputation ?? state.hud.reputation,
    masteryMap: overrides?.masteryMap ?? state.masteryMap,
    freshnessMap: overrides?.freshnessMap ?? state.freshnessMap,
  });
}

export const useGameStore = create<GameStoreState>((set, get) => ({
  scene: 'TITLE',
  hasSavedSession: initialPersisted !== null,
  savedMinutesSince1600: initialPersisted?.minutesSince1600 ?? 0,
  settingsOpen: false,
  isTouchDevice: false,
  settings: initialPersisted?.settings ?? DEFAULT_SETTINGS,
  hud: {
    nightNumber: initialPersisted?.nightNumber ?? 1,
    formattedTime: '16:00',
    phase: 'PRE_OPENING',
    isOpen: initialPersisted?.isOpen ?? false,
    cash: initialPersisted?.cash ?? 500,
    reputation: initialPersisted?.reputation ?? 0,
    timeSpeed: 1,
    activeStationId: null,
    inspectedStationId: null,
  },

  masteryMap: initialPersisted?.masteryMap ?? createInitialMasteryMap(),
  freshnessMap: initialPersisted?.freshnessMap ?? createInitialFreshnessMap(),
  cooking: {
    streetAromaAppeal: 42,
    carried: null,
    passSlots: [],
    tickets: [],
    activeWok: null,
    activeBoiler: null,
    activeDrink: null,
  },
  prepModalOpen: false,
  prepFilterStation: null,
  ticketModalOpen: false,
  evaluationResult: null,
  liveOrders: [],
  seatedCount: 0,
  activeTableHint: 'inspect',
  serviceBanner: null,

  setScene: (scene) => set({ scene }),

  setSettingsOpen: (open) => set({ settingsOpen: open }),

  toggleSettingsOpen: () => set((state) => ({ settingsOpen: !state.settingsOpen })),

  setIsTouchDevice: (isTouch) => set({ isTouchDevice: isTouch }),

  setLanguage: (language) => {
    set((state) => {
      const settings: PlayerSettings = { ...state.settings, language };
      persistSnapshot(state, { settings });
      return { settings };
    });
  },

  setAutoScale: (autoScale) => {
    set((state) => {
      const settings: PlayerSettings = { ...state.settings, autoScale };
      persistSnapshot(state, { settings });
      return { settings };
    });
  },

  setViewportScale: (scale) => {
    const clamped = Math.max(0.5, Math.min(1.5, Math.round(scale * 20) / 20));
    set((state) => {
      const settings: PlayerSettings = {
        ...state.settings,
        autoScale: false,
        viewportScale: clamped,
      };
      persistSnapshot(state, { settings });
      return { settings };
    });
  },

  updateAudioVolume: (channel, value) => {
    const clamped = Math.max(0, Math.min(1, value));
    set((state) => {
      const settings: PlayerSettings = {
        ...state.settings,
        audio: {
          ...state.settings.audio,
          [channel]: clamped,
        },
      };
      persistSnapshot(state, { settings });
      return { settings };
    });
  },

  toggleAudioMute: (channel) => {
    set((state) => {
      const settings: PlayerSettings = {
        ...state.settings,
        audio: {
          ...state.settings.audio,
          [channel]: !state.settings.audio[channel],
        },
      };
      persistSnapshot(state, { settings });
      return { settings };
    });
  },

  setTimeSpeed: (timeSpeed) =>
    set((state) => ({
      hud: { ...state.hud, timeSpeed },
    })),

  syncHudClock: (nightNumber, formattedTime, phase, isOpen, minutesSince1600) => {
    const prev = get().hud;
    const prevSaved = get().savedMinutesSince1600;
    const shouldPersist =
      prev.nightNumber !== nightNumber ||
      prev.isOpen !== isOpen ||
      Math.abs(minutesSince1600 - prevSaved) >= 15;

    if (shouldPersist) {
      persistSnapshot(get(), { nightNumber, minutesSince1600, isOpen });
    }

    if (
      prev.nightNumber === nightNumber &&
      prev.formattedTime === formattedTime &&
      prev.phase === phase &&
      prev.isOpen === isOpen
    ) {
      return;
    }

    set((state) => ({
      hasSavedSession: true,
      savedMinutesSince1600: shouldPersist ? minutesSince1600 : state.savedMinutesSince1600,
      hud: {
        ...state.hud,
        nightNumber,
        formattedTime,
        phase,
        isOpen,
      },
    }));
  },

  setActiveStationId: (activeStationId) => {
    if (get().hud.activeStationId === activeStationId) {
      return;
    }
    set((state) => ({
      hud: {
        ...state.hud,
        activeStationId,
        inspectedStationId:
          activeStationId === null ? null : state.hud.inspectedStationId,
      },
    }));
  },

  setInspectedStationId: (inspectedStationId) =>
    set((state) => ({
      hud: { ...state.hud, inspectedStationId },
    })),

  openPrepModal: (prepFilterStation) =>
    set((state) => ({
      prepModalOpen: true,
      prepFilterStation,
      ticketModalOpen: false,
      hud: { ...state.hud, inspectedStationId: null },
    })),

  closePrepModal: () => set({ prepModalOpen: false, prepFilterStation: null }),

  setPrepFilterStation: (prepFilterStation) => set({ prepFilterStation }),

  setTicketModalOpen: (ticketModalOpen) =>
    set((state) => ({
      ticketModalOpen,
      prepModalOpen: ticketModalOpen ? false : state.prepModalOpen,
      hud: { ...state.hud, inspectedStationId: null },
    })),

  setEvaluationResult: (evaluationResult) => set({ evaluationResult }),

  setMasteryMap: (masteryMap) => {
    set((state) => {
      persistSnapshot(state, { masteryMap });
      return { masteryMap };
    });
  },

  syncCookingSnapshot: (cooking) => set({ cooking }),

  syncServiceSnapshot: (liveOrders, seatedCount, activeTableHint) =>
    set({ liveOrders, seatedCount, activeTableHint }),

  applyServiceEarnings: (cashDelta, reputationDelta) => {
    set((state) => {
      const nextCash = Math.max(0, state.hud.cash + cashDelta);
      const nextRep = Math.max(-50, state.hud.reputation + reputationDelta);
      const nextHud: HudTelemetry = {
        ...state.hud,
        cash: nextCash,
        reputation: nextRep,
      };
      persistSnapshot(state, { cash: nextCash, reputation: nextRep });
      return { hud: nextHud };
    });
  },

  setServiceBanner: (serviceBanner) => set({ serviceBanner }),

  resetNewGameSession: () => {
    const state = get();
    const freshMastery = createInitialMasteryMap();
    const freshIngredients = createInitialFreshnessMap();
    const freshHud: HudTelemetry = {
      nightNumber: 1,
      formattedTime: '16:00',
      phase: 'PRE_OPENING',
      isOpen: false,
      cash: 500,
      reputation: 0,
      timeSpeed: 1,
      activeStationId: null,
      inspectedStationId: null,
    };
    savePersistedState({
      settings: state.settings,
      nightNumber: 1,
      minutesSince1600: 0,
      isOpen: false,
      cash: 500,
      reputation: 0,
      masteryMap: freshMastery,
      freshnessMap: freshIngredients,
    });
    set({
      hasSavedSession: true,
      savedMinutesSince1600: 0,
      hud: freshHud,
      masteryMap: freshMastery,
      freshnessMap: freshIngredients,
      prepModalOpen: false,
      prepFilterStation: null,
      ticketModalOpen: false,
      evaluationResult: null,
      liveOrders: [],
      seatedCount: 0,
      activeTableHint: 'inspect',
      serviceBanner: null,
    });
  },
}));
