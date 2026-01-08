import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updatePrices() {
  console.log('Starting price update...');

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
      console.log(`✓ Updated price for item with image ${imagePath}: ${price} MDY`);
    } else {
      console.log(`⚠ Item with image ${imagePath} not found`);
    }
  }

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
      console.log(`✓ Updated price for rune with image ${imagePath}: ${price} MDY`);
    } else {
      console.log(`⚠ Rune with image ${imagePath} not found`);
    }
  }

  console.log('Price update completed!');
}

updatePrices()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



