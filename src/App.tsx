import React, { useCallback, useEffect, useRef } from 'react';
import { ProceduralAudioEngine } from './audio/ProceduralAudioEngine';
import { GameLoop } from './core/GameLoop';
import { GameTime } from './core/GameTime';
import { InputActionType, InputManager } from './core/InputManager';
import { SceneManager } from './core/SceneManager';
import { ARCHETYPE_BY_ID } from './data/customerArchetypes';
import { I18N } from './data/i18n';
import { RECIPE_BY_ID, RecipeId, SpiceLevel } from './data/recipes';
import {
  RectBounds,
  STATIONS,
  StationId,
  TableStationId,
  WALKABLE_BOUNDS,
  WORLD_COLLIDERS,
} from './data/stations';
import { FacingDirection } from './rendering/CharacterSpriteRenderer';
import { DinerSceneRenderer } from './rendering/DinerSceneRenderer';
import { TableActionHint, useGameStore } from './state/useGameStore';
import { CookingEvents, CookingSystem } from './systems/CookingSystem';
import { CustomerSystem } from './systems/CustomerSystem';
import { DinerHud } from './ui/DinerHud';
import { PrepDrawerModal } from './ui/PrepDrawerModal';
import { SettingsModal } from './ui/SettingsModal';
import { TicketEvaluationModal } from './ui/TicketEvaluationModal';
import { TitleScreen, UiSoundCue } from './ui/TitleScreen';

interface ChefSimulationState {
  x: number;
  y: number;
  facing: FacingDirection;
  isMoving: boolean;
  walkCycleTime: number;
  footstepCooldown: number;
}

const CHEF_HALF_WIDTH = 6;
const CHEF_FOOT_HEIGHT = 6;
const CHEF_SPEED_PX_PER_SEC = 74;

const EMPTY_COOKING_EVENTS: CookingEvents = {
  sizzleTick: false,
  sizzleIntensity: 0,
  wokHeiFlame: false,
  wokClank: false,
  burntBurst: false,
  boilerBubble: false,
  drinkPour: false,
  iceClink: false,
  serviceBell: false,
};

function rectsOverlap(a: RectBounds, b: RectBounds): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function getChefFootBox(x: number, y: number): RectBounds {
  return {
    x: x - CHEF_HALF_WIDTH,
    y: y - CHEF_FOOT_HEIGHT,
    width: CHEF_HALF_WIDTH * 2,
    height: CHEF_FOOT_HEIGHT,
  };
}

function canOccupy(x: number, y: number): boolean {
  const box = getChefFootBox(x, y);
  if (
    box.x < WALKABLE_BOUNDS.x ||
    box.x + box.width > WALKABLE_BOUNDS.x + WALKABLE_BOUNDS.width ||
    box.y < WALKABLE_BOUNDS.y ||
    box.y + box.height > WALKABLE_BOUNDS.y + WALKABLE_BOUNDS.height
  ) {
    return false;
  }

  for (const collider of WORLD_COLLIDERS) {
    if (rectsOverlap(box, collider)) {
      return false;
    }
  }
  return true;
}

function findNearestInteractableStation(
  chefX: number,
  chefY: number,
  facing: FacingDirection,
): StationId | null {
  const probeOffset = 10;
  const probeX =
    facing === 'left'
      ? chefX - probeOffset
      : facing === 'right'
        ? chefX + probeOffset
        : chefX;
  const probeY =
    facing === 'up'
      ? chefY - probeOffset
      : facing === 'down'
        ? chefY + probeOffset
        : chefY;

  let bestId: StationId | null = null;
  let bestDist = Infinity;

  for (const station of STATIONS) {
    const ib = station.interactBounds;
    const withinInteract =
      chefX >= ib.x &&
      chefX <= ib.x + ib.width &&
      chefY >= ib.y &&
      chefY <= ib.y + ib.height;

    if (!withinInteract) {
      continue;
    }

    const centerX = station.bounds.x + station.bounds.width / 2;
    const centerY = station.bounds.y + station.bounds.height / 2;
    const dist = Math.hypot(probeX - centerX, probeY - centerY);
    if (dist < bestDist) {
      bestDist = dist;
      bestId = station.id;
    }
  }

  return bestId;
}

function dispatchCookingAudio(
  audio: ProceduralAudioEngine,
  ev: CookingEvents,
): void {
  if (ev.sizzleTick) {
    audio.playWokSizzle(ev.sizzleIntensity);
  }
  if (ev.wokClank) {
    audio.playWokClank();
  }
  if (ev.wokHeiFlame) {
    audio.playFlameWhoosh();
  }
  if (ev.burntBurst) {
    audio.playBurntHiss();
  }
  if (ev.boilerBubble) {
    audio.playBoilerBubble();
  }
  if (ev.drinkPour) {
    audio.playDrinkPour();
  }
  if (ev.iceClink) {
    audio.playIceClink();
  }
  if (ev.serviceBell) {
    audio.playServiceBell();
  }
}

function isTableStation(stationId: StationId | null): stationId is TableStationId {
  return (
    stationId === 'table_1' ||
    stationId === 'table_2' ||
    stationId === 'table_3'
  );
}

export const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const sceneManagerRef = useRef<SceneManager>(new SceneManager('TITLE'));
  const gameTimeRef = useRef<GameTime>(new GameTime(1, 0, false));
  const inputManagerRef = useRef<InputManager>(new InputManager());
  const rendererRef = useRef<DinerSceneRenderer>(new DinerSceneRenderer());
  const audioRef = useRef<ProceduralAudioEngine>(new ProceduralAudioEngine());
  const cookingRef = useRef<CookingSystem>(new CookingSystem());
  const customerSystemRef = useRef<CustomerSystem>(new CustomerSystem());
  const uiSyncAccumulatorRef = useRef<number>(0);
  const serviceSyncAccumulatorRef = useRef<number>(0);
  const bannerTimerRef = useRef<number>(0);

  const chefRef = useRef<ChefSimulationState>({
    x: 240,
    y: 106,
    facing: 'down',
    isMoving: false,
    walkCycleTime: 0,
    footstepCooldown: 0,
  });

  const scene = useGameStore((s) => s.scene);
  const settingsOpen = useGameStore((s) => s.settingsOpen);
  const prepModalOpen = useGameStore((s) => s.prepModalOpen);
  const ticketModalOpen = useGameStore((s) => s.ticketModalOpen);
  const settings = useGameStore((s) => s.settings);

  const syncCookingUiNow = useCallback(() => {
    const c = cookingRef.current;
    useGameStore.getState().syncCookingSnapshot({
      streetAromaAppeal: c.streetAromaAppeal,
      carried: c.carried ? { ...c.carried } : null,
      passSlots: c.passSlots.map((slot) => ({ ...slot })),
      tickets: [...c.tickets],
      activeWok: c.wok ? { ...c.wok } : null,
      activeBoiler: c.boiler ? { ...c.boiler } : null,
      activeDrink: c.drink ? { ...c.drink } : null,
    });
  }, []);

  const syncServiceUiNow = useCallback(() => {
    const cs = customerSystemRef.current;
    const c = cookingRef.current;
    const activeStationId = useGameStore.getState().hud.activeStationId;
    const activeOrders = cs.customers
      .map((cust) => cust.order)
      .filter((o): o is NonNullable<typeof o> => o !== null && o.taken);
    const seatedCount = cs.customers.filter(
      (cust) =>
        cust.state === 'SEATED_DECIDING' ||
        cust.state === 'WAITING_ORDER_TAKE' ||
        cust.state === 'WAITING_FOOD' ||
        cust.state === 'EATING',
    ).length;

    let hint: TableActionHint = 'inspect';
    if (isTableStation(activeStationId)) {
      hint = cs.getTableActionHint(
        activeStationId,
        c.carried?.kind === 'cooked_dish',
      );
    }

    useGameStore.getState().syncServiceSnapshot(activeOrders, seatedCount, hint);
  }, []);

  // Sync audio volume settings immediately
  useEffect(() => {
    audioRef.current.applyVolumes(settings.audio);
  }, [settings.audio]);

  // Detect touch capability so touch controls appear cleanly on tablets & phones
  useEffect(() => {
    const setIsTouchDevice = useGameStore.getState().setIsTouchDevice;
    const checkTouch = () => {
      const coarse =
        typeof window !== 'undefined' &&
        (window.matchMedia('(pointer: coarse)').matches ||
          'ontouchstart' in window ||
          navigator.maxTouchPoints > 0);
      setIsTouchDevice(coarse);
    };
    checkTouch();

    const onFirstTouch = () => setIsTouchDevice(true);
    window.addEventListener('touchstart', onFirstTouch, { once: true, passive: true });
    return () => {
      window.removeEventListener('touchstart', onFirstTouch);
    };
  }, []);

  const unlockAudio = useCallback(() => {
    audioRef.current.unlock();
  }, []);

  const handleSoundCue = useCallback(
    (cue: UiSoundCue) => {
      unlockAudio();
      if (cue === 'wood') {
        audioRef.current.playUiWoodTap();
      } else if (cue === 'paper') {
        audioRef.current.playUiPaperRustle();
      } else if (cue === 'brass') {
        audioRef.current.playUiBrassClick();
      } else {
        audioRef.current.playUiModalClose();
      }
    },
    [unlockAudio],
  );

  const handleOpenSettings = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiWoodTap();
    useGameStore.getState().setSettingsOpen(true);
  }, [unlockAudio]);

  const handleCloseSettings = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiModalClose();
    useGameStore.getState().setSettingsOpen(false);
  }, [unlockAudio]);

  const handleOpenTickets = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiPaperRustle();
    syncCookingUiNow();
    useGameStore.getState().setTicketModalOpen(true);
  }, [syncCookingUiNow, unlockAudio]);

  const handleStartNew = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiWoodTap();
    useGameStore.getState().resetNewGameSession();
    gameTimeRef.current.setState(1, 0, false);
    cookingRef.current.reset();
    customerSystemRef.current.reset();
    bannerTimerRef.current = 0;
    syncCookingUiNow();
    syncServiceUiNow();
    chefRef.current = {
      x: 240,
      y: 106,
      facing: 'down',
      isMoving: false,
      walkCycleTime: 0,
      footstepCooldown: 0,
    };
    sceneManagerRef.current.transitionTo('DINER_SCENE', true);
    useGameStore.getState().setScene('DINER_SCENE');
  }, [syncCookingUiNow, syncServiceUiNow, unlockAudio]);

  const handleContinue = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiWoodTap();
    const state = useGameStore.getState();
    gameTimeRef.current.setState(
      state.hud.nightNumber,
      state.savedMinutesSince1600,
      state.hud.isOpen,
    );
    cookingRef.current.reset();
    customerSystemRef.current.reset();
    bannerTimerRef.current = 0;
    syncCookingUiNow();
    syncServiceUiNow();
    chefRef.current = {
      x: 240,
      y: 106,
      facing: 'down',
      isMoving: false,
      walkCycleTime: 0,
      footstepCooldown: 0,
    };
    sceneManagerRef.current.transitionTo('DINER_SCENE', true);
    useGameStore.getState().setScene('DINER_SCENE');
  }, [syncCookingUiNow, syncServiceUiNow, unlockAudio]);

  const handleBackToTitle = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiModalClose();
    const store = useGameStore.getState();
    store.setSettingsOpen(false);
    store.closePrepModal();
    store.setTicketModalOpen(false);
    store.setInspectedStationId(null);
    sceneManagerRef.current.transitionTo('TITLE', true);
    store.setScene('TITLE');
  }, [unlockAudio]);

  const handleToggleSpeed = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiBrassClick();
    const store = useGameStore.getState();
    store.setTimeSpeed(store.hud.timeSpeed === 1 ? 8 : 1);
  }, [unlockAudio]);

  const handleVirtualJoystick = useCallback((x: number, y: number) => {
    inputManagerRef.current.setVirtualJoystick(x, y);
  }, []);

  const handleVirtualAction = useCallback(
    (action: InputActionType) => {
      unlockAudio();
      inputManagerRef.current.triggerVirtualAction(action);
    },
    [unlockAudio],
  );

  // Phase 2 UI callbacks
  const handleGrabTray = useCallback(
    (
      recipeId: RecipeId,
      spiceLevel: SpiceLevel,
      friedEgg: boolean,
      useSecretVariant: boolean,
    ) => {
      unlockAudio();
      const store = useGameStore.getState();
      const c = cookingRef.current;
      if (c.carried !== null) {
        return;
      }
      const masteryLevel = store.masteryMap[recipeId].level;
      const tray = c.createPrepTray(
        recipeId,
        spiceLevel,
        friedEgg,
        useSecretVariant,
        store.freshnessMap,
        masteryLevel,
      );
      c.pickPrepTray(tray);
      audioRef.current.playUiWoodTap();
      store.closePrepModal();
      syncCookingUiNow();
    },
    [syncCookingUiNow, unlockAudio],
  );

  const handleWokAction = useCallback(() => {
    unlockAudio();
    const ev = cookingRef.current.triggerWokInput(EMPTY_COOKING_EVENTS);
    dispatchCookingAudio(audioRef.current, ev);
    syncCookingUiNow();
  }, [syncCookingUiNow, unlockAudio]);

  const handleDrinkAction = useCallback(() => {
    unlockAudio();
    const ev = cookingRef.current.triggerDrinkInput(EMPTY_COOKING_EVENTS);
    dispatchCookingAudio(audioRef.current, ev);
    syncCookingUiNow();
  }, [syncCookingUiNow, unlockAudio]);

  const handleBoilerLift = useCallback(() => {
    unlockAudio();
    const ev = cookingRef.current.liftBoilerPot(EMPTY_COOKING_EVENTS);
    dispatchCookingAudio(audioRef.current, ev);
    syncCookingUiNow();
  }, [syncCookingUiNow, unlockAudio]);

  const handlePlaceOnPass = useCallback(() => {
    unlockAudio();
    if (cookingRef.current.placeCarriedOnPass()) {
      audioRef.current.playUiWoodTap();
      syncCookingUiNow();
    }
  }, [syncCookingUiNow, unlockAudio]);

  const handlePickFromPass = useCallback(
    (index: number) => {
      unlockAudio();
      if (cookingRef.current.pickFromPass(index)) {
        audioRef.current.playUiWoodTap();
        syncCookingUiNow();
      }
    },
    [syncCookingUiNow, unlockAudio],
  );

  const handleServeDish = useCallback(
    (source: 'carried' | number) => {
      unlockAudio();
      const store = useGameStore.getState();
      const result = cookingRef.current.evaluateAndServeDish(source, store.masteryMap);
      if (!result) {
        return;
      }
      audioRef.current.playServiceBell();
      store.setMasteryMap(result.updatedMastery);
      store.setEvaluationResult(result.evaluation);
      syncCookingUiNow();
    },
    [syncCookingUiNow, unlockAudio],
  );

  const handleRefreshTickets = useCallback(() => {
    unlockAudio();
    audioRef.current.playUiPaperRustle();
    cookingRef.current.refreshPracticeTickets();
    syncCookingUiNow();
  }, [syncCookingUiNow, unlockAudio]);

  // Main 60 Hz fixed-timestep simulation + canvas rendering lifecycle
  useEffect(() => {
    const input = inputManagerRef.current;
    input.attach();

    const audio = audioRef.current;
    syncCookingUiNow();

    const loop = new GameLoop({
      fixedStepSeconds: 1 / 60,
      onTick: (dt) => {
        const store = useGameStore.getState();
        const snapshot = input.consumeSnapshot();

        if (snapshot.settingsPressed) {
          audio.unlock();
          if (store.prepModalOpen) {
            audio.playUiModalClose();
            store.closePrepModal();
          } else if (store.ticketModalOpen) {
            audio.playUiModalClose();
            store.setTicketModalOpen(false);
          } else {
            if (store.settingsOpen) {
              audio.playUiModalClose();
            } else {
              audio.playUiWoodTap();
            }
            store.toggleSettingsOpen();
          }
          input.clearMovement();
          return;
        }

        // Update traffic & ambient transitions softly on Title screen, full control in Diner scene
        rendererRef.current.updateTraffic(dt, (direction, isMotorbike) => {
          audio.playTrafficPass(direction, isMotorbike);
        });
        sceneManagerRef.current.update(dt);

        if (store.scene === 'TITLE') {
          return;
        }

        const cooking = cookingRef.current;

        // Tick cooking physics & background boiler simulation while not in Settings modal
        if (!store.settingsOpen) {
          const cookEvents = cooking.update(dt);
          dispatchCookingAudio(audio, cookEvents);

          uiSyncAccumulatorRef.current += dt;
          const hasLiveMeter =
            cooking.wok !== null ||
            cooking.boiler !== null ||
            cooking.drink !== null ||
            cooking.carried?.kind === 'cooked_dish' ||
            cooking.passSlots.length > 0;
          if (uiSyncAccumulatorRef.current >= (hasLiveMeter ? 0.08 : 0.35)) {
            uiSyncAccumulatorRef.current = 0;
            syncCookingUiNow();
          }
        }

        // Pause movement while modals are open
        if (store.settingsOpen || store.prepModalOpen || store.ticketModalOpen) {
          return;
        }

        // Advance game clock
        gameTimeRef.current.tick(dt, store.hud.timeSpeed);
        const clock = gameTimeRef.current.getSnapshot();
        audio.setMusicalContext(clock.phase, clock.minutesSince1600);
        store.syncHudClock(
          clock.nightNumber,
          clock.formattedTime,
          clock.phase,
          clock.isOpen,
          clock.minutesSince1600,
        );

        // Auto-clear transient service toast banner
        if (bannerTimerRef.current > 0) {
          bannerTimerRef.current = Math.max(0, bannerTimerRef.current - dt);
          if (bannerTimerRef.current <= 0 && store.serviceBanner !== null) {
            store.setServiceBanner(null);
          }
        }

        // Advance autonomous Customer AI & Live Table Service Loop
        const customerDt = dt * (store.hud.timeSpeed === 8 ? 1.5 : 1);
        const custResult = customerSystemRef.current.tick({
          dtSeconds: customerDt,
          isOpen: clock.isOpen,
          phase: clock.phase,
          minutesSince1600: clock.minutesSince1600,
          streetAromaAppeal: cooking.streetAromaAppeal,
        });

        if (custResult.doorChimes > 0) {
          audio.playDoorChime();
        }
        if (custResult.murmurTriggered) {
          audio.playSeatedMurmur();
        }
        if (custResult.reputationPenalty > 0) {
          store.applyServiceEarnings(0, -custResult.reputationPenalty);
          store.setServiceBanner({
            id: `walkout_${Date.now()}`,
            kind: 'walkout',
          });
          bannerTimerRef.current = 3.8;
        }

        serviceSyncAccumulatorRef.current += dt;
        if (serviceSyncAccumulatorRef.current >= 0.25) {
          serviceSyncAccumulatorRef.current = 0;
          const activeStationNow = useGameStore.getState().hud.activeStationId;
          const hint: TableActionHint = isTableStation(activeStationNow)
            ? customerSystemRef.current.getTableActionHint(
                activeStationNow,
                cooking.carried?.kind === 'cooked_dish',
              )
            : 'inspect';
          store.syncServiceSnapshot(
            custResult.activeLiveOrders,
            custResult.seatedCount,
            hint,
          );
        }

        // If Wok or Drink mini-game is active, Space / E / Enter triggers the mini-game directly
        if (cooking.wok) {
          if (snapshot.quickActionPressed || snapshot.interactPressed) {
            audio.unlock();
            const ev = cooking.triggerWokInput(EMPTY_COOKING_EVENTS);
            dispatchCookingAudio(audio, ev);
            syncCookingUiNow();
            return;
          }
        } else if (cooking.drink) {
          if (snapshot.quickActionPressed || snapshot.interactPressed) {
            audio.unlock();
            const ev = cooking.triggerDrinkInput(EMPTY_COOKING_EVENTS);
            dispatchCookingAudio(audio, ev);
            syncCookingUiNow();
            return;
          }
        } else if (snapshot.quickActionPressed) {
          audio.unlock();
          audio.playUiBrassClick();
          store.setTimeSpeed(store.hud.timeSpeed === 1 ? 8 : 1);
        }

        // Chef movement with sliding collision against walls & counters
        const chef = chefRef.current;
        const moveX = snapshot.move.x;
        const moveY = snapshot.move.y;
        const moving = Math.abs(moveX) > 0.01 || Math.abs(moveY) > 0.01;
        chef.isMoving = moving;

        if (moving) {
          audio.unlock();
          if (Math.abs(moveX) >= Math.abs(moveY)) {
            chef.facing = moveX < 0 ? 'left' : 'right';
          } else {
            chef.facing = moveY < 0 ? 'up' : 'down';
          }

          const stepX = moveX * CHEF_SPEED_PX_PER_SEC * dt;
          const stepY = moveY * CHEF_SPEED_PX_PER_SEC * dt;

          if (canOccupy(chef.x + stepX, chef.y)) {
            chef.x += stepX;
          }
          if (canOccupy(chef.x, chef.y + stepY)) {
            chef.y += stepY;
          }

          chef.walkCycleTime += dt;
          chef.footstepCooldown -= dt;
          if (chef.footstepCooldown <= 0) {
            audio.playFootstep();
            chef.footstepCooldown = 0.28;
          }
        } else {
          chef.walkCycleTime = 0;
          chef.footstepCooldown = 0.05;
        }

        // Nearest station detection
        const activeStationId = findNearestInteractableStation(
          chef.x,
          chef.y,
          chef.facing,
        );
        if (store.hud.activeStationId !== activeStationId) {
          store.setActiveStationId(activeStationId);
          syncServiceUiNow();
        }

        // Handle station interaction (E / Enter / Tap)
        if (snapshot.interactPressed && activeStationId) {
          audio.unlock();

          if (activeStationId === 'door_sign') {
            const result = gameTimeRef.current.toggleOpenSignAndCycleLighting();
            if (result.transitionedToNextNight) {
              customerSystemRef.current.reset();
            }
            audio.playSignFlip(result.nextOpen);
            const updatedClock = gameTimeRef.current.getSnapshot();
            store.syncHudClock(
              updatedClock.nightNumber,
              updatedClock.formattedTime,
              updatedClock.phase,
              updatedClock.isOpen,
              updatedClock.minutesSince1600,
            );
            store.setInspectedStationId('door_sign');
            syncServiceUiNow();
            return;
          }

          if (activeStationId === 'fridge' || activeStationId === 'prep') {
            audio.playStationInspect();
            store.openPrepModal(null);
            return;
          }

          if (activeStationId === 'pass') {
            audio.playStationInspect();
            syncCookingUiNow();
            store.setTicketModalOpen(true);
            return;
          }

          if (activeStationId === 'wok') {
            if (
              cooking.carried?.kind === 'prep_tray' &&
              RECIPE_BY_ID[cooking.carried.recipeId].station === 'wok'
            ) {
              const masteryLv = store.masteryMap[cooking.carried.recipeId].level;
              if (cooking.startWokFromTray(cooking.carried, masteryLv)) {
                audio.playWokClank();
                syncCookingUiNow();
                return;
              }
            } else if (cooking.carried === null && cooking.wok === null) {
              audio.playStationInspect();
              store.openPrepModal('wok');
              return;
            }
          }

          if (activeStationId === 'boiler') {
            if (cooking.boiler !== null && cooking.carried === null) {
              const ev = cooking.liftBoilerPot(EMPTY_COOKING_EVENTS);
              dispatchCookingAudio(audio, ev);
              syncCookingUiNow();
              return;
            }
            if (
              cooking.carried?.kind === 'prep_tray' &&
              RECIPE_BY_ID[cooking.carried.recipeId].station === 'boiler'
            ) {
              const masteryLv = store.masteryMap[cooking.carried.recipeId].level;
              if (cooking.startBoilerFromTray(cooking.carried, masteryLv)) {
                audio.playBoilerBubble();
                syncCookingUiNow();
                return;
              }
            } else if (cooking.carried === null && cooking.boiler === null) {
              audio.playStationInspect();
              store.openPrepModal('boiler');
              return;
            }
          }

          if (activeStationId === 'drink') {
            if (
              cooking.carried?.kind === 'prep_tray' &&
              RECIPE_BY_ID[cooking.carried.recipeId].station === 'drink'
            ) {
              const masteryLv = store.masteryMap[cooking.carried.recipeId].level;
              if (cooking.startDrinkFromTray(cooking.carried, masteryLv)) {
                audio.playIceClink();
                syncCookingUiNow();
                return;
              }
            } else if (cooking.carried === null && cooking.drink === null) {
              audio.playStationInspect();
              store.openPrepModal('drink');
              return;
            }
          }

          if (isTableStation(activeStationId)) {
            const cs = customerSystemRef.current;
            const lang = store.settings.language;

            // 1. Serve carried cooked dish if any guest at this table awaits food
            if (
              cooking.carried?.kind === 'cooked_dish' &&
              cs.hasAnyCustomerWaitingForFood(activeStationId)
            ) {
              const dish = cooking.consumeCarriedDish();
              if (dish) {
                const summary = cs.serveDishAtTable(
                  activeStationId,
                  dish,
                  store.masteryMap,
                );
                if (summary) {
                  const updatedMastery = CookingSystem.applyMasteryXp(
                    store.masteryMap,
                    dish.recipeId,
                    summary.gainedXp,
                  );
                  store.setMasteryMap(updatedMastery);
                  store.applyServiceEarnings(
                    summary.totalEarnedThb,
                    summary.reputationDelta,
                  );
                  audio.playServiceBell();
                  audio.playCoinClink();
                  if (summary.isPhotoOpS) {
                    audio.playCameraShutter();
                  }

                  const lines = ARCHETYPE_BY_ID[summary.archetypeId].copy[lang];
                  const quoteText =
                    summary.reactionKind === 'rank_s'
                      ? lines.rankS
                      : summary.reactionKind === 'rank_a'
                        ? lines.rankA
                        : summary.reactionKind === 'rank_b'
                          ? lines.rankB
                          : summary.reactionKind === 'wrong_mod'
                            ? lines.wrongMod
                            : lines.coldOrBurnt;

                  store.setServiceBanner({
                    id: `served_${Date.now()}`,
                    kind: 'served',
                    archetypeId: summary.archetypeId,
                    tableNumber: summary.tableNumber,
                    basePriceThb: summary.basePriceThb,
                    tipThb: summary.tipThb,
                    reputationDelta: summary.reputationDelta,
                    isPhotoOpS: summary.isPhotoOpS,
                    quoteText,
                  });
                  bannerTimerRef.current = 4.4;
                  store.setInspectedStationId(null);
                  syncCookingUiNow();
                  syncServiceUiNow();
                  return;
                }
              }
            }

            // 2. Take order if any guest at this table is raising their hand
            if (cs.hasAnyCustomerWaitingForOrder(activeStationId)) {
              const takenOrders = cs.takeOrdersAtTable(activeStationId);
              const firstOrder = takenOrders[0];
              if (firstOrder) {
                audio.playUiPaperRustle();
                const dishNames = takenOrders
                  .map((o) => I18N[lang].recipes[o.recipeId].name)
                  .join(' + ');
                const quoteText =
                  ARCHETYPE_BY_ID[firstOrder.archetypeId].copy[lang].orderedLine;

                store.setServiceBanner({
                  id: `taken_${Date.now()}`,
                  kind: 'order_taken',
                  tableNumber: firstOrder.tableNumber,
                  dishName: dishNames,
                  quoteText,
                });
                bannerTimerRef.current = 3.6;
                store.setInspectedStationId(null);
                syncServiceUiNow();
                return;
              }
            }
          }

          // Fallback: show station info card (tables or mismatched carried tray)
          audio.playStationInspect();
          store.setInspectedStationId(
            store.hud.inspectedStationId === activeStationId ? null : activeStationId,
          );
        }
      },
      onRender: (_alpha, elapsedSeconds) => {
        const canvas = canvasRef.current;
        if (!canvas) {
          return;
        }
        const store = useGameStore.getState();
        const chef = chefRef.current;
        const cooking = cookingRef.current;

        const lighting =
          store.scene === 'TITLE'
            ? {
                skyTop: [8, 9, 26] as const,
                skyBottom: [24, 20, 54] as const,
                ambientOverlayColor: 'rgba(10, 12, 34, 0.34)',
                ambientDarkness: 0.34,
                sunWarmth: 0,
                neonIntensity: 1.0,
                lampGlow: 1.0,
                dawnCoolness: 0,
              }
            : gameTimeRef.current.getLightingState();

        const isOpen = store.scene === 'TITLE' ? true : gameTimeRef.current.getSnapshot().isOpen;

        rendererRef.current.render(canvas, {
          chef: {
            x: chef.x,
            y: chef.y,
            facing: chef.facing,
            isMoving: chef.isMoving,
            walkCycleTime: chef.walkCycleTime,
            nearStation: store.hud.activeStationId !== null,
          },
          activeStationId: store.scene === 'DINER_SCENE' ? store.hud.activeStationId : null,
          isOpen,
          lighting,
          elapsedSeconds,
          viewportScale: store.settings.viewportScale,
          autoScale: store.settings.autoScale,
          carried: store.scene === 'DINER_SCENE' ? cooking.carried : null,
          wok: store.scene === 'DINER_SCENE' ? cooking.wok : null,
          boiler: store.scene === 'DINER_SCENE' ? cooking.boiler : null,
          drink: store.scene === 'DINER_SCENE' ? cooking.drink : null,
          passSlots: store.scene === 'DINER_SCENE' ? cooking.passSlots : [],
          smokeParticles: store.scene === 'DINER_SCENE' ? cooking.smokeParticles : [],
          flameParticles: store.scene === 'DINER_SCENE' ? cooking.flameParticles : [],
          callouts: store.scene === 'DINER_SCENE' ? cooking.callouts : [],
          customers:
            store.scene === 'DINER_SCENE'
              ? customerSystemRef.current.customers
              : [],
          serviceCallouts:
            store.scene === 'DINER_SCENE'
              ? customerSystemRef.current.serviceCallouts
              : [],
          screenShakeTimer: store.scene === 'DINER_SCENE' ? cooking.screenShakeTimer : 0,
          wokFlameBurstTimer: store.scene === 'DINER_SCENE' ? cooking.wokFlameBurstTimer : 0,
          language: store.settings.language,
        });
      },
    });

    loop.start();

    return () => {
      loop.stop();
      input.detach();
      audio.dispose();
    };
  }, [syncCookingUiNow, syncServiceUiNow]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#090814] select-none">
      {/* Crisp 16-bit Pixel Canvas */}
      <canvas
        ref={canvasRef}
        className="pixelated block w-full h-full"
        onClick={unlockAudio}
      />

      {/* Scene Overlay */}
      {scene === 'TITLE' ? (
        <TitleScreen
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenSettings={handleOpenSettings}
          onSoundCue={handleSoundCue}
        />
      ) : (
        <DinerHud
          onOpenSettings={handleOpenSettings}
          onOpenTickets={handleOpenTickets}
          onVirtualJoystick={handleVirtualJoystick}
          onVirtualAction={handleVirtualAction}
          onToggleSpeed={handleToggleSpeed}
          onWokAction={handleWokAction}
          onDrinkAction={handleDrinkAction}
          onBoilerLift={handleBoilerLift}
          onSoundCue={handleSoundCue}
        />
      )}

      {/* Prep Drawer Modal */}
      {scene === 'DINER_SCENE' && prepModalOpen && (
        <PrepDrawerModal
          onGrabTray={handleGrabTray}
          onSoundCue={handleSoundCue}
          onClose={() => {
            unlockAudio();
            audioRef.current.playUiModalClose();
            useGameStore.getState().closePrepModal();
          }}
        />
      )}

      {/* Serving Pass & Practice Ticket Evaluation Modal */}
      {scene === 'DINER_SCENE' && ticketModalOpen && (
        <TicketEvaluationModal
          onPlaceOnPass={handlePlaceOnPass}
          onPickFromPass={handlePickFromPass}
          onServeDish={handleServeDish}
          onRefreshTickets={handleRefreshTickets}
          onSoundCue={handleSoundCue}
          onClose={() => {
            unlockAudio();
            audioRef.current.playUiModalClose();
            useGameStore.getState().setEvaluationResult(null);
            useGameStore.getState().setTicketModalOpen(false);
          }}
        />
      )}

      {/* Persistent Dead-Center Zero-Scroll Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          onClose={handleCloseSettings}
          onBackToTitle={scene === 'DINER_SCENE' ? handleBackToTitle : undefined}
          onSoundCue={handleSoundCue}
        />
      )}
    </main>
  );
};

export default App;

