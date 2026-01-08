import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();

function calculateDropChance(rarity, totalItems) {
  const baseChances = {
    COMMON: 50,    // 50%
    RARE: 30,      // 30%
    EPIC: 15,      // 15%
    LEGENDARY: 5   // 5%
  };

  const itemsByRarity = totalItems.filter(item => item.rarity === rarity).length;
  return baseChances[rarity] / itemsByRarity;
}

function formatItemName(filename) {
  let name = filename.replace(/\.(webp|png|jpg)$/i, '');
  
  name = name.replace(/_\d+$/, '');
  
  name = name.replace(/Harvests/g, "Harvest's");
  name = name.replace(/Seadogs/g, "Seadog's");
  name = name.replace(/Harrows/g, "Harrow's");
  name = name.replace(/Sodbustin/g, "Sodbustin'");
  
  name = name.replace(/([a-z])([A-Z])/g, '$1 $2');
  
  name = name.replace(/([A-Z][a-z]+)([A-Z][a-z]+)/g, '$1 $2');
  
  name = name.replace(/Of The/g, 'of The');
  name = name.replace(/Of The/g, 'of The');
  name = name.replace(/In The/g, 'in The');
  
  return name.split(' ').map((word, index) => {
    if (word.length > 0) {
      const lowerWords = ['of', 'the', 'in', 'a', 'an'];
      if (index > 0 && lowerWords.includes(word.toLowerCase())) {
        return word.toLowerCase();
      }
      return word[0].toUpperCase() + word.slice(1).toLowerCase();
    }
    return word;
  }).join(' ');
}

async function importCasesAndItems() {
  console.log('🚀 Начало импорта кейсов и предметов...\n');

  try {
    const dataPath = path.join(__dirname, 'cases-items-data.json');
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const data = JSON.parse(rawData);

    let totalCasesCreated = 0;
    let totalCasesSkipped = 0;
    let totalItemsCreated = 0;
    let totalItemsSkipped = 0;
    let totalCaseItemsCreated = 0;
    let totalCaseItemsSkipped = 0;

    for (const caseData of data.cases) {
      console.log(`\n📦 Обработка кейса: ${caseData.name}`);

      let caseRecord = await prisma.case.findFirst({
        where: {
          name: caseData.name,
        },
      });

      if (!caseRecord) {
        caseRecord = await prisma.case.create({
          data: {
            name: caseData.name,
            description: caseData.description || null,
            price: caseData.price,
            image: caseData.image || null,
            rarity: caseData.rarity,
          },
        });
        console.log(`  ✓ Создан кейс: ${caseData.name}`);
        totalCasesCreated++;
      } else {
        console.log(`  ⏭ Кейс уже существует: ${caseData.name}`);
        totalCasesSkipped++;
      }

      const itemsByRarity = {
        COMMON: [],
        RARE: [],
        EPIC: [],
        LEGENDARY: [],
      };

      for (const itemData of caseData.items) {
        itemsByRarity[itemData.rarity].push(itemData);
      }

      const itemsWithChances = caseData.items.map(item => ({
        ...item,
        dropChance: calculateDropChance(item.rarity, caseData.items),
      }));

      for (const itemData of itemsWithChances) {
        let itemRecord = await prisma.item.findFirst({
          where: {
            image: itemData.image,
          },
        });

        if (!itemRecord) {
            const itemName = itemData.name || formatItemName(itemData.image.split('/').pop());
          itemRecord = await prisma.item.create({
            data: {
              name: itemName,
              description: itemData.description || null,
              image: itemData.image,
              rarity: itemData.rarity,
              price: itemData.price,
            },
          });
          console.log(`    ✓ Создан предмет: ${itemName} (${itemData.rarity}) - ${itemData.price} MDY`);
          totalItemsCreated++;
        } else {
          if (itemRecord.price !== itemData.price) {
            await prisma.item.update({
              where: { id: itemRecord.id },
              data: { price: itemData.price },
            });
            console.log(`    🔄 Обновлена цена предмета: ${itemRecord.name} - ${itemData.price} MDY`);
          } else {
            console.log(`    ⏭ Предмет уже существует: ${itemRecord.name}`);
          }
          totalItemsSkipped++;
        }

        const caseItemExists = await prisma.caseItem.findFirst({
          where: {
            caseId: caseRecord.id,
            itemId: itemRecord.id,
          },
        });

        if (!caseItemExists) {
          await prisma.caseItem.create({
            data: {
              caseId: caseRecord.id,
              itemId: itemRecord.id,
              rarity: itemData.rarity,
              dropChance: itemData.dropChance,
            },
          });
          console.log(`      ✓ Создана связь кейс-предмет (шанс: ${itemData.dropChance.toFixed(2)}%)`);
          totalCaseItemsCreated++;
        } else {
          if (parseFloat(caseItemExists.dropChance.toString()) !== itemData.dropChance) {
            await prisma.caseItem.update({
              where: { id: caseItemExists.id },
              data: { dropChance: itemData.dropChance },
            });
            console.log(`      🔄 Обновлен шанс выпадения: ${itemData.dropChance.toFixed(2)}%`);
          } else {
            console.log(`      ⏭ Связь уже существует`);
          }
          totalCaseItemsSkipped++;
        }
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 ИТОГИ ИМПОРТА:');
    console.log('='.repeat(60));
    console.log(`Кейсы: создано ${totalCasesCreated}, пропущено ${totalCasesSkipped}`);
    console.log(`Предметы: создано ${totalItemsCreated}, пропущено ${totalItemsSkipped}`);
    console.log(`Связи кейс-предмет: создано ${totalCaseItemsCreated}, пропущено ${totalCaseItemsSkipped}`);
    console.log('='.repeat(60));
    console.log('✅ Импорт завершен успешно!');

  } catch (error) {
    console.error('❌ Ошибка при импорте:', error);
    throw error;
  }
}

importCasesAndItems()
  .catch((e) => {
    console.error('❌ Критическая ошибка:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

