// audio/mixUtils.ts
import { MixMode } from "../store/mixStore";

export function delayToNextBeatMs(playhead: number, bpm: number) {
  if (!bpm || bpm <= 0) return 0;

  const beat = 60 / bpm;
  const nextBeat = Math.ceil(playhead / beat) * beat;
  const delaySec = Math.max(0, nextBeat - playhead);

  return Math.round(delaySec * 1000);
}

export function delayToNextPhraseMs(
  playhead: number,
  phraseStarts: number[]
) {
  if (!phraseStarts?.length) return 0;

  const nextPhrase = phraseStarts.find((p) => p > playhead + 0.05);
  if (!nextPhrase) return 0;

  return Math.round((nextPhrase - playhead) * 1000);
}

export function computeMixDelay({
  mode,
  playhead,
  bpm,
  phraseStarts,
}: {
  mode: MixMode;
  playhead: number;
  bpm: number;
  phraseStarts: number[];
}) {
  switch (mode) {
    case "quick":
      return 0;

    case "beat":
      return delayToNextBeatMs(playhead, bpm);

    case "phrase":
      return delayToNextPhraseMs(playhead, phraseStarts);

    case "smart":
      // for now fallback to phrase
      return delayToNextPhraseMs(playhead, phraseStarts);

    default:
      return 0;
  }
}
