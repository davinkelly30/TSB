(() => {
  'use strict';

  const search = document.getElementById('search');
  const category = document.getElementById('categoryFilter');
  const catalogGrid = document.getElementById('catalogGrid');
  const notice = document.getElementById('catalogNotice');
  if (!search || !category || !catalogGrid || !notice) return;

  search.hidden = false;
  category.hidden = false;
  const categoryLabel = document.querySelector('label[for="categoryFilter"]');
  if (categoryLabel) categoryLabel.hidden = false;
  search.placeholder = 'Try a part number or product name';
  search.value = new URLSearchParams(location.search).get('search') || '';

  const element = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const safeImageUrl = value => {
    try {
      const url = new URL(value, location.origin);
      return url.protocol === 'https:' || url.origin === location.origin ? url.href : null;
    } catch {
      return null;
    }
  };

  let rows = [];

  function renderCatalog() {
    catalogGrid.replaceChildren();
    const term = search.value.trim().toLowerCase();
    const selectedCategory = category.value;
    const matches = rows.filter(item => {
      const categoryMatches = !selectedCategory || (item.category || 'General') === selectedCategory;
      const fields = [item.name, item.partNumber, item.category, item.description, item.manufacturer, item.compatibleModels];
      return categoryMatches && fields.some(value => String(value || '').toLowerCase().includes(term));
    });

    for (const item of matches) {
      const card = element('article');
      card.className = 'card';
      const imageUrl = safeImageUrl(item.image || item.imageUrl);
      const media = element('div');
      media.className = 'catalog-card-media';
      if (imageUrl) {
        const image = element('img');
        image.src = imageUrl;
        image.alt = item.name || 'Catalog item';
        image.loading = 'lazy';
        image.addEventListener('error', () => {
          const placeholder = makePlaceholder(item.category);
          media.replaceChildren(placeholder);
        });
        media.append(image);
      } else {
        media.append(makePlaceholder(item.category));
      }
      card.append(media);
      const body = element('div');
      body.className = 'catalog-card-body';
      body.append(element('span', item.category || 'General'));
      body.lastElementChild.className = 'catalog-card-category';
      body.append(element('h3', item.name || 'Product'));
      if (item.partNumber) {
        const partNumber = element('p', `Part number: ${item.partNumber}`);
        partNumber.className = 'catalog-card-part';
        body.append(partNumber);
      }
      const fitment = element('div');
      fitment.className = 'catalog-card-fitment';
      fitment.dataset.known = String(Boolean(item.compatibleModels));
      fitment.append(element('strong', 'Fitment'), element('span', item.compatibleModels || 'Confirm by generator model and serial number'));
      body.append(fitment);
      const description = String(item.description || '');
      if (description && !/^Listed in the public Millennium Power Systems Rehlko parts shop/i.test(description)) {
        const detail = element('p', description);
        detail.className = 'catalog-card-description';
        body.append(detail);
      }
      card.append(body);

      const add = element('button', 'Add to quote cart');
      add.type = 'button';
      add.className = 'quote-link';
      add.textContent = 'Add to quote cart';
      add.addEventListener('click', () => {
        try {
          window.TSBCart.addMany([{
            id: `catalog:${item.id || item._id || item.name}`,
            name: item.name || 'Catalog item',
            partNumber: item.partNumber || '',
            quantity: 1,
            note: 'Confirm compatibility, current availability, and quote pricing with Total Services.',
          }]);
          notice.textContent = `${item.name} added to your quote cart.`;
        } catch (error) {
          notice.textContent = error.message || 'Could not add this item to your quote cart.';
        }
      });
      card.append(add);
      catalogGrid.append(card);
    }

    if (!matches.length) {
      const empty = element('p', 'No matching products. Try a shorter part number or choose another category.');
      empty.className = 'catalog-empty';
      catalogGrid.append(empty);
    }
    notice.textContent = term || selectedCategory
      ? `${matches.length} matching items from ${rows.length} catalog listings.`
      : `${rows.length} catalog listings. Confirm fit and current quote details with Total Services.`;
  }

  function makePlaceholder(category) {
    const placeholder = element('div');
    placeholder.className = 'catalog-card-placeholder';
    const initials = String(category || 'Parts').split(/\s+/).slice(0, 2).map(word => word[0] || '').join('').toUpperCase();
    placeholder.append(element('strong', initials || 'TSB'), element('span', 'Product listing'));
    return placeholder;
  }

  search.addEventListener('input', renderCatalog);
  category.addEventListener('change', renderCatalog);

  Promise.allSettled(['/products', '/rehlko-catalog.json'].map(async url => {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Catalog unavailable');
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Invalid catalog');
    return data;
  })).then(results => {
    const databaseProducts = results[0].status === 'fulfilled' ? results[0].value : [];
    const staticProducts = results[1].status === 'fulfilled' ? results[1].value : [];
    const importedIds = new Set(databaseProducts.map(item => item.sourceCatalogId).filter(Boolean));
    rows = [...databaseProducts, ...staticProducts.filter(item => !importedIds.has(item.id))];
    const categories = [...new Set(rows.map(item => item.category || 'General'))].sort((a, b) => a.localeCompare(b));
    category.replaceChildren(element('option', 'All categories'));
    category.options[0].value = '';
    for (const name of categories) {
      const option = element('option', name);
      option.value = name;
      category.append(option);
    }
    if (results.some(result => result.status === 'rejected')) {
      notice.textContent = 'Some catalog listings could not load. Please retry later.';
    }
    renderCatalog();
  });
})();
