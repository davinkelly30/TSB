(() => {
  const section = document.getElementById("homeFeaturedProducts");
  const grid = document.getElementById("homeFeaturedGrid");
  if (!section || !grid) return;

  const addText = (parent, tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value || "";
    parent.appendChild(element);
    return element;
  };

  fetch("/products/homepage-featured")
    .then(response => {
      if (!response.ok) throw new Error("Could not load featured products");
      return response.json();
    })
    .then(products => {
      if (!Array.isArray(products) || products.length === 0) return;
      products.forEach(product => {
        const card = document.createElement("article");
        card.className = "home-featured-card";

        if (typeof product.image === "string" && product.image.trim()) {
          try {
            const imageUrl = new URL(product.image, window.location.origin);
            if (["https:", "http:"].includes(imageUrl.protocol)) {
              const image = document.createElement("img");
              image.src = imageUrl.href;
              image.alt = product.name || "Featured part";
              image.loading = "lazy";
              image.onerror = () => image.remove();
              card.appendChild(image);
            }
          } catch { /* Skip invalid image URLs. */ }
        }

        const body = document.createElement("div");
        body.className = "home-featured-card-body";
        addText(body, "p", "home-featured-category", product.category || "PARTS & PRODUCTS");
        addText(body, "h3", "", product.name || "Part");
        if (product.partNumber) addText(body, "p", "home-featured-part-number", `Part # ${product.partNumber}`);
        addText(body, "p", "home-featured-models", product.compatibleModels ? `Fits ${product.compatibleModels}` : "Contact us to confirm fitment");
        const link = document.createElement("a");
        link.href = `/catalog.html?search=${encodeURIComponent(product.partNumber || product.name || "")}`;
        link.textContent = "View in catalog →";
        body.appendChild(link);
        card.appendChild(body);
        grid.appendChild(card);
      });
      section.hidden = grid.childElementCount === 0;
    })
    .catch(error => console.error(error));
})();
