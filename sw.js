// Offline cache. Serves the cached copy immediately and refreshes it in the
// background, so a new version shows up on the next launch.
const CACHE = "little-sudoku-v12";
const FILES = ["./", "./index.html", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png", "./icons/favicon.png"];
// Sticker art for the collectibles album, so stickers show up offline too.
const STICKERS = "castle princess unicorn dragon crown wand knight slipper carriage panda bunny puppy kitten elephant fox koala giraffe squirrel trex triceratops bronto stego ptero hatchling ankylo volcano amber rocket astronaut saturn moon alien ufo shootingstar robot telescope whale octopus turtle dolphin clownfish submarine starfish mermaid treasure cupcake icecream donut lollipop cake milkshake cookie waffles cottoncandy train firetruck balloon sailboat bus plane tractor racecar bicycle butterfly bee ladybug mushroom sunflower snail treehouse wateringcan rainbow".split(" ");
FILES.push(...STICKERS.map(id => `./collectibles/${id}.webp`));

self.addEventListener("install", e => {
  // cache: "reload" skips the browser's HTTP cache, so a new version never
  // gets precached with stale files (GitHub Pages sends max-age=600).
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(res => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }).catch(() => cached);
    return cached || fresh;
  }));
});
