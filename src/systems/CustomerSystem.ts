import {
  ARCHETYPE_BY_ID,
  CUSTOMER_ARCHETYPES,
  CustomerArchetypeId,
} from '../data/customerArchetypes';
import { ShiftPhase } from '../core/GameTime';
import { RECIPE_BY_ID, RecipeId } from '../data/recipes';
import { TableStationId } from '../data/stations';
import { FacingDirection } from '../rendering/CharacterSpriteRenderer';
import {
  CookedDishItem,
  MasteryMap,
} from './CookingSystem';
import { LiveOrder, OrderEvaluationSummary, OrderSystem } from './OrderSystem';

export type CustomerLifecycleState =
  | 'PASSING_SNIFF'
  | 'WALKING_IN'
  | 'CHOOSING_SEAT'
  | 'SEATED_DECIDING'
  | 'WAITING_ORDER_TAKE'
  | 'WAITING_FOOD'
  | 'EATING'
  | 'PAYING_LEAVING'
  | 'LEAVING_ANGRY';

export type CustomerReactionIcon =
  | 'none'
  | 'sniff_aroma'
  | 'menu_ready'
  | 'photo_flash'
  | 'heart'
  | 'coin'
  | 'storm';

export interface TableDishPlacement {
  readonly recipeId: RecipeId;
  readonly friedEgg: boolean;
  readonly isHot: boolean;
  readonly x: number;
  readonly y: number;
}

export interface CustomerEntity {
  readonly id: string;
  readonly archetypeId: CustomerArchetypeId;
  state: CustomerLifecycleState;
  x: number;
  y: number;
  facing: FacingDirection;
  isMoving: boolean;
  walkCycleTime: number;
  tableId: TableStationId | null;
  seatIndex: 0 | 1 | 2 | 3 | null;
  waypoints: Array<{ x: number; y: number }>;
  sniffX: number;
  sniffPauseTimer: number;
  hasSniffed: boolean;
  enteredDoorChimePlayed: boolean;
  decidingTimer: number;
  eatTimer: number;
  eatDuration: number;
  photoFlashTimer: number;
  reactionIcon: CustomerReactionIcon;
  reactionTimer: number;
  order: LiveOrder | null;
  tableDish: TableDishPlacement | null;
  exitX: number;
}

export interface ServiceFloatingCallout {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly tone: 'gold' | 'cyan' | 'emerald' | 'crimson';
  readonly age: number;
  readonly maxAge: number;
}

export interface CustomerTickResult {
  readonly doorChimes: number;
  readonly angryLeaves: number;
  readonly reputationPenalty: number;
  readonly murmurTriggered: boolean;
  readonly activeLiveOrders: readonly LiveOrder[];
  readonly occupiedTableCount: number;
  readonly seatedCount: number;
}

interface SeatSlotDefinition {
  readonly tableId: TableStationId;
  readonly seatIndex: 0 | 1 | 2 | 3;
  readonly seatX: number;
  readonly seatY: number;
  readonly facing: FacingDirection;
  readonly approachX: number;
  readonly approachY: number;
  readonly aisleX: number;
  readonly isBackRow: boolean;
  readonly dishX: number;
  readonly dishY: number;
}

const TABLE_IDS: readonly TableStationId[] = ['table_1', 'table_2', 'table_3'];

function getTableX(tableId: TableStationId): number {
  if (tableId === 'table_1') {
    return 64;
  }
  if (tableId === 'table_2') {
    return 196;
  }
  return 328;
}

function getTableAisleX(tableId: TableStationId): number {
  return tableId === 'table_3' ? 288 : 156;
}

const SEAT_DEFINITIONS: readonly SeatSlotDefinition[] = TABLE_IDS.flatMap((tableId) => {
  const tx = getTableX(tableId);
  const ty = 168;
  const aisleX = getTableAisleX(tableId);
  return [
    {
      tableId,
      seatIndex: 0 as const,
      seatX: tx + 14,
      seatY: ty - 1,
      facing: 'down' as const,
      approachX: tx + 14,
      approachY: 155,
      aisleX,
      isBackRow: true,
      dishX: tx + 8,
      dishY: ty + 1,
    },
    {
      tableId,
      seatIndex: 1 as const,
      seatX: tx + 40,
      seatY: ty - 1,
      facing: 'down' as const,
      approachX: tx + 40,
      approachY: 155,
      aisleX,
      isBackRow: true,
      dishX: tx + 32,
      dishY: ty + 1,
    },
    {
      tableId,
      seatIndex: 2 as const,
      seatX: tx + 14,
      seatY: ty + 33,
      facing: 'up' as const,
      approachX: tx + 14,
      approachY: 208,
      aisleX,
      isBackRow: false,
      dishX: tx + 8,
      dishY: ty + 10,
    },
    {
      tableId,
      seatIndex: 3 as const,
      seatX: tx + 40,
      seatY: ty + 33,
      facing: 'up' as const,
      approachX: tx + 40,
      approachY: 208,
      aisleX,
      isBackRow: false,
      dishX: tx + 32,
      dishY: ty + 10,
    },
  ];
});

function getSeatDef(tableId: TableStationId, seatIndex: 0 | 1 | 2 | 3): SeatSlotDefinition {
  const found = SEAT_DEFINITIONS.find(
    (s) => s.tableId === tableId && s.seatIndex === seatIndex,
  );
  if (!found) {
    return SEAT_DEFINITIONS[0] as SeatSlotDefinition;
  }
  return found;
}

function buildEntryWaypoints(seat: SeatSlotDefinition): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [
    { x: 240, y: 234 },
    { x: 240, y: 208 },
  ];
  if (seat.isBackRow) {
    pts.push({ x: seat.aisleX, y: 208 });
    pts.push({ x: seat.aisleX, y: 155 });
    pts.push({ x: seat.approachX, y: 155 });
  } else {
    pts.push({ x: seat.approachX, y: 208 });
  }
  pts.push({ x: seat.seatX, y: seat.seatY });
  return pts;
}

function buildExitWaypoints(
  seat: SeatSlotDefinition | null,
  exitX: number,
): Array<{ x: number; y: number }> {
  const pts: Array<{ x: number; y: number }> = [];
  if (seat) {
    pts.push({ x: seat.approachX, y: seat.approachY });
    if (seat.isBackRow) {
      pts.push({ x: seat.aisleX, y: 155 });
      pts.push({ x: seat.aisleX, y: 208 });
    }
    pts.push({ x: 240, y: 208 });
    pts.push({ x: 240, y: 234 });
  }
  pts.push({ x: exitX, y: 234 });
  return pts;
}

export class CustomerSystem {
  public customers: CustomerEntity[] = [];
  public serviceCallouts: ServiceFloatingCallout[] = [];
  private seq = 1;
  private spawnTimer = 2.2;
  private murmurTimer = 6.5;

  public reset(): void {
    this.customers = [];
    this.serviceCallouts = [];
    this.spawnTimer = 2.0;
    this.murmurTimer = 6.5;
  }

  public tick(params: {
    dtSeconds: number;
    isOpen: boolean;
    phase: ShiftPhase;
    minutesSince1600: number;
    streetAromaAppeal: number;
  }): CustomerTickResult {
    const { dtSeconds, isOpen, phase, minutesSince1600, streetAromaAppeal } = params;
    let doorChimes = 0;
    let angryLeaves = 0;
    let reputationPenalty = 0;
    let murmurTriggered = false;

    // 1. Spawning passersby / diners
    const maxActiveCustomers = isOpen ? 8 : 2;
    this.spawnTimer -= dtSeconds;
    if (this.spawnTimer <= 0) {
      const aromaFactor = Math.max(0, Math.min(1, streetAromaAppeal / 100));
      const nextInterval = isOpen
        ? Math.max(4.8, 12.5 - aromaFactor * 5.8)
        : 10.5;
      this.spawnTimer = nextInterval + Math.random() * 3.0;

      if (this.customers.length < maxActiveCustomers) {
        this.spawnSidewalkGuest(isOpen, phase, minutesSince1600, aromaFactor);
      }
    }

    // 2. Advance every customer state
    for (const c of this.customers) {
      const cfg = ARCHETYPE_BY_ID[c.archetypeId];

      if (c.reactionTimer > 0) {
        c.reactionTimer = Math.max(0, c.reactionTimer - dtSeconds);
        if (c.reactionTimer <= 0 && c.state !== 'LEAVING_ANGRY') {
          c.reactionIcon =
            c.state === 'WAITING_ORDER_TAKE' ? 'menu_ready' : 'none';
        }
      }

      if (c.photoFlashTimer > 0) {
        c.photoFlashTimer = Math.max(0, c.photoFlashTimer - dtSeconds);
      }

      if (c.state === 'PASSING_SNIFF') {
        if (!c.hasSniffed && Math.abs(c.x - c.sniffX) <= 3) {
          if (c.sniffPauseTimer <= 0) {
            c.sniffPauseTimer = streetAromaAppeal >= 20 || isOpen ? 1.35 : 0.4;
            c.isMoving = false;
            c.facing = 'up';
            if (streetAromaAppeal >= 16 || isOpen) {
              c.reactionIcon = 'sniff_aroma';
            }
          } else {
            c.sniffPauseTimer -= dtSeconds;
            if (c.sniffPauseTimer <= 0) {
              c.hasSniffed = true;
              c.reactionIcon = 'none';
              const wantsToEnter =
                isOpen &&
                phase !== 'CLOSING_TIME' &&
                this.tryEnterAndClaimSeat(c, streetAromaAppeal);
              if (!wantsToEnter) {
                c.waypoints = [{ x: c.exitX, y: 234 }];
              }
            }
          }
          continue;
        }

        const arrived = this.stepWaypoints(c, cfg.walkSpeed, dtSeconds);
        if (arrived && c.hasSniffed) {
          c.x = -999; // flag for cleanup
        }
      } else if (c.state === 'WALKING_IN' || c.state === 'CHOOSING_SEAT') {
        const arrived = this.stepWaypoints(c, cfg.walkSpeed, dtSeconds);
        if (!c.enteredDoorChimePlayed && c.y <= 223) {
          c.enteredDoorChimePlayed = true;
          doorChimes += 1;
        }
        if (c.waypoints.length <= 1 && c.state === 'WALKING_IN') {
          c.state = 'CHOOSING_SEAT';
        }
        if (arrived && c.tableId && c.seatIndex !== null) {
          const seat = getSeatDef(c.tableId, c.seatIndex);
          c.x = seat.seatX;
          c.y = seat.seatY;
          c.facing = seat.facing;
          c.isMoving = false;
          c.state = 'SEATED_DECIDING';
          c.decidingTimer = cfg.decidingSeconds;
        }
      } else if (c.state === 'SEATED_DECIDING') {
        c.isMoving = false;
        c.decidingTimer -= dtSeconds;
        if (c.decidingTimer <= 0 && c.tableId && c.seatIndex !== null) {
          c.state = 'WAITING_ORDER_TAKE';
          c.reactionIcon = 'menu_ready';
          c.order = OrderSystem.createLiveOrder({
            customerId: c.id,
            archetypeId: c.archetypeId,
            tableId: c.tableId,
            seatIndex: c.seatIndex,
            patienceMax: cfg.orderTakePatienceSeconds,
          });
        }
      } else if (c.state === 'WAITING_ORDER_TAKE') {
        c.isMoving = false;
        if (c.order) {
          const nextPatience = Math.max(0, c.order.patienceRemaining - dtSeconds);
          c.order = { ...c.order, patienceRemaining: nextPatience };
          if (nextPatience <= 0) {
            this.triggerAngryLeave(c);
            angryLeaves += 1;
            reputationPenalty += 2;
          }
        }
      } else if (c.state === 'WAITING_FOOD') {
        c.isMoving = false;
        if (c.order) {
          const nextPatience = Math.max(0, c.order.patienceRemaining - dtSeconds);
          c.order = { ...c.order, patienceRemaining: nextPatience };
          if (nextPatience <= 0) {
            this.triggerAngryLeave(c);
            angryLeaves += 1;
            reputationPenalty += 2;
          }
        }
      } else if (c.state === 'EATING') {
        c.isMoving = false;
        c.eatTimer -= dtSeconds;
        if (c.eatTimer <= 0) {
          c.tableDish = null;
          c.order = null;
          c.reactionIcon = 'none';
          const seat =
            c.tableId && c.seatIndex !== null
              ? getSeatDef(c.tableId, c.seatIndex)
              : null;
          c.tableId = null;
          c.seatIndex = null;
          c.state = 'PAYING_LEAVING';
          c.waypoints = buildExitWaypoints(seat, c.exitX);
        }
      } else if (c.state === 'PAYING_LEAVING' || c.state === 'LEAVING_ANGRY') {
        const leaveSpeed =
          c.state === 'LEAVING_ANGRY' ? cfg.walkSpeed * 1.28 : cfg.walkSpeed;
        const arrived = this.stepWaypoints(c, leaveSpeed, dtSeconds);
        if (arrived) {
          c.x = -999;
        }
      }
    }

    // Remove exited entities
    this.customers = this.customers.filter((c) => c.x > -400);

    // 3. Advance service callouts
    for (let i = 0; i < this.serviceCallouts.length; i += 1) {
      const sc = this.serviceCallouts[i];
      if (!sc) {
        continue;
      }
      this.serviceCallouts[i] = {
        ...sc,
        y: sc.y - dtSeconds * 14,
        age: sc.age + dtSeconds,
      };
    }
    this.serviceCallouts = this.serviceCallouts.filter((c) => c.age < c.maxAge);

    // 4. Seated chatter ambient audio pulse
    const seated = this.customers.filter(
      (c) =>
        c.state === 'SEATED_DECIDING' ||
        c.state === 'WAITING_ORDER_TAKE' ||
        c.state === 'WAITING_FOOD' ||
        c.state === 'EATING',
    );
    if (seated.length >= 2) {
      this.murmurTimer -= dtSeconds;
      if (this.murmurTimer <= 0) {
        this.murmurTimer = 6.5 + Math.random() * 4.0;
        murmurTriggered = true;
      }
    }

    const activeLiveOrders = this.customers
      .map((c) => c.order)
      .filter((o): o is LiveOrder => o !== null && o.taken);

    const occupiedTables = new Set<TableStationId>();
    for (const c of seated) {
      if (c.tableId) {
        occupiedTables.add(c.tableId);
      }
    }

    return {
      doorChimes,
      angryLeaves,
      reputationPenalty,
      murmurTriggered,
      activeLiveOrders,
      occupiedTableCount: occupiedTables.size,
      seatedCount: seated.length,
    };
  }

  public getTableActionHint(
    tableId: TableStationId,
    hasCookedDish: boolean,
  ): 'serve_dish' | 'take_order' | 'inspect' {
    const atTable = this.customers.filter((c) => c.tableId === tableId);
    if (hasCookedDish && atTable.some((c) => c.state === 'WAITING_FOOD')) {
      return 'serve_dish';
    }
    if (atTable.some((c) => c.state === 'WAITING_ORDER_TAKE')) {
      return 'take_order';
    }
    return 'inspect';
  }

  public takeOrdersAtTable(tableId: TableStationId): LiveOrder[] {
    const takenOrders: LiveOrder[] = [];
    for (const c of this.customers) {
      if (
        c.tableId === tableId &&
        c.state === 'WAITING_ORDER_TAKE' &&
        c.order
      ) {
        const cfg = ARCHETYPE_BY_ID[c.archetypeId];
        const live: LiveOrder = {
          ...c.order,
          taken: true,
          patienceMax: cfg.foodPatienceSeconds,
          patienceRemaining: cfg.foodPatienceSeconds,
        };
        c.order = live;
        c.state = 'WAITING_FOOD';
        c.reactionIcon = 'none';
        takenOrders.push(live);
      }
    }
    return takenOrders;
  }

  public serveDishAtTable(
    tableId: TableStationId,
    dish: CookedDishItem,
    mastery: MasteryMap,
  ): OrderEvaluationSummary | null {
    const waitingCustomers = this.customers.filter(
      (c) => c.tableId === tableId && c.state === 'WAITING_FOOD' && c.order,
    );
    if (waitingCustomers.length === 0) {
      return null;
    }

    // Score each candidate so exact dish + modifier match always wins first
    let bestCandidate = waitingCustomers[0] as CustomerEntity;
    let bestScore = -1;

    for (const c of waitingCustomers) {
      const o = c.order;
      if (!o) {
        continue;
      }
      let score = 0;
      if (o.recipeId === dish.recipeId) {
        score += 100;
        if (o.spiceLevel === dish.spiceLevel) {
          score += 20;
        }
        if (o.friedEgg === dish.friedEgg) {
          score += 15;
        }
      }
      // Tie-break by lowest remaining patience
      score += (1 - o.patienceRemaining / Math.max(1, o.patienceMax)) * 5;
      if (score > bestScore) {
        bestScore = score;
        bestCandidate = c;
      }
    }

    const order = bestCandidate.order;
    if (!order || bestCandidate.seatIndex === null) {
      return null;
    }

    const summary = OrderSystem.evaluateServedDish(order, dish, mastery);
    const cfg = ARCHETYPE_BY_ID[bestCandidate.archetypeId];
    const seat = getSeatDef(tableId, bestCandidate.seatIndex);

    bestCandidate.state = 'EATING';
    bestCandidate.eatDuration = cfg.eatSeconds;
    bestCandidate.eatTimer = cfg.eatSeconds;
    bestCandidate.order = null;
    bestCandidate.tableDish = {
      recipeId: dish.recipeId,
      friedEgg: dish.friedEgg,
      isHot: RECIPE_BY_ID[dish.recipeId].station !== 'drink',
      x: seat.dishX,
      y: seat.dishY,
    };

    if (summary.isPhotoOpS) {
      bestCandidate.photoFlashTimer = 1.65;
      bestCandidate.reactionIcon = 'photo_flash';
      bestCandidate.reactionTimer = 2.8;
    } else if (summary.reactionKind === 'rank_s' || summary.reactionKind === 'rank_a') {
      bestCandidate.reactionIcon = summary.tipThb > 0 ? 'heart' : 'coin';
      bestCandidate.reactionTimer = 2.6;
    } else if (summary.reactionKind === 'cold_burnt') {
      bestCandidate.reactionIcon = 'storm';
      bestCandidate.reactionTimer = 2.6;
    } else {
      bestCandidate.reactionIcon = 'coin';
      bestCandidate.reactionTimer = 2.2;
    }

    const tipPart = summary.tipThb > 0 ? ` +${summary.tipThb}` : '';
    this.pushCallout(
      bestCandidate.x,
      bestCandidate.y - 34,
      `+${summary.basePriceThb}${tipPart} THB`,
      summary.tipThb > 0 ? 'gold' : 'cyan',
    );
    if (summary.reputationDelta !== 0) {
      const sign = summary.reputationDelta > 0 ? '+' : '';
      this.pushCallout(
        bestCandidate.x,
        bestCandidate.y - 44,
        `${sign}${summary.reputationDelta} REP`,
        summary.reputationDelta > 0 ? 'emerald' : 'crimson',
      );
    }

    return summary;
  }

  public hasAnyCustomerWaitingForOrder(tableId: TableStationId): boolean {
    return this.customers.some(
      (c) => c.tableId === tableId && c.state === 'WAITING_ORDER_TAKE',
    );
  }

  public hasAnyCustomerWaitingForFood(tableId: TableStationId): boolean {
    return this.customers.some(
      (c) => c.tableId === tableId && c.state === 'WAITING_FOOD',
    );
  }

  private pushCallout(
    x: number,
    y: number,
    text: string,
    tone: ServiceFloatingCallout['tone'],
  ): void {
    this.serviceCallouts.push({
      id: `svc_${Date.now()}_${Math.random()}`,
      x,
      y,
      text,
      tone,
      age: 0,
      maxAge: 2.1,
    });
  }

  private triggerAngryLeave(c: CustomerEntity): void {
    const seat =
      c.tableId && c.seatIndex !== null
        ? getSeatDef(c.tableId, c.seatIndex)
        : null;
    this.pushCallout(c.x, c.y - 34, '-2 REP', 'crimson');
    c.tableDish = null;
    c.order = null;
    c.tableId = null;
    c.seatIndex = null;
    c.state = 'LEAVING_ANGRY';
    c.reactionIcon = 'storm';
    c.reactionTimer = 3.5;
    c.waypoints = buildExitWaypoints(seat, c.exitX);
  }

  private pickArchetypeForTime(minutesSince1600: number): CustomerArchetypeId {
    const weighted: Array<{ id: CustomerArchetypeId; weight: number }> =
      CUSTOMER_ARCHETYPES.map((a) => {
        let weight = 1.0;
        if (a.peakWindow === 'evening' && minutesSince1600 < 420) {
          weight = 1.7;
        } else if (
          a.peakWindow === 'midnight' &&
          minutesSince1600 >= 240 &&
          minutesSince1600 <= 580
        ) {
          weight = 1.65;
        } else if (a.peakWindow === 'late' && minutesSince1600 >= 420) {
          weight = 1.9;
        }
        return { id: a.id, weight };
      });

    const total = weighted.reduce((sum, w) => sum + w.weight, 0);
    let roll = Math.random() * total;
    for (const w of weighted) {
      roll -= w.weight;
      if (roll <= 0) {
        return w.id;
      }
    }
    return 'office_worker';
  }

  private spawnSidewalkGuest(
    isOpen: boolean,
    phase: ShiftPhase,
    minutesSince1600: number,
    aromaFactor: number,
  ): void {
    const archetypeId = this.pickArchetypeForTime(minutesSince1600);
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -16 : 496;
    const exitX = fromLeft ? 504 : -24;
    const sniffX = 212 + Math.random() * 56;

    const lead = this.createCustomerEntity(archetypeId, startX, exitX, sniffX);
    lead.waypoints = [{ x: sniffX, y: 234 }];
    this.customers.push(lead);

    // Optional companion if open, enough seats, and archetype favors dining in pairs
    const cfg = ARCHETYPE_BY_ID[archetypeId];
    if (
      isOpen &&
      phase !== 'CLOSING_TIME' &&
      Math.random() < cfg.pairSpawnChance * (0.7 + aromaFactor * 0.5) &&
      this.getAvailableSeats().length >= 2
    ) {
      const companionArchetype =
        Math.random() < 0.6 ? archetypeId : this.pickArchetypeForTime(minutesSince1600);
      const offsetStart = fromLeft ? startX - 18 : startX + 18;
      const companion = this.createCustomerEntity(
        companionArchetype,
        offsetStart,
        exitX,
        sniffX + (fromLeft ? -14 : 14),
      );
      companion.waypoints = [{ x: companion.sniffX, y: 234 }];
      this.customers.push(companion);
    }
  }

  private createCustomerEntity(
    archetypeId: CustomerArchetypeId,
    startX: number,
    exitX: number,
    sniffX: number,
  ): CustomerEntity {
    const id = `cust_${this.seq}`;
    this.seq += 1;
    return {
      id,
      archetypeId,
      state: 'PASSING_SNIFF',
      x: startX,
      y: 234,
      facing: startX < 240 ? 'right' : 'left',
      isMoving: true,
      walkCycleTime: Math.random() * 4,
      tableId: null,
      seatIndex: null,
      waypoints: [],
      sniffX,
      sniffPauseTimer: 0,
      hasSniffed: false,
      enteredDoorChimePlayed: false,
      decidingTimer: 0,
      eatTimer: 0,
      eatDuration: 0,
      photoFlashTimer: 0,
      reactionIcon: 'none',
      reactionTimer: 0,
      order: null,
      tableDish: null,
      exitX,
    };
  }

  private getAvailableSeats(): SeatSlotDefinition[] {
    const taken = new Set<string>();
    for (const c of this.customers) {
      if (c.tableId && c.seatIndex !== null) {
        taken.add(`${c.tableId}:${c.seatIndex}`);
      }
    }
    return SEAT_DEFINITIONS.filter((s) => !taken.has(`${s.tableId}:${s.seatIndex}`));
  }

  private tryEnterAndClaimSeat(
    c: CustomerEntity,
    streetAromaAppeal: number,
  ): boolean {
    const freeSeats = this.getAvailableSeats();
    if (freeSeats.length === 0) {
      return false;
    }

    const cfg = ARCHETYPE_BY_ID[c.archetypeId];
    // Base 52% walk-in chance when diner is open, rising up to ~95% with high Wok Aroma!
    const pullChance = Math.min(
      0.96,
      0.52 + (streetAromaAppeal / 100) * 0.44 * cfg.aromaSusceptibility,
    );
    if (Math.random() > pullChance) {
      return false;
    }

    // Prefer seats at tables that aren't overcrowded, or join a friend at same table
    const shuffled = [...freeSeats].sort(() => Math.random() - 0.5);
    const chosenSeat = shuffled[0];
    if (!chosenSeat) {
      return false;
    }

    c.tableId = chosenSeat.tableId;
    c.seatIndex = chosenSeat.seatIndex;
    c.state = 'WALKING_IN';
    c.waypoints = buildEntryWaypoints(chosenSeat);
    return true;
  }

  private stepWaypoints(
    c: CustomerEntity,
    speed: number,
    dtSeconds: number,
  ): boolean {
    const target = c.waypoints[0];
    if (!target) {
      c.isMoving = false;
      return true;
    }

    const dx = target.x - c.x;
    const dy = target.y - c.y;
    const dist = Math.hypot(dx, dy);
    const maxStep = speed * dtSeconds;

    c.isMoving = true;
    c.walkCycleTime += dtSeconds;

    if (Math.abs(dx) >= Math.abs(dy)) {
      c.facing = dx >= 0 ? 'right' : 'left';
    } else {
      c.facing = dy >= 0 ? 'down' : 'up';
    }

    if (dist <= maxStep || dist < 0.8) {
      c.x = target.x;
      c.y = target.y;
      c.waypoints.shift();
      if (c.waypoints.length === 0) {
        c.isMoving = false;
        return true;
      }
      return false;
    }

    c.x += (dx / dist) * maxStep;
    c.y += (dy / dist) * maxStep;
    return false;
  }
}
