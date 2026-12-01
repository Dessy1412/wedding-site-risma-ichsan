// src/utils/preload.js
// Memastikan font & gambar siap SEBELUM ditampilkan,
// sehingga tidak ada "font berubah-ubah" dan layout tidak loncat.

const SAMPLE_TEXT = "Risma Ikhsan Ichsan & THE WEDDING OF 0123456789 abcxyz";

const FONT_LIST = [
  '400 1em "Pinyon Script"',
  '400 1em "EB Garamond"',
  '600 1em "EB Garamond"',
  '700 1em "EB Garamond"',
  'italic 400 1em "EB Garamond"',
  '400 1em "Cormorant Garamond"',
  '500 1em "Cormorant Garamond"',
  '600 1em "Cormorant Garamond"',
  'italic 400 1em "Cormorant Garamond"',
];

export const DETAIL_IMAGES = [
  "/images/bghero.webp",
  "/images/bgquran.webp",
  "/images/bgbride.webp",
  "/images/countdown.webp",
  "/images/weddinggift.webp",
  "/images/rsvp.webp",
  "/images/closingbg1.webp",
  "/images/mandirilogo.png",
  "/images/brilogo.png",
];

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((resolve) => setTimeout(resolve, ms))]);

let fontsPromise = null;

export function loadFonts(timeout = 3000) {
  if (!fontsPromise) {
    if (typeof document === "undefined" || !document.fonts?.load) {
      fontsPromise = Promise.resolve();
    } else {
      fontsPromise = withTimeout(
        Promise.all(
          FONT_LIST.map((f) =>
            document.fonts.load(f, SAMPLE_TEXT).catch(() => null),
          ),
        ),
        timeout,
      );
    }
  }
  return fontsPromise;
}

const imageCache = new Map();

export function preloadImage(src) {
  if (imageCache.has(src)) return imageCache.get(src).promise;

  const img = new Image();
  img.decoding = "async";
  img.src = src;

  const promise = new Promise((resolve) => {
    const done = () => resolve(src);
    if (img.decode) {
      img.decode().then(done).catch(done);
    } else {
      img.onload = done;
      img.onerror = done;
    }
  });

  // simpan referensi img agar tidak di-garbage-collect
  imageCache.set(src, { img, promise });
  return promise;
}

export function preloadImages(list, timeout = 8000) {
  return withTimeout(Promise.all(list.map(preloadImage)), timeout);
}
