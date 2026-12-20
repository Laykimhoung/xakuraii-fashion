// Keep only a small working set decoded. The HTTP cache handles older selections.
const recent = new Map();

export function warmPhoto(src, priority = "low") {
  let entry = recent.get(src);
  if (!entry) {
    const image = new Image();
    image.fetchPriority = priority;
    image.src = src;
    const ready = image.decode().then(() => image).catch(() => {
      recent.delete(src);
      return image.naturalWidth ? image : null;
    });
    entry = { image, ready };
  }
  recent.delete(src);
  recent.set(src, entry);
  if (recent.size > 28) recent.delete(recent.keys().next().value);
  return entry.ready;
}
