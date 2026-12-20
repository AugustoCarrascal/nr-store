export type PromoCartItem = {
  id?: string;
  name?: string;
  category?: string;
  price: number;
  quantity: number;
};

export function isJerseyItem(item: PromoCartItem) {
  const cat = (item.category ?? "").toLowerCase();
  if (cat.includes("club") || cat.includes("selecc")) return true;
  const name = (item.name ?? "").toLowerCase();
  return name.includes("camiseta") || name.includes("remera") || name.includes("casaca");
}

export function calculateTwoShirtsDiscount(items: PromoCartItem[]) {
  const eligibleUnits: number[] = [];
  let subtotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.price) || 0);
    subtotal += price * qty;
    if (isJerseyItem(item)) {
      for (let i = 0; i < qty; i++) eligibleUnits.push(price);
    }
  }

  const pairCount = Math.floor(eligibleUnits.length / 2);
  let discount = 0;

  if (pairCount > 0) {
    const pairUnitsTotal = eligibleUnits
      .slice(0, pairCount * 2)
      .reduce((acc, p) => acc + p, 0);
    discount = Math.round(pairUnitsTotal * 0.2);
  }

  return {
    subtotal,
    discount,
    total: Math.max(0, subtotal - discount),
    pairCount,
    eligibleShirts: eligibleUnits.length,
  };
}
