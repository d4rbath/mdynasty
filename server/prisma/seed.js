import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  await prisma.caseOpening.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.caseItem.deleteMany();
  await prisma.item.deleteMany();
  await prisma.case.deleteMany();
  await prisma.userPromoCode.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);
  const testUser = await prisma.user.create({
    data: {
      username: 'testuser',
      email: 'test@example.com',
      passwordHash: hashedPassword,
      balance: 5000,
    },
  });
  console.log('Created test user:', testUser.username, testUser.email);

// тестовые предметы
  const runeItems = [
    {
      name: 'РУНА БОГАТСТВА',
      description: 'Руна, увеличивающая получаемое золото',
      image: '/media/Rune/bountyRune.webp',
      rarity: 'COMMON',
    },
    {
      name: 'РУНА МУДРОСТИ',
      description: 'Руна, увеличивающая получаемый опыт',
      image: '/media/Rune/wisdomRune.webp',
      rarity: 'COMMON',
    },
    {
      name: 'РУНА РЕГЕНЕРАЦИИ',
      description: 'Руна, восстанавливающая здоровье',
      image: '/media/Rune/regenRune.png',
      rarity: 'RARE',
    },
    {
      name: 'РУНА ИЛЛЮЗИЙ',
      description: 'Руна, создающая иллюзии',
      image: '/media/Rune/illusionRune.webp',
      rarity: 'EPIC',
    },
    {
      name: 'РУНА ДВОЙНОГО УРОНА',
      description: 'Руна, удваивающая наносимый урон',
      image: '/media/Rune/ddRune.webp',
      rarity: 'LEGENDARY',
    },
  ];

  const createdRunes = [];
  for (const rune of runeItems) {
    const item = await prisma.item.create({ data: rune });
    createdRunes.push(item);
    console.log(`Created item: ${item.name}`);
  }

  // кесы рун
  const runeCases = [
    {
      name: 'КЕЙС РУН БОГАТСТВА',
      description: 'Кейс с рунами богатства',
      price: 100,
      image: '/media/Rune/bountyRune.webp',
      rarity: 'COMMON',
    },
    {
      name: 'КЕЙС РУН МУДРОСТИ',
      description: 'Кейс с рунами мудрости',
      price: 200,
      image: '/media/Rune/wisdomRune.webp',
      rarity: 'COMMON',
    },
    {
      name: 'КЕЙС РУН РЕГЕНЕРАЦИИ',
      description: 'Кейс с рунами регенерации',
      price: 300,
      image: '/media/Rune/regenRune.png',
      rarity: 'RARE',
    },
    {
      name: 'КЕЙС РУН ИЛЛЮЗИЙ',
      description: 'Кейс с рунами иллюзий',
      price: 400,
      image: '/media/Rune/illusionRune.webp',
      rarity: 'EPIC',
    },
    {
      name: 'КЕЙС РУН ДВОЙНОГО УРОНА',
      description: 'Кейс с рунами двойного урона',
      price: 500,
      image: '/media/Rune/ddRune.webp',
      rarity: 'LEGENDARY',
    },
  ];

  const createdRuneCases = [];
  for (const caseData of runeCases) {
    const caseItem = await prisma.case.create({ data: caseData });
    createdRuneCases.push(caseItem);
    console.log(`Created case: ${caseItem.name}`);
  }

  const dropChances = {
    COMMON: { COMMON: 70, RARE: 20, EPIC: 8, LEGENDARY: 2 },
    RARE: { COMMON: 50, RARE: 30, EPIC: 15, LEGENDARY: 5 },
    EPIC: { COMMON: 40, RARE: 30, EPIC: 20, LEGENDARY: 10 },
    LEGENDARY: { COMMON: 30, RARE: 25, EPIC: 25, LEGENDARY: 20 },
  };

  for (let i = 0; i < createdRuneCases.length; i++) {
    const caseItem = createdRuneCases[i];
    const rune = createdRunes[i];
    const rarity = caseItem.rarity;
    const chances = dropChances[rarity];

    await prisma.caseItem.create({
      data: {
        caseId: caseItem.id,
        itemId: rune.id,
        rarity: rune.rarity,
        dropChance: chances[rune.rarity],
      },
    });

    for (let j = 0; j < createdRunes.length; j++) {
      if (i !== j) {
        const otherRune = createdRunes[j];
        const chance = chances[otherRune.rarity] * 0.3; 
        await prisma.caseItem.create({
          data: {
            caseId: caseItem.id,
            itemId: otherRune.id,
            rarity: otherRune.rarity,
            dropChance: chance,
          },
        });
      }
    }
  }

  const basicCases = [
    {
      name: 'КЕЙС ТИШИНЫ',
      description: 'Кейс тишины',
      price: 100,
      image: '/media/Cases/silentCase.png',
      rarity: 'COMMON',
    },
    {
      name: 'КЕЙС РИНГ МАСТЕРА',
      description: 'Кейс ринг мастера',
      price: 200,
      image: '/media/Cases/ringmasterCase.png',
      rarity: 'COMMON',
    },
    {
      name: 'КЕЙС ТЕЛЕПОРТАЦИИ',
      description: 'Кейс телепортации',
      price: 300,
      image: '/media/Cases/tpCase.png',
      rarity: 'RARE',
    },
    {
      name: 'КЕЙС ГАБЕНА',
      description: 'Кейс Габена',
      price: 400,
      image: '/media/Cases/gabenCase.png',
      rarity: 'EPIC',
    },
    {
      name: 'КЕЙС ЧЕМПИОНА',
      description: 'Кейс чемпиона',
      price: 500,
      image: '/media/Cases/championCase.png',
      rarity: 'LEGENDARY',
    },
  ];

  const createdBasicCases = [];
  for (const caseData of basicCases) {
    const caseItem = await prisma.case.create({ data: caseData });
    createdBasicCases.push(caseItem);
    console.log(`Created case: ${caseItem.name}`);
  }

  for (const caseItem of createdBasicCases) {
    const rarity = caseItem.rarity;
    const chances = dropChances[rarity];

    for (const rune of createdRunes) {
      const baseChance = chances[rune.rarity];
      const chance = baseChance * (0.8 + Math.random() * 0.4);
      await prisma.caseItem.create({
        data: {
          caseId: caseItem.id,
          itemId: rune.id,
          rarity: rune.rarity,
          dropChance: Math.min(100, chance),
        },
      });
    }
  }

  const championCaseItems = [
    { name: 'Bird of Prey', image: '/media/Items/BirdOfPrey_1.webp', rarity: 'EPIC' },
    { name: 'Brightfist', image: '/media/Items/Brightfist_2.webp', rarity: 'COMMON' },
    { name: 'Croccent Huntress', image: '/media/Items/CrescentHuntress_3.webp', rarity: 'EPIC' },
    { name: 'Crystal Colossus', image: '/media/Items/CrystalColossus_4.webp', rarity: 'EPIC' },
    { name: 'Interstellar Astasium', image: '/media/Items/InterstellarAstrarium_5.webp', rarity: 'COMMON' },
    { name: 'Leonid Luminesky', image: '/media/Items/LeonidLuminosity_6.webp', rarity: 'RARE' },
    { name: 'Mechanancer', image: '/media/Items/Mechamancer_7.webp', rarity: 'RARE' },
    { name: 'Piscro Gemini', image: '/media/Items/PiscesGemini_8.webp', rarity: 'COMMON' },
    { name: 'Rotteri The Clown', image: '/media/Items/RotzoTheClown_9.webp', rarity: 'RARE' },
    { name: 'Secondhand Sorcery', image: '/media/Items/SecondhandSorcery_10.webp', rarity: 'LEGENDARY' },
    { name: 'Seeker of the Black Sands', image: '/media/Items/SerketOfTheBlackSands_11.webp', rarity: 'EPIC' },
    { name: 'Shuffles', image: '/media/Items/Snailfire_12.webp', rarity: 'RARE' },
    { name: 'Spotb of the Shadowsvil', image: '/media/Items/SpoilsOfTheShadowveil_13.webp', rarity: 'LEGENDARY' },
    { name: 'Striferandgirdester', image: '/media/Items/StarlornAdjudicator_14.webp', rarity: 'LEGENDARY' },
    { name: 'DishApp Loves', image: '/media/Items/UndyingLove_15.webp', rarity: 'COMMON' },
    { name: 'Villacasse', image: '/media/Items/VileVessel_16.webp', rarity: 'COMMON' },
  ];

  const createdChampionItems = [];
  for (const itemData of championCaseItems) {
    const item = await prisma.item.create({
      data: {
        name: itemData.name,
        image: itemData.image,
        rarity: itemData.rarity,
      },
    });
    createdChampionItems.push(item);
    console.log(`Created champion item: ${item.name}`);
  }

  const championCase = createdBasicCases.find(c => c.name === 'КЕЙС ЧЕМПИОНА');
  if (championCase) {
    const championRarities = {
      1: 'EPIC',    // Bird of Prey
      2: 'COMMON',  // Brightfist
      3: 'EPIC',    // Croccent Huntress
      4: 'EPIC',    // Crystal Colossus
      5: 'COMMON',  // Interstellar Astasium
      6: 'RARE',    // Leonid Luminesky
      7: 'RARE',    // Mechanancer
      8: 'COMMON',  // Piscro Gemini
      9: 'RARE',    // Rotteri The Clown
      10: 'LEGENDARY', // Secondhand Sorcery
      11: 'EPIC',   // Seeker of the Black Sands
      12: 'RARE',   // Shuffles
      13: 'LEGENDARY', // Spotb of the Shadowsvil
      14: 'LEGENDARY', // Striferandgirdester
      15: 'COMMON', // DishApp Loves
      16: 'COMMON', // Villacasse
    };

    const rarityChances = {
      COMMON: 50,
      RARE: 30,
      EPIC: 15,
      LEGENDARY: 5,
    };

    for (let i = 0; i < createdChampionItems.length; i++) {
      const item = createdChampionItems[i];
      const itemNumber = i + 1;
      const rarityInCase = championRarities[itemNumber];
      const dropChance = rarityChances[rarityInCase];

      await prisma.caseItem.create({
        data: {
          caseId: championCase.id,
          itemId: item.id,
          rarity: rarityInCase,
          dropChance: dropChance,
        },
      });
      console.log(`Added ${item.name} to champion case with rarity ${rarityInCase} and chance ${dropChance}%`);
    }
  }

  console.log('Updating item prices...');
  const itemPrices = {
    '/media/Items/BirdOfPrey_1.webp': 840,
    '/media/Items/Brightfist_2.webp': 280,
    '/media/Items/CrescentHuntress_3.webp': 721,
    '/media/Items/CrystalColossus_4.webp': 759,
    '/media/Items/InterstellarAstrarium_5.webp': 359,
    '/media/Items/LeonidLuminosity_6.webp': 422,
    '/media/Items/Mechamancer_7.webp': 499,
    '/media/Items/PiscesGemini_8.webp': 310,
    '/media/Items/RotzoTheClown_9.webp': 469,
    '/media/Items/SecondhandSorcery_10.webp': 899,
    '/media/Items/SerketOfTheBlackSands_11.webp': 669,
    '/media/Items/Snailfire_12.webp': 380,
    '/media/Items/SpoilsOfTheShadowveil_13.webp': 939,
    '/media/Items/StarlornAdjudicator_14.webp': 1223,
    '/media/Items/UndyingLove_15.webp': 300,
    '/media/Items/VileVessel_16.webp': 289,
  };

  // Обновляем цены для предметов по их изображениям
  for (const [imagePath, price] of Object.entries(itemPrices)) {
    const updatedItem = await prisma.item.updateMany({
      where: {
        image: imagePath,
      },
      data: {
        price: price,
      },
    });
    if (updatedItem.count > 0) {
      console.log(`Updated price for item with image ${imagePath}: ${price}`);
    }
  }

  // Также обновляем цены для рун (можно установить базовые цены)
  const runePrices = {
    '/media/Rune/bountyRune.webp': 50,
    '/media/Rune/wisdomRune.webp': 50,
    '/media/Rune/regenRune.png': 100,
    '/media/Rune/illusionRune.webp': 200,
    '/media/Rune/ddRune.webp': 500,
  };

  for (const [imagePath, price] of Object.entries(runePrices)) {
    const updatedItem = await prisma.item.updateMany({
      where: {
        image: imagePath,
      },
      data: {
        price: price,
      },
    });
    if (updatedItem.count > 0) {
      console.log(`Updated price for rune with image ${imagePath}: ${price}`);
    }
  }

  console.log('Creating promo codes...');
  const promoData = [
    {
      code: 'BARSU',
      coins: 3000,
      description: 'Приветственный промокод',
      maxUses: null,
      expiresAt: null,
    },
    {
      code: 'HAPPYNEWYEAR2026',
      coins: 2026,
      description: 'Новогодний промокод 2026',
      maxUses: 1000,
      expiresAt: new Date('2026-12-31'), // До конца 2026 года
    },
    {
      code: 'KURSOVAYA',
      coins: 5000,
      description: 'Промокод для курсовой работы',
      maxUses: 500,
      expiresAt: new Date('2025-12-31'),
    },
  ];

  for (const promo of promoData) {
    const createdPromo = await prisma.promoCode.create({
      data: promo,
    });
    console.log(`Created promo code: ${createdPromo.code} (${createdPromo.coins} coins)`);
  }

  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

