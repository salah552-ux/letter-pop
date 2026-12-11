/* Letter Pop service worker: every file of this version is kept on the device, so the game opens and plays
   offline. A new version installs in the background and is used from the next time the game is opened. */
const VERSION = "248414e6bbc1";
const CACHE = 'letterpop-' + VERSION;
const FONTS = 'letterpop-fonts';
const FILES = [
 "./",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/maskable-512.png",
 "img/act_ball.png",
 "img/act_clock.png",
 "img/act_cupcake.png",
 "img/act_drum.png",
 "img/act_jelly.png",
 "img/act_lolly.png",
 "img/act_plane.png",
 "img/act_wind.png",
 "img/act_yawn.png",
 "img/hat_bow.png",
 "img/hat_cap.png",
 "img/hat_crown.png",
 "img/hat_flower.png",
 "img/hat_grad.png",
 "img/hat_sunglasses.png",
 "img/hat_sunhat.png",
 "img/hat_tophat.png",
 "img/ui_book.png",
 "img/ui_bubbles.png",
 "img/ui_chick.png",
 "img/ui_egg.png",
 "img/ui_garden.png",
 "img/ui_hand.png",
 "img/ui_hunt.png",
 "img/ui_moves.png",
 "img/ui_party.png",
 "img/ui_pencil.png",
 "img/ui_seedling.png",
 "img/ui_star.png",
 "img/ui_sticker.png",
 "img/ui_trophy.png",
 "img/ui_wand.png",
 "img/ui_zzz.png",
 "img/w_ant.png",
 "img/w_apple.png",
 "img/w_bat.png",
 "img/w_bear.png",
 "img/w_bed.png",
 "img/w_bee.png",
 "img/w_box.png",
 "img/w_bug.png",
 "img/w_bus.png",
 "img/w_cake.png",
 "img/w_cat.png",
 "img/w_cow.png",
 "img/w_cup.png",
 "img/w_dog.png",
 "img/w_dolphin.png",
 "img/w_duck.png",
 "img/w_egg.png",
 "img/w_elephant.png",
 "img/w_envelope.png",
 "img/w_feather.png",
 "img/w_fish.png",
 "img/w_fox.png",
 "img/w_frog.png",
 "img/w_gift.png",
 "img/w_goat.png",
 "img/w_gorilla.png",
 "img/w_guitar.png",
 "img/w_hat.png",
 "img/w_hedgehog.png",
 "img/w_horse.png",
 "img/w_house.png",
 "img/w_iguana.png",
 "img/w_insect.png",
 "img/w_jar.png",
 "img/w_jeans.png",
 "img/w_jellyfish.png",
 "img/w_juice.png",
 "img/w_kangaroo.png",
 "img/w_key.png",
 "img/w_kite.png",
 "img/w_koala.png",
 "img/w_ladybird.png",
 "img/w_leaf.png",
 "img/w_leg.png",
 "img/w_lemon.png",
 "img/w_lion.png",
 "img/w_monkey.png",
 "img/w_moon.png",
 "img/w_mouse.png",
 "img/w_mushroom.png",
 "img/w_nest.png",
 "img/w_nose.png",
 "img/w_nut.png",
 "img/w_octopus.png",
 "img/w_otter.png",
 "img/w_ox.png",
 "img/w_panda.png",
 "img/w_pen.png",
 "img/w_penguin.png",
 "img/w_pig.png",
 "img/w_pizza.png",
 "img/w_quack.png",
 "img/w_queen.png",
 "img/w_rabbit.png",
 "img/w_rainbow.png",
 "img/w_rat.png",
 "img/w_robot.png",
 "img/w_rocket.png",
 "img/w_snail.png",
 "img/w_snake.png",
 "img/w_star.png",
 "img/w_sun.png",
 "img/w_tent.png",
 "img/w_tiger.png",
 "img/w_train.png",
 "img/w_turtle.png",
 "img/w_umbrella.png",
 "img/w_up.png",
 "img/w_van.png",
 "img/w_violin.png",
 "img/w_volcano.png",
 "img/w_watermelon.png",
 "img/w_web.png",
 "img/w_whale.png",
 "img/w_worm.png",
 "img/w_yarn.png",
 "img/w_yo-yo.png",
 "img/w_zebra.png",
 "img/w_zero.png",
 "js/actions.js",
 "js/data.js",
 "js/engine.js",
 "js/games.js",
 "js/main.js",
 "js/pip.js",
 "js/profiles.js",
 "js/progress.js",
 "js/trace.js",
 "js/ui.js",
 "js/words.js",
 "js/world.js",
 "manifest.webmanifest",
 "names.json",
 "pwa.js",
 "style.css",
 "voice.json"
];
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Fredoka:wght@500;600;700&display=block";

self.addEventListener('install', event => {
  // no-cache: the server is asked whether each file changed, so an unchanged file is not downloaded twice.
  // The fonts are kept as well, but the game still installs when the font service cannot be reached
  event.waitUntil(Promise.all([
    caches.open(CACHE).then(cache => cache.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))),
    keepFonts().catch(() => {}),
  ]).then(() => self.skipWaiting()));
});

// The first visit draws its fonts before this worker runs, so they never pass through it: they are kept here
// instead, the stylesheet and its basic Latin font files. Other alphabets are kept when the game first uses them
function keepFonts() {
  return caches.open(FONTS).then(cache => fetch(FONT_CSS).then(res => {
    if (!res.ok) return;
    return res.clone().text().then(css => {
      const latin = [], all = [];
      for (const m of css.matchAll(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{[^}]*?url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
        all.push(m[2]);
        if (m[1] === 'latin') latin.push(m[2]);
      }
      const urls = [...new Set(latin.length ? latin : all)];
      return Promise.all([cache.put(FONT_CSS, res), ...urls.map(u => fetch(u).then(r => r.ok ? cache.put(u, r) : null))]);
    });
  }));
}

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('letterpop-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // the game's own files come from the device; the network only for anything not kept
    event.respondWith(caches.match(req, { ignoreSearch: true, cacheName: CACHE }).then(hit => hit ||
      fetch(req).catch(() => req.mode === 'navigate' ? caches.match('./', { cacheName: CACHE }) : Response.error())));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    // the letter fonts come from the device and are refreshed in the background. Vary is ignored: every copy
    // was made by this same browser, and the page's own requests carry other headers than the worker's
    event.respondWith(caches.open(FONTS).then(cache => cache.match(req, { ignoreVary: true }).then(hit => {
      const fresh = fetch(req).then(res => { if (res.ok || res.type === 'opaque') cache.put(req, res.clone()); return res; });
      if (!hit) return fresh;
      fresh.catch(() => {});
      return hit;
    })));
  }
});
