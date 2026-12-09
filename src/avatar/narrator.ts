// The avatar's voice. Uses the visitor's built-in speech synthesis (free, no audio files),
// and always shows captions, so the avatar still "talks" when sound is off.

export type LineId = "greeting" | "about" | "whatIDo";

export const LINES: Record<LineId, string[]> = {
  greeting: [
    "Hi there, and welcome. I'm Bharat.",
    "Thank you for stopping by.",
    "Scroll down whenever you're ready, and I'll walk you through my work.",
  ],
  about: [
    "A little about me. I'm a software engineer with over two years at Ethara AI, working hands-on with large language models and AI agents.",
    "I design agent workflows and task environments, and I build evaluation pipelines that measure how well models reason and use tools.",
  ],
  whatIDo: [
    "Here's what I do.",
    "On the build side, I create LLM applications and AI agents, with tool calling, retrieval, and FastAPI backends.",
    "On the evaluation side, I build pipelines, gold sets, and CI checks that keep those systems accurate and reliable.",
  ],
};

export type Caption = { id: LineId; sentences: string[]; active: number } | null;

// Read every frame by the 3D bot to animate its mouth.
export const voiceState = { speaking: false, lastWordAt: 0 };

const STORAGE_KEY = "bp-voice-enabled";
const synth: SpeechSynthesis | undefined =
  typeof window !== "undefined" ? window.speechSynthesis : undefined;

let enabled = false;
try {
  enabled = localStorage.getItem(STORAGE_KEY) === "1";
} catch {
  // Storage can be blocked; default to off.
}

let caption: Caption = null;
const spoken = new Set<LineId>();
const listeners = new Set<() => void>();
let run = 0; // Bumped on every new line so stale callbacks are ignored.
let hideTimer: number | undefined;

const emit = () => listeners.forEach((listener) => listener());

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export const getCaption = () => caption;
export const isVoiceEnabled = () => enabled;
export const isSpeechSupported = () => Boolean(synth);

// Which kind of voice the avatar uses. Change to "male" for a male-sounding voice.
const VOICE_STYLE: "female" | "male" = "male";

// Prefer soft, natural-sounding voices; which ones exist depends on the visitor's browser/OS.
const PREFERRED_VOICES = {
  female: [
    /Microsoft (Neerja|Aria|Jenny|Ava|Emma|Sonia|Libby).*Online/i,
    /(Ava|Zoe|Samantha|Serena|Allison|Susan|Karen|Moira|Tessa|Isha|Veena).*(Premium|Enhanced)/i,
    /Google UK English Female/i,
    /Samantha/i,
  ],
  male: [
    /Microsoft (Prabhat|Andrew|Brian|Guy|Christopher|Ryan|Thomas).*Online/i,
    /(Rishi|Evan|Nathan|Tom|Aaron|Daniel|Oliver).*(Premium|Enhanced)/i,
    /Google UK English Male/i,
    /Rishi|Daniel/i,
  ],
};
const PREFERRED = [...PREFERRED_VOICES[VOICE_STYLE], /Natural/i, /Google US English/i];
let voice: SpeechSynthesisVoice | null = null;
const pickVoice = () => {
  const voices = synth?.getVoices().filter((v) => v.lang.startsWith("en")) ?? [];
  for (const pattern of PREFERRED) {
    const match = voices.find((v) => pattern.test(v.name));
    if (match) return (voice = match);
  }
  voice = voices.find((v) => v.localService) ?? voices[0] ?? null;
  return voice;
};
synth?.addEventListener?.("voiceschanged", pickVoice);
pickVoice();

export const setVoiceEnabled = (value: boolean) => {
  enabled = value;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    // Ignore; the setting just won't persist.
  }
  if (!value) {
    synth?.cancel();
    voiceState.speaking = false;
  } else {
    // Must run inside a click handler: Safari/iOS only unlock speech from a user gesture.
    primeSpeech();
  }
  emit();
};

const primeSpeech = () => {
  if (!synth) return;
  const unlock = new SpeechSynthesisUtterance(" ");
  unlock.volume = 0;
  synth.speak(unlock);
};

const finish = (current: number) => {
  if (current !== run) return;
  voiceState.speaking = false;
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    if (current !== run) return;
    caption = null;
    emit();
  }, 2200);
};

const showSentence = (current: number, index: number) => {
  if (current !== run || !caption) return;
  caption = { ...caption, active: index };
  emit();
};

// Captions only: advance at a natural reading pace.
const playSilently = (current: number, sentences: string[], index = 0) => {
  if (current !== run) return;
  if (index >= sentences.length) return finish(current);
  showSentence(current, index);
  const words = sentences[index].split(/\s+/).length;
  hideTimer = window.setTimeout(
    () => playSilently(current, sentences, index + 1),
    Math.max(1600, words * 380)
  );
};

// One utterance per sentence: Chrome cuts off long utterances, and it lets captions follow along.
const playVoice = (current: number, sentences: string[], index = 0) => {
  if (current !== run || !synth) return;
  if (index >= sentences.length) return finish(current);
  showSentence(current, index);
  const utterance = new SpeechSynthesisUtterance(sentences[index]);
  if (voice || pickVoice()) utterance.voice = voice;
  utterance.lang = voice?.lang ?? "en-US";
  utterance.rate = 0.93;
  utterance.pitch = 1.02;
  utterance.volume = 0.9;
  utterance.onstart = () => {
    if (current === run) voiceState.speaking = true;
  };
  utterance.onboundary = () => {
    voiceState.lastWordAt = performance.now() / 1000;
  };
  utterance.onend = () => {
    voiceState.speaking = false;
    // A short breath between sentences sounds more natural.
    hideTimer = window.setTimeout(() => playVoice(current, sentences, index + 1), 250);
  };
  utterance.onerror = () => {
    voiceState.speaking = false;
    playSilently(current, sentences, index + 1);
  };
  synth.speak(utterance);
};

export const speak = (id: LineId) => {
  if (spoken.has(id)) return;
  spoken.add(id);
  const current = ++run;
  clearTimeout(hideTimer);
  synth?.cancel();
  voiceState.speaking = false;
  const sentences = LINES[id];
  caption = { id, sentences, active: 0 };
  emit();
  if (enabled && synth) playVoice(current, sentences);
  else playSilently(current, sentences);
};

export const stopSpeaking = () => {
  run++;
  clearTimeout(hideTimer);
  synth?.cancel();
  voiceState.speaking = false;
  caption = null;
  emit();
};

