// Partition before paging. A garment always belongs to one side, even on resize.
function halves(items) {
  const middle = Math.ceil(items.length / 2);
  return [items.slice(0, middle), items.slice(middle)];
}

export function rackPages(garments, capacity, offsets) {
  const clothes = halves(garments.filter(g => g.slot !== "footwear"));
  const shoes = halves(garments.filter(g => g.slot === "footwear"));
  return ["west", "east"].map((side, i) => {
    const shelfSize = clothes[i].length ? 1 : Math.min(2, capacity);
    const last = Math.max(0, clothes[i].length - capacity, shoes[i].length - shelfSize);
    const start = Math.min(last, Math.max(0, offsets[side]));
    const rail = clothes[i].slice(start, start + capacity);
    const shelf = shoes[i].slice(start, start + shelfSize);
    // Keep a non-empty shelf when the rail has more positions than the shoes.
    const visibleShoes = shelf.length === shelfSize ? shelf : shoes[i].slice(-shelfSize);
    return {
      side, start, last, items: [...rail, ...visibleShoes],
      nearby: [clothes[i][start - 1], clothes[i][start + capacity],
        shoes[i][start - 1], shoes[i][start + shelfSize]].filter(Boolean),
      positionOf(item) {
        const index = Math.max(clothes[i].indexOf(item), shoes[i].indexOf(item));
        return Math.min(index, last);
      },
    };
  });
}
