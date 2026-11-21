// for every image that has been requested, so switching animations reuses an already loaded image
const imageCache = new Map<string, HTMLImageElement>();

export function getImage(src: string): HTMLImageElement {
  let image = imageCache.get(src);

  if (!image) {
    image = new Image();
    image.src = src;
    imageCache.set(src, image);
  }

  return image;
}

// load images so they are ready before an animation needs them
export function preloadImages(sources: string[]) {
  for (const src of sources) getImage(src);
}