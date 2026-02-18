import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from "expo-av";
import { useSessionStore } from "../store/sessionStore";


let audioConfigured = false;

async function configureAudio() {
  if (audioConfigured) return;

  await Audio.setAudioModeAsync({
  staysActiveInBackground: true,
  playsInSilentModeIOS: true,

  interruptionModeAndroid:
    InterruptionModeAndroid.DoNotMix,

  interruptionModeIOS:
    InterruptionModeIOS.DoNotMix,

  shouldDuckAndroid: false,
  playThroughEarpieceAndroid: false,
});


  audioConfigured = true;
}

/* ==================================================
   INTERNAL STATE
================================================== */

let currentSound: Audio.Sound | null = null;
let timingInterval: ReturnType<typeof setInterval> | null = null;
let onTrackEndCallback: (() => void) | null = null;

function clearTimingInterval() {
  if (!timingInterval) return;
  clearInterval(timingInterval);
  timingInterval = null;
}

/* ==================================================
   TRACK END CALLBACK
================================================== */

export function setOnTrackEnd(callback: () => void) {
  onTrackEndCallback = callback;
}

/* ==================================================
   ATTACH FINISH LISTENER
================================================== */
function attachFinishListener(sound: Audio.Sound) {
  sound.setOnPlaybackStatusUpdate((status) => {
    if (!status.isLoaded) return;

    const store = useSessionStore.getState();

    store.setPosition(status.positionMillis ?? 0);
    store.setDuration(status.durationMillis ?? 0);
    store.setIsPlaying(status.isPlaying ?? false);

    if (status.didJustFinish) {
      store.setIsPlaying(false);

      if (onTrackEndCallback) {
        onTrackEndCallback();
      }
    }
  });
}



/* ==================================================
   PLAY TRACK
================================================== */

export async function playTrack(uri: string) {
  try {
    await configureAudio(); // ✅ CRITICAL

    if (timingInterval) {
      clearInterval(timingInterval);
      timingInterval = null;
    }

    if (currentSound) {
      await currentSound.unloadAsync();
      currentSound = null;
    }

    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: true, volume: 1 }
    );

    attachFinishListener(sound);
    currentSound = sound;

  } catch (error) {
    console.log("Play error:", error);
  }
}


/* ==================================================
   STOP TRACK
================================================== */

export async function stopTrack() {
  try {
    clearTimingInterval();

    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      currentSound = null;
    }
  } catch (error) {
    console.log("Stop error:", error);
  }
}

/* ==================================================
   GET PLAYBACK POSITION
================================================== */

export async function getPlaybackPositionMs(): Promise<number> {
  try {
    if (!currentSound) return 0;

    const status = await currentSound.getStatusAsync();
    if (!status.isLoaded) return 0;

    return status.positionMillis;
  } catch (error) {
    console.log("Position error:", error);
    return 0;
  }
}

export async function getCurrentPositionSec(): Promise<number> {
  const ms = await getPlaybackPositionMs();
  return ms / 1000;
}

/* ==================================================
   CROSSFADE (CORE ENGINE)
================================================== */

export async function crossfadeTo(
  uri: string,
  duration: number = 3000,
  startPositionMs: number = 0
) {
  let nextSound: Audio.Sound | null = null;

  try {
    await configureAudio();
    clearTimingInterval();

    if (!currentSound) {
      return playTrack(uri);
    }

    const { sound } = await Audio.Sound.createAsync(
      { uri },
      { shouldPlay: false, volume: 0 }
    );
    nextSound = sound;

    attachFinishListener(nextSound);

    if (startPositionMs > 0) {
      await nextSound.setPositionAsync(startPositionMs);
    }

    await nextSound.playAsync();

    const steps = 20;
    const interval = duration / steps;

    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      await currentSound.setVolumeAsync(1 - progress);
      await nextSound.setVolumeAsync(progress);
      await new Promise((resolve) => setTimeout(resolve, interval));
    }

    await currentSound.unloadAsync();
    currentSound = nextSound;
    nextSound = null;
  } catch (error) {
    if (nextSound) {
      try {
        await nextSound.unloadAsync();
      } catch {
        // Ignore cleanup failures.
      }
    }
    console.log("Crossfade error:", error);
  }
}

/* ==================================================
   SCHEDULED CROSSFADE (Beat / Phrase Mix)
================================================== */

export async function crossfadeAtTime(
  uri: string,
  delayMs: number,
  duration: number = 3000,
  targetStartMs: number = 0
): Promise<void> {
  await configureAudio();

  if (!currentSound) {
    await playTrack(uri);
    return;
  }

  if (delayMs <= 0) {
    await crossfadeTo(uri, duration, targetStartMs);
    return;
  }

  return new Promise<void>((resolve, reject) => {
    let isTickRunning = false;
    const soundAtScheduleStart = currentSound;

    const finish = (error?: unknown) => {
      clearTimingInterval();
      if (error) {
        reject(error);
        return;
      }
      resolve();
    };

    void (async () => {
      try {
        if (!soundAtScheduleStart) {
          finish();
          return;
        }

        const status = await soundAtScheduleStart.getStatusAsync();
        if (!status.isLoaded) {
          finish();
          return;
        }

        const targetTime = status.positionMillis + delayMs;
        clearTimingInterval();

        timingInterval = setInterval(() => {
          if (isTickRunning) return;
          isTickRunning = true;

          void (async () => {
            try {
              if (!currentSound || currentSound !== soundAtScheduleStart) {
                finish();
                return;
              }

              const currentStatus = await currentSound.getStatusAsync();
              if (!currentStatus.isLoaded || !currentStatus.isPlaying) {
                // Playback stopped or paused before target time.
                finish();
                return;
              }

              if (currentStatus.positionMillis >= targetTime) {
                clearTimingInterval();
                await crossfadeTo(uri, duration, targetStartMs);
                finish();
              }
            } catch (err) {
              finish(err);
            } finally {
              isTickRunning = false;
            }
          })();
        }, 100);
      } catch (err) {
        finish(err);
      }
    })();
  });
}

/* ==================================================
   PAUSE TRACK
================================================== */

export async function pauseTrack(): Promise<void> {
  try {
    if (!currentSound) return;

    const status = await currentSound.getStatusAsync();
    if (!status.isLoaded) return;

    if (status.isPlaying) {
      await currentSound.pauseAsync();
    }
  } catch (error) {
    console.log("Pause error:", error);
  }
}

/* ==================================================
   RESUME TRACK
================================================== */

export async function resumeTrack(): Promise<void> {
  try {
    if (!currentSound) return;

    const status = await currentSound.getStatusAsync();
    if (!status.isLoaded) return;

    if (!status.isPlaying) {
      await currentSound.playAsync();
    }
  } catch (error) {
    console.log("Resume error:", error);
  }
}

/* ==================================================
   GET PLAYING STATE
================================================== */

export async function isTrackPlaying(): Promise<boolean> {
  try {
    if (!currentSound) return false;

    const status = await currentSound.getStatusAsync();
    if (!status.isLoaded) return false;

    return status.isPlaying ?? false;
  } catch {
    return false;
  }
}

