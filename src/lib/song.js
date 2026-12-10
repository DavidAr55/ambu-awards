import { API_URL } from "@/lib/api";

// Category songs: the admin cuts a clip from any audio file in the browser, which uploads it as a short MP3.
export const MAX_CLIP = 60;
export const MIN_CLIP = 3;
const MAX_FILE = 40 * 1024 * 1024;
const FADE_IN = 1;
const FADE_OUT = 2;
const KBPS = 160;

export const songUrl = (category) => `${API_URL}/categories/${category.id}/song?v=${category.song.version}`;

export const formatTime = (seconds) => {
  const whole = Math.max(0, seconds);
  return `${Math.floor(whole / 60)}:${(whole % 60).toFixed(1).padStart(4, "0")}`;
};

let context;
export const audioContext = () => (context ??= new (window.AudioContext || window.webkitAudioContext)());

// Decodes an mp3, m4a, wav… into samples the editor can draw and cut.
export async function decodeAudioFile(file) {
  if (file.size > MAX_FILE) throw new Error("El archivo pesa más de 40 MB");
  try {
    return await audioContext().decodeAudioData(await file.arrayBuffer());
  } catch {
    throw new Error("No se pudo leer ese audio. Prueba con un MP3.");
  }
}

// The loudest sample in each of `columns` slices of the first channel, for the waveform.
export function peaks(buffer, columns) {
  const data = buffer.getChannelData(0);
  const size = Math.max(1, Math.floor(data.length / columns));
  return Array.from({ length: columns }, (_, column) => {
    let max = 0;
    for (let i = column * size, end = Math.min(data.length, i + size); i < end; i += 4) max = Math.max(max, Math.abs(data[i]));
    return max;
  });
}

const toInt16 = (samples, from, to, gainAt) => {
  const out = new Int16Array(to - from);
  for (let i = from; i < to; i++) {
    const value = Math.max(-1, Math.min(1, samples[i] * gainAt(i)));
    out[i - from] = value < 0 ? value * 0x8000 : value * 0x7fff;
  }
  return out;
};

const yieldToBrowser = () => new Promise((resolve) => setTimeout(resolve));

// Cuts [start, end) seconds out of the buffer, softens its edges and encodes it as an MP3 data URL.
export async function encodeClip(buffer, start, end, { fade = true } = {}) {
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const rate = buffer.sampleRate;
  const channels = Math.min(2, buffer.numberOfChannels);
  const first = Math.floor(start * rate);
  const last = Math.min(buffer.length, Math.floor(end * rate));
  const fadeIn = FADE_IN * rate;
  const fadeOut = FADE_OUT * rate;
  const gainAt = (i) => (fade ? Math.min(1, (i - first) / fadeIn, (last - i) / fadeOut) : 1);

  const encoder = new Mp3Encoder(channels, rate, KBPS);
  const data = Array.from({ length: channels }, (_, channel) => buffer.getChannelData(channel));
  const parts = [];
  const block = 1152 * 64;

  for (let from = first; from < last; from += block) {
    const to = Math.min(last, from + block);
    const [left, right] = data.map((samples) => toInt16(samples, from, to, gainAt));
    const chunk = channels === 2 ? encoder.encodeBuffer(left, right) : encoder.encodeBuffer(left);
    if (chunk.length) parts.push(chunk);
    await yieldToBrowser();
  }
  parts.push(encoder.flush());

  const blob = new Blob(parts, { type: "audio/mpeg" });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo preparar el clip"));
    reader.onload = () => resolve(reader.result.replace(/^data:[^;]*;/, "data:audio/mpeg;"));
    reader.readAsDataURL(blob);
  });
}

// ---------------------------------------------------------------- Playback
// One song at a time across the site, faded in and out so switching categories never cuts it dead.

let current = null;

const fade = (audio, to, ms) =>
  new Promise((resolve) => {
    clearInterval(audio.fader);
    const from = audio.volume;
    const steps = Math.max(1, Math.round(ms / 40));
    let step = 0;
    audio.fader = setInterval(() => {
      step += 1;
      audio.volume = Math.max(0, Math.min(1, from + ((to - from) * step) / steps));
      if (step >= steps) {
        clearInterval(audio.fader);
        resolve();
      }
    }, 40);
  });

// Resolves to false when the browser blocks it (no click on the page yet).
export async function playSong(url, { volume = 0.6, loop = false } = {}) {
  stopSong();
  const audio = new Audio(url);
  audio.loop = loop;
  audio.volume = 0;
  current = audio;
  try {
    await audio.play();
  } catch {
    if (current === audio) current = null;
    return false;
  }
  if (current === audio) fade(audio, volume, 900);
  return true;
}

export function stopSong(ms = 700) {
  const audio = current;
  current = null;
  if (!audio) return;
  fade(audio, 0, ms).then(() => {
    audio.pause();
    audio.src = "";
  });
}
