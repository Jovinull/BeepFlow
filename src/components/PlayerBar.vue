<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { convertFileSrc, invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { usePlayerStore, type Song } from "../stores/playerStore";

const player = usePlayerStore();
const appWindow = getCurrentWindow();
const audioEl = ref<HTMLAudioElement | null>(null);
const currentAlbumArt = ref("");

function updateMediaSessionMetadata(song: Song | null, albumArt: string) {
  if (!("mediaSession" in navigator)) return;

  navigator.mediaSession.metadata = song
    ? new MediaMetadata({
        title: song.title,
        artist: song.artist,
        album: song.album,
        artwork: albumArt ? [{ src: albumArt, type: "image/jpeg" }] : [],
      })
    : null;
}

function updateWindowTitle(song: Song | null, playing: boolean) {
  appWindow.setTitle(playing && song ? `▶ ${song.title} - ${song.artist} | BeepFlow` : "BeepFlow");
}

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

watch(
  () => player.currentSong,
  async (song) => {
    player.currentTime = 0;
    player.duration = 0;
    updateWindowTitle(song, player.isPlaying);

    if (!song) {
      currentAlbumArt.value = "";
      updateMediaSessionMetadata(null, "");
      return;
    }

    updateMediaSessionMetadata(song, "");
    const art = await invoke<string>("get_album_art", { filePath: song.file_path });
    if (player.currentSong?.file_path === song.file_path) {
      currentAlbumArt.value = art;
      updateMediaSessionMetadata(song, art);
    }
  },
);

watch(
  () => player.isPlaying,
  (playing) => {
    if (audioEl.value) {
      if (playing) audioEl.value.play();
      else audioEl.value.pause();
    }
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
    updateWindowTitle(player.currentSong, playing);
  },
);

watch(
  () => [player.volume, player.isMuted] as const,
  ([value, muted]) => {
    if (audioEl.value) audioEl.value.volume = muted ? 0 : value;
  },
);

function handleLoadedMetadata() {
  if (!audioEl.value) return;
  player.duration = audioEl.value.duration;
  if (player.isPlaying) audioEl.value.play();
}

function handleTimeUpdate() {
  if (!audioEl.value) return;
  player.currentTime = audioEl.value.currentTime;
}

function handleEnded() {
  if (player.repeatMode === "one" && audioEl.value) {
    audioEl.value.currentTime = 0;
    audioEl.value.play();
    return;
  }
  player.nextSong();
}

onMounted(() => {
  if (audioEl.value) audioEl.value.volume = player.isMuted ? 0 : player.volume;

  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => player.togglePlay());
    navigator.mediaSession.setActionHandler("pause", () => player.togglePlay());
    navigator.mediaSession.setActionHandler("previoustrack", () => player.prevSong());
    navigator.mediaSession.setActionHandler("nexttrack", () => player.nextSong());
  }
});

function handleSeek(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  player.currentTime = value;
  if (audioEl.value) audioEl.value.currentTime = value;
}

function handleVolumeInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  player.setVolume(value);
  if (player.isMuted && value > 0) player.toggleMute();
}
</script>

<template>
  <footer
    class="flex h-20 shrink-0 items-center justify-between border-t border-neutral-800 bg-neutral-900/80 px-4"
  >
    <audio
      ref="audioEl"
      :src="player.currentSong ? convertFileSrc(player.currentSong.file_path) : undefined"
      @loadedmetadata="handleLoadedMetadata"
      @timeupdate="handleTimeUpdate"
      @ended="handleEnded"
    />

    <div class="flex min-w-0 flex-1 items-center gap-3">
      <div class="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-gray-800 shadow-lg">
        <img
          v-if="currentAlbumArt"
          :src="currentAlbumArt"
          alt="Capa do álbum"
          class="h-full w-full object-cover transition-opacity duration-300"
        />
        <div v-else class="flex h-full w-full items-center justify-center text-neutral-500">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            class="h-6 w-6"
          >
            <path
              d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </div>
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-neutral-100">
          {{ player.currentSong?.title ?? "Nenhuma música tocando" }}
        </p>
        <p class="truncate text-xs text-neutral-400">
          {{ player.currentSong ? `${player.currentSong.artist} — ${player.currentSong.album}` : "—" }}
        </p>
      </div>
    </div>

    <div class="flex flex-1 flex-col items-center gap-1">
      <div class="flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          class="hidden text-neutral-400 hover:text-neutral-100 sm:inline"
          :class="{ 'text-emerald-400': player.isShuffle }"
          title="Aleatório"
          @click="player.toggleShuffle()"
        >
          ⤨
        </button>
        <button
          type="button"
          class="text-neutral-400 hover:text-neutral-100 disabled:opacity-30"
          :disabled="!player.hasPrevious"
          title="Anterior"
          @click="player.prevSong()"
        >
          ⏮
        </button>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 disabled:opacity-30"
          :disabled="!player.currentSong"
          title="Tocar/Pausar"
          @click="player.togglePlay()"
        >
          {{ player.isPlaying ? "⏸" : "▶" }}
        </button>
        <button
          type="button"
          class="text-neutral-400 hover:text-neutral-100 disabled:opacity-30"
          :disabled="!player.hasNext"
          title="Próxima"
          @click="player.nextSong()"
        >
          ⏭
        </button>
        <button
          type="button"
          class="hidden text-neutral-400 hover:text-neutral-100 sm:inline"
          :class="{ 'text-emerald-400': player.repeatMode !== 'off' }"
          title="Repetir"
          @click="player.cycleRepeatMode()"
        >
          {{ player.repeatMode === "one" ? "🔂" : "🔁" }}
        </button>
      </div>
      <div class="flex w-full max-w-md items-center gap-2">
        <span class="w-10 shrink-0 text-right text-xs text-neutral-500">
          {{ formatDuration(player.currentTime) }}
        </span>
        <input
          type="range"
          min="0"
          :max="player.duration || 0"
          step="0.1"
          class="w-full accent-emerald-400"
          :value="player.currentTime"
          @input="handleSeek"
        />
        <span class="w-10 shrink-0 text-xs text-neutral-500">
          {{ formatDuration(player.duration) }}
        </span>
      </div>
    </div>

    <div class="hidden flex-1 items-center justify-end gap-2 sm:flex">
      <button
        type="button"
        class="text-neutral-400 hover:text-neutral-100"
        title="Mudo"
        @click="player.toggleMute()"
      >
        <svg
          v-if="player.isMuted || player.volume === 0"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="h-4 w-4"
        >
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />
          <path d="m17 9 6 6M23 9l-6 6" />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="h-4 w-4"
        >
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        class="w-24 accent-emerald-400"
        :value="player.isMuted ? 0 : player.volume"
        @input="handleVolumeInput"
      />
    </div>
  </footer>
</template>
