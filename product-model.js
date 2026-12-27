'use strict';

module.exports = function getProductModel(mongoose) {
  const schema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    description: String,
    image: String,
    manufacturer: String,
    partNumber: String,
    compatibleModels: String,
    featuredOnHomepage: { type: Boolean, default: false },
    sourceCatalogId: String,
    sourceName: String,
    sourceUrl: String,
    sourceTitle: String,
    sourceCapturedAt: Date,
    sourcePage: Number,
  });

  schema.index(
    { sourceCatalogId: 1 },
    { unique: true, partialFilterExpression: { sourceCatalogId: { $type: 'string' } } },
  );

  return mongoose.models.Product || mongoose.model('Product', schema);
};
