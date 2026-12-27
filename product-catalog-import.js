'use strict';

const catalog = require('./public/rehlko-catalog.json');

async function importRehlkoCatalog(Product) {
  const rows = catalog.filter(item => item.kind === 'Storefront listing');
  if (!rows.length || rows.some(item =>
    typeof item.id !== 'string' ||
    typeof item.name !== 'string' ||
    typeof item.partNumber !== 'string' ||
    typeof item.source !== 'string' ||
    !item.source.startsWith('https://www.millenniumpowersystems.com/product-page/'))
  ) {
    throw new Error('The Rehlko catalog contains an invalid storefront listing.');
  }

  const operations = rows.map(item => {
    const update = {
      $setOnInsert: {
          name: item.name,
          category: item.category,
          description: item.description,
          manufacturer: item.manufacturer,
          partNumber: item.partNumber,
          compatibleModels: '',
          sourceCatalogId: item.id,
          sourceName: 'Millennium Power Systems',
          sourceUrl: item.source,
          sourceTitle: item.sourceTitle,
          sourceCapturedAt: item.sourceCapturedAt,
          sourcePage: item.sourcePage,
      },
    };
    if (item.image) update.$set = { image: item.image };
    return {
      updateOne: {
        filter: { sourceCatalogId: item.id },
        update,
        upsert: true,
      },
    };
  });

  const result = await Product.bulkWrite(operations, { ordered: true });
  return {
    total: rows.length,
    inserted: result.upsertedCount,
    alreadyPresent: result.matchedCount,
    imagesUpdated: result.modifiedCount,
  };
}

module.exports = { importRehlkoCatalog };
