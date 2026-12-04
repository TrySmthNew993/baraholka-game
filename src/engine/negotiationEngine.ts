import type {
  ChatMessage,
  Currency,
  DialogueChoice,
  LocalizedText,
  MarketplaceItem,
  NegotiationSession,
  OutcomeType,
  SellerPersonality,
} from '../types/game';
import { formatPrice } from '../utils/currency';

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function roundPriceUah(price: number): number {
  if (price <= 0) return 0;
  if (price >= 2000) return Math.round(price / 50) * 50;
  if (price >= 500) return Math.round(price / 25) * 25;
  return Math.round(price / 10) * 10;
}

export function clampPatience(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

const BLOCK_MESSAGES: Record<SellerPersonality, LocalizedText> = {
  reseller: {
    uk: 'За такі копійки йди на секонд, братику. Усе, не трать мій час. ЧС.',
    en: 'For pennies like that go hit a thrift bin, bro. Stop wasting my time. Blocked.',
  },
  student: {
    uk: 'Бро, я і так їм мівіну, куди ще дешевше?? Все, я спати, удачі.',
    en: 'Bro I’m already living on instant noodles, how much lower?? I’m out, blocked.',
  },
  grandma: {
    uk: 'Ой, молодий чоловіче, совісті у вас нема! Не буду я з вами балакати. Прощавайте!',
    en: 'Oh my word, have you no shame! I won’t talk to rude folks. Goodbye!',
  },
  geek: {
    uk: 'Ти явно не розумієшся на залізі й ринковій вартості. Діалог закрито. Бан.',
    en: 'You clearly have zero grasp of market value or specs. Thread closed. Blocked.',
  },
  tired: {
    uk: 'Мені простіше це викинути в смітник, ніж далі переписуватись. До побачення.',
    en: 'Honestly it’s easier to throw this in the dumpster than keep texting. Bye.',
  },
  weirdo: {
    uk: 'Твоя аура мені не підходить. Ця річ не хоче до тебе йти. Прощавай.',
    en: 'Your aura is completely off. This item refuses to go to you. Farewell.',
  },
  parent: {
    uk: 'У мене дитина плаче, а ви тут копійки торгуєте! Все, не пишіть сюди більше.',
    en: 'My toddler is screaming and you’re lowballing me?! Do not message me again.',
  },
  hipster: {
    uk: 'Сорі, але цей вайб занадто токсичний. Краще залишу собі в колекцію.',
    en: 'Sorry, this energy is way too toxic. I’ll just keep it in my archive.',
  },
};

const SNATCHED_MESSAGES: Record<SellerPersonality, LocalizedText> = {
  reseller: {
    uk: 'Поки ти думав, нормальний клієнт уже оформив доставку за повну ціну. Бувай!',
    en: 'While you were hesitating, a real buyer paid full price with shipping. Later!',
  },
  student: {
    uk: 'Ой, сорі! Тільки що написав чувак з гуртожитку і забрав прямо зараз без торгу 😅',
    en: 'Oops sorry! A guy from my dorm just grabbed it for asking price right now 😅',
  },
  grandma: {
    uk: 'Ой, сусідка щойно зайшла на чай і забрала онукові. Вибачте, не встигли!',
    en: 'Oh dear, my neighbor just popped in for tea and bought it for her grandson!',
  },
  geek: {
    uk: 'Лот продано на профільному форумі за повний прайс. Треба було вирішувати швидше.',
    en: 'Sold on a collector forum for full asking price. Should have moved faster.',
  },
  tired: {
    uk: 'Хтось щойно мовчки натиснув «Купити» без жодного повідомлення. Рай. Продано.',
    en: 'Someone just silently clicked Buy without a single message. Bliss. Sold.',
  },
  weirdo: {
    uk: 'Всесвіт прислав іншого покупця — він навіть не питав про знижку. Річ пішла до нього.',
    en: 'The universe sent another buyer who didn’t even haggle. It belongs to them now.',
  },
  parent: {
    uk: 'Вибачте, вже забрала мама з нашого майданчика без зайвих питань!',
    en: 'Sorry, a mom from our playground just picked it up with zero hassle!',
  },
  hipster: {
    uk: 'Сорі, знайомий фотограф щойно перехопив. Хто перший — того й естетика.',
    en: 'Sorry, a photographer friend just claimed it. First come, first served.',
  },
};

const ACCEPT_MESSAGES: Record<SellerPersonality, LocalizedText> = {
  reseller: {
    uk: 'Ладно, забирай, ти реально жорсткий перемовник. Оформляємо, поки я не передумав!',
    en: 'Fine, take it, you drive a hard bargain. Let’s close before I change my mind!',
  },
  student: {
    uk: 'Ех, по руках! Якраз вистачить на піцу і проїзд. Відправляю сьогодні!',
    en: 'Deal! That’s enough for pizza and rent. I’ll ship it out today!',
  },
  grandma: {
    uk: 'Добре, сонечко, нехай вам служить! Добра людина — не шкода й поступитися.',
    en: 'Alright sweetheart, may it serve you well! Happy to give a discount to a nice person.',
  },
  geek: {
    uk: 'Окей, аргументована ціна. Бачу, річ потрапить у правильні руки. Домовились.',
    en: 'Alright, fair valuation. Glad it’s going to someone who appreciates it. Deal.',
  },
  tired: {
    uk: 'Згода. Просто заберіть це нарешті з мого коридору, будь ласка.',
    en: 'Agreed. Please just get this out of my hallway already.',
  },
  weirdo: {
    uk: 'Цікава цифра... у ній є гармонія. Добре, забирай!',
    en: 'Interesting number... it has good energy. Fine, it’s yours!',
  },
  parent: {
    uk: 'Домовились! Тільки заберіть швидко, поки малюк знову не знайшов цю коробку.',
    en: 'Deal! Just grab it soon before the kid discovers the box again.',
  },
  hipster: {
    uk: 'По руках. Головне, щоб річ жила далі, а не припадала пилом.',
    en: 'You got it. All that matters is that it gets a second life.',
  },
};

export function createInitialSession(item: MarketplaceItem): NegotiationSession {
  const startNode = item.dialogue[item.startNodeId];
  const messages: ChatMessage[] = [
    {
      id: makeId('sys'),
      sender: 'system',
      text: {
        uk: `Ви відкрили чат щодо «${item.title.uk}»`,
        en: `You started a chat about "${item.title.en}"`,
      },
      timestamp: nowTime(),
    },
    {
      id: makeId('sel'),
      sender: 'seller',
      text: startNode.sellerMessage,
      timestamp: nowTime(),
    },
  ];

  if (startNode.sellerFollowUp) {
    messages.push({
      id: makeId('sel2'),
      sender: 'seller',
      text: startNode.sellerFollowUp,
      timestamp: nowTime(),
    });
  }

  return {
    itemId: item.id,
    currentNodeId: item.startNodeId,
    currentPriceUah: item.priceUah,
    patience: item.seller.initialPatience,
    offersMade: 0,
    messages,
    status: 'active',
    updatedAt: Date.now(),
  };
}

function buildOutcomeSummary(
  item: MarketplaceItem,
  type: OutcomeType,
  title: LocalizedText,
  summary: LocalizedText,
  finalPriceUah: number,
  bonusValueUah = 0
): NonNullable<NegotiationSession['outcome']> {
  let savedUah = 0;
  if (type === 'steal' || type === 'deal' || type === 'bonus' || type === 'barter' || type === 'secret') {
    savedUah = Math.max(0, item.priceUah - finalPriceUah) + bonusValueUah;
  } else if (type === 'exposed') {
    // Saved yourself from buying a lemon/scam!
    savedUah = Math.round(item.priceUah * 0.4);
  }
  const discountPct =
    type === 'blocked' || type === 'snatched' || type === 'exposed'
      ? 0
      : Math.max(0, Math.round(((item.priceUah - finalPriceUah) / item.priceUah) * 100));

  return {
    type,
    title,
    summary,
    finalPriceUah,
    savedUah,
    discountPct,
    completedAt: Date.now(),
  };
}

export function applyDialogueChoice(
  item: MarketplaceItem,
  session: NegotiationSession,
  choice: DialogueChoice
): { updatedSession: NegotiationSession; sellerReplies: ChatMessage[] } {
  const playerMsg: ChatMessage = {
    id: makeId('usr'),
    sender: 'player',
    text: choice.playerMessage,
    timestamp: nowTime(),
    isRead: true,
  };

  let newPatience = clampPatience(session.patience + (choice.patienceDelta ?? 0));
  let newPriceUah = session.currentPriceUah;

  if (choice.priceDeltaPct) {
    newPriceUah = roundPriceUah(newPriceUah * (1 + choice.priceDeltaPct / 100));
  }

  const nextNode = item.dialogue[choice.nextNodeId];
  if (!nextNode) {
    throw new Error(`Missing dialogue node "${choice.nextNodeId}" in item "${item.id}"`);
  }

  if (nextNode.setPricePct !== undefined) {
    newPriceUah = roundPriceUah(item.priceUah * (nextNode.setPricePct / 100));
  }

  const sellerReplies: ChatMessage[] = [];

  // Auto-block if patience hit 0 and the target node is not already a terminal outcome
  if (newPatience <= 0 && !nextNode.outcome) {
    const blockMsg: ChatMessage = {
      id: makeId('sel-blk'),
      sender: 'seller',
      text: BLOCK_MESSAGES[item.seller.personality],
      timestamp: nowTime(),
    };
    sellerReplies.push(blockMsg);

    const outcome = buildOutcomeSummary(
      item,
      'blocked',
      { uk: 'Вас заблоковано!', en: 'You Got Blocked!' },
      {
        uk: 'Терпіння продавця лопнуло. Іноді краще трохи пом’якшити тон!',
        en: 'The seller ran out of patience. Sometimes a softer approach pays off!',
      },
      item.priceUah
    );

    return {
      updatedSession: {
        ...session,
        currentNodeId: choice.nextNodeId,
        currentPriceUah: newPriceUah,
        patience: 0,
        messages: [...session.messages, playerMsg],
        status: 'finished',
        outcome,
        updatedAt: Date.now(),
      },
      sellerReplies,
    };
  }

  sellerReplies.push({
    id: makeId('sel'),
    sender: 'seller',
    text: nextNode.sellerMessage,
    timestamp: nowTime(),
  });

  if (nextNode.sellerFollowUp) {
    sellerReplies.push({
      id: makeId('sel2'),
      sender: 'seller',
      text: nextNode.sellerFollowUp,
      timestamp: nowTime(),
    });
  }

  if (nextNode.outcome) {
    const finalPrice =
      nextNode.outcome.finalPriceUah !== undefined
        ? nextNode.outcome.finalPriceUah
        : newPriceUah;
    const outcome = buildOutcomeSummary(
      item,
      nextNode.outcome.type,
      nextNode.outcome.title,
      nextNode.outcome.summary,
      finalPrice,
      nextNode.outcome.bonusValueUah ?? 0
    );

    return {
      updatedSession: {
        ...session,
        currentNodeId: choice.nextNodeId,
        currentPriceUah: finalPrice,
        patience: newPatience,
        messages: [...session.messages, playerMsg],
        status: 'finished',
        outcome,
        updatedAt: Date.now(),
      },
      sellerReplies,
    };
  }

  return {
    updatedSession: {
      ...session,
      currentNodeId: choice.nextNodeId,
      currentPriceUah: newPriceUah,
      patience: newPatience,
      messages: [...session.messages, playerMsg],
      status: 'active',
      updatedAt: Date.now(),
    },
    sellerReplies,
  };
}

export function applyCustomOffer(
  item: MarketplaceItem,
  session: NegotiationSession,
  offerUah: number,
  displayCurrency: Currency
): { updatedSession: NegotiationSession; sellerReplies: ChatMessage[] } {
  const cleanOfferUah = Math.max(10, Math.round(offerUah));
  const formattedUah = formatPrice(cleanOfferUah, 'UAH');
  const formattedEur = formatPrice(cleanOfferUah, 'EUR');
  const shown = displayCurrency === 'UAH' ? formattedUah : formattedEur;

  const playerMsg: ChatMessage = {
    id: makeId('usr-offer'),
    sender: 'player',
    offerPriceUah: cleanOfferUah,
    text: {
      uk: `Пропоную ${shown} — заберу без зайвих питань. Домовились?`,
      en: `I can offer ${shown} — quick, painless pickup. Deal?`,
    },
    timestamp: nowTime(),
    isRead: true,
  };

  const offersMade = session.offersMade + 1;

  // Dynamic seller floor influenced by current patience
  const patienceFactor = (session.patience - 50) / 100; // -0.5 to +0.5
  const effectiveFloor = Math.round(item.minPriceUah * (1 - patienceFactor * 0.14));

  // Case 1: Offer is at or above effective floor -> Accepted!
  if (cleanOfferUah >= effectiveFloor || cleanOfferUah >= session.currentPriceUah) {
    const finalPrice = Math.min(cleanOfferUah, session.currentPriceUah);
    const isSteal = finalPrice <= item.stealPriceUah;
    const outcomeType: OutcomeType = isSteal ? 'steal' : 'deal';

    const reply: ChatMessage = {
      id: makeId('sel-acc'),
      sender: 'seller',
      text: ACCEPT_MESSAGES[item.seller.personality],
      timestamp: nowTime(),
    };

    const outcome = buildOutcomeSummary(
      item,
      outcomeType,
      isSteal
        ? { uk: 'Ідеальний торг! Снайпер ціни', en: 'Price Sniper! Insane Deal' }
        : { uk: 'Угоду закрито!', en: 'Deal Closed!' },
      isSteal
        ? {
            uk: 'Ви точно відчули межу продавця і забрали товар за мінімум!',
            en: 'You read the seller like a book and nailed their rock-bottom price!',
          }
        : {
            uk: 'Продавець погодився на вашу ціну. Солідна економія!',
            en: 'The seller accepted your custom offer. Nice savings!',
          },
      finalPrice
    );

    return {
      updatedSession: {
        ...session,
        currentPriceUah: finalPrice,
        offersMade,
        messages: [...session.messages, playerMsg],
        status: 'finished',
        outcome,
        updatedAt: Date.now(),
      },
      sellerReplies: [reply],
    };
  }

  // Case 2: Insultingly lowball offer -> Instant or near-instant block
  const lowballRatio = cleanOfferUah / item.minPriceUah;
  const patiencePenalty = lowballRatio < 0.65 ? 55 : lowballRatio < 0.8 ? 28 : 16;
  const newPatience = clampPatience(session.patience - patiencePenalty);

  if (newPatience <= 0 || lowballRatio < 0.52) {
    const reply: ChatMessage = {
      id: makeId('sel-low'),
      sender: 'seller',
      text: BLOCK_MESSAGES[item.seller.personality],
      timestamp: nowTime(),
    };

    const outcome = buildOutcomeSummary(
      item,
      'blocked',
      { uk: 'Занадто нахабна ставка — ЧС!', en: 'Lowballed Into a Block!' },
      {
        uk: 'Ваша пропозиція виявилась надто низькою — продавець образився і заблокував вас.',
        en: 'Your offer was way too low — the seller got offended and blocked you.',
      },
      item.priceUah
    );

    return {
      updatedSession: {
        ...session,
        patience: 0,
        offersMade,
        messages: [...session.messages, playerMsg],
        status: 'finished',
        outcome,
        updatedAt: Date.now(),
      },
      sellerReplies: [reply],
    };
  }

  // Case 3: Dragged out with 3+ unsuccessful custom offers -> Someone else snatches it!
  if (offersMade >= 3) {
    const reply: ChatMessage = {
      id: makeId('sel-snatch'),
      sender: 'seller',
      text: SNATCHED_MESSAGES[item.seller.personality],
      timestamp: nowTime(),
    };

    const outcome = buildOutcomeSummary(
      item,
      'snatched',
      { uk: 'Товар перехопили!', en: 'Snatched by Another Buyer!' },
      {
        uk: 'Поки ви тричі збивали ціну, хтось купив без торгу.',
        en: 'While you kept haggling, someone else paid asking price.',
      },
      item.priceUah
    );

    return {
      updatedSession: {
        ...session,
        patience: newPatience,
        offersMade,
        messages: [...session.messages, playerMsg],
        status: 'finished',
        outcome,
        updatedAt: Date.now(),
      },
      sellerReplies: [reply],
    };
  }

  // Case 4: Counter-offer! Seller comes down partway toward their floor
  const targetCounter = Math.max(
    effectiveFloor,
    roundPriceUah((session.currentPriceUah + Math.max(cleanOfferUah, effectiveFloor)) / 2)
  );
  const counterPrice = Math.min(session.currentPriceUah, targetCounter);
  const counterUahStr = formatPrice(counterPrice, 'UAH');
  const counterEurStr = formatPrice(counterPrice, 'EUR');
  const shownCounter = displayCurrency === 'UAH' ? counterUahStr : counterEurStr;

  const reply: ChatMessage = {
    id: makeId('sel-cnt'),
    sender: 'seller',
    text: {
      uk: `Ні, це замало. Але якщо реально забираєте — можу скинути до ${shownCounter}. Нижче вже важко.`,
      en: `Nah, that’s too low. If you’re serious though, I can come down to ${shownCounter}. Hard to go lower.`,
    },
    timestamp: nowTime(),
  };

  return {
    updatedSession: {
      ...session,
      currentPriceUah: counterPrice,
      patience: newPatience,
      offersMade,
      messages: [...session.messages, playerMsg],
      status: 'active',
      updatedAt: Date.now(),
    },
    sellerReplies: [reply],
  };
}

export function buyAtCurrentPrice(
  item: MarketplaceItem,
  session: NegotiationSession
): { updatedSession: NegotiationSession; sellerReplies: ChatMessage[] } {
  const finalPrice = session.currentPriceUah;
  const isSteal = finalPrice <= item.stealPriceUah;
  const outcomeType: OutcomeType = isSteal ? 'steal' : 'deal';

  const playerMsg: ChatMessage = {
    id: makeId('usr-buy'),
    sender: 'player',
    text: {
      uk: 'Добре, беру за вашу ціну! Оформляю доставку.',
      en: 'Alright, I’ll take it at your asking price! Sending payment now.',
    },
    timestamp: nowTime(),
    isRead: true,
  };

  const reply: ChatMessage = {
    id: makeId('sel-buy'),
    sender: 'seller',
    text: {
      uk: 'Супер! Ось би всі покупці були такі адекватні. Вже пакую!',
      en: 'Awesome! Wish every buyer was this easy. Packing it up right now!',
    },
    timestamp: nowTime(),
  };

  const outcome = buildOutcomeSummary(
    item,
    outcomeType,
    isSteal
      ? { uk: 'Снайпер ціни!', en: 'Price Sniper!' }
      : { uk: 'Швидка покупка', en: 'Quick Purchase' },
    finalPrice < item.priceUah
      ? {
          uk: 'Ви зафіксували вигідну ціну вчасно, поки продавець не передумав.',
          en: 'You locked in the discounted price before the seller changed their mind.',
        }
      : {
          uk: 'Куплено за стартову ціну без торгу — без ризику, але й без економії.',
          en: 'Bought at full asking price — zero risk, zero savings.',
        },
    finalPrice
  );

  return {
    updatedSession: {
      ...session,
      messages: [...session.messages, playerMsg],
      status: 'finished',
      outcome,
      updatedAt: Date.now(),
    },
    sellerReplies: [reply],
  };
}
