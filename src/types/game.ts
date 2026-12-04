export type Language = 'uk' | 'en';
export type Currency = 'UAH' | 'EUR';

export interface LocalizedText {
  uk: string;
  en: string;
}

export type CategoryId =
  | 'all'
  | 'electronics'
  | 'home'
  | 'fashion'
  | 'hobby'
  | 'vintage';

export type ConditionId = 'like_new' | 'good' | 'fair' | 'for_parts';

export type ItemTag =
  | 'negotiable'
  | 'urgent'
  | 'no_haggle'
  | 'delivery'
  | 'pickup_only';

export type SellerPersonality =
  | 'reseller'
  | 'student'
  | 'grandma'
  | 'geek'
  | 'tired'
  | 'weirdo'
  | 'parent'
  | 'hipster';

export type OutcomeType =
  | 'steal'
  | 'deal'
  | 'bonus'
  | 'barter'
  | 'exposed'
  | 'secret'
  | 'blocked'
  | 'snatched';

export type ChoiceTone =
  | 'polite'
  | 'detective'
  | 'bold'
  | 'funny'
  | 'barter'
  | 'fast'
  | 'walkaway'
  | 'accept';

export interface SellerProfile {
  name: LocalizedText;
  avatarColor: string;
  initials: string;
  rating: number;
  dealsCount: number;
  memberSince: string;
  responseSpeed: LocalizedText;
  personality: SellerPersonality;
  badge: LocalizedText;
  initialPatience: number; // 0-100
}

export interface DialogueOutcome {
  type: OutcomeType;
  title: LocalizedText;
  summary: LocalizedText;
  /** Final price in UAH (0 for exposed/blocked/snatched/free secret, or overridden by currentPrice) */
  finalPriceUah?: number;
  /** Bonus value in UAH to add to savings if outcome is bonus/barter/secret */
  bonusValueUah?: number;
}

export interface DialogueChoice {
  id: string;
  tone: ChoiceTone;
  label: LocalizedText;
  /** Exact message text sent by player in chat */
  playerMessage: LocalizedText;
  /** Next node id */
  nextNodeId: string;
  /** How much seller patience changes (-40 to +25) */
  patienceDelta?: number;
  /** Percentage or fixed UAH discount seller applies on entering nextNode (negative = cheaper) */
  priceDeltaPct?: number;
  /** Minimum patience required to show or succeed; if patience falls <= 0, triggers auto-block */
  risky?: boolean;
}

export interface DialogueNode {
  id: string;
  /** Seller reply shown when reaching this node */
  sellerMessage: LocalizedText;
  /** Optional second quick follow-up bubble from seller */
  sellerFollowUp?: LocalizedText;
  /** Choices available to player at this node */
  choices?: DialogueChoice[];
  /** Whether player can use the custom "Make an Offer" slider on this node */
  allowOffer?: boolean;
  /** If set, reaching this node ends the negotiation with this outcome */
  outcome?: DialogueOutcome;
  /** Override seller price to a % of original listing price */
  setPricePct?: number;
}

export interface MarketplaceItem {
  id: string;
  title: LocalizedText;
  category: Exclude<CategoryId, 'all'>;
  /** Base listing price in UAH */
  priceUah: number;
  /** Hidden realistic floor price in UAH where seller agrees */
  minPriceUah: number;
  /** Price threshold (UAH) at or below which a deal counts as a "Steal" trophy */
  stealPriceUah: number;
  condition: ConditionId;
  location: LocalizedText;
  postedAt: LocalizedText;
  views: number;
  tags: ItemTag[];
  description: LocalizedText;
  /** Subtle hint shown if player inspects carefully */
  clueHint: LocalizedText;
  image: string;
  seller: SellerProfile;
  dialogue: Record<string, DialogueNode>;
  startNodeId: string;
}

export interface ChatMessage {
  id: string;
  sender: 'seller' | 'player' | 'system';
  text: LocalizedText;
  timestamp: string;
  offerPriceUah?: number;
  isRead?: boolean;
}

export interface NegotiationSession {
  itemId: string;
  currentNodeId: string;
  currentPriceUah: number;
  patience: number; // 0-100
  offersMade: number;
  messages: ChatMessage[];
  status: 'active' | 'finished';
  outcome?: {
    type: OutcomeType;
    title: LocalizedText;
    summary: LocalizedText;
    finalPriceUah: number;
    savedUah: number;
    discountPct: number;
    completedAt: number;
  };
  updatedAt: number;
}

export interface GameState {
  language: Language;
  currency: Currency;
  favorites: string[];
  sessions: Record<string, NegotiationSession>;
  /** Best outcome achieved per item (persisted even if player replays) */
  unlockedOutcomes: OutcomeType[];
  completedItemIds: string[];
  totalSavedUah: number;
  dealsClosed: number;
}
