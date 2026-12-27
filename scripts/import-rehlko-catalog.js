'use strict';

const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const getProductModel = require('../product-model');
const { importRehlkoCatalog } = require('../product-catalog-import');

async function main() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not configured.');
  const target = new URL(uri);
  if (target.protocol !== 'mongodb:' || !['localhost', '127.0.0.1', '[::1]'].includes(target.hostname)) {
    throw new Error('Refusing to import outside local MongoDB.');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  const Product = getProductModel(mongoose);
  await Product.init();
  const result = await importRehlkoCatalog(Product);
  console.log(JSON.stringify(result));
}

main()
  .catch(() => {
    console.error('Rehlko catalog import failed. Check local MongoDB availability and configuration.');
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
