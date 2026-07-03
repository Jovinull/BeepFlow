<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { convertFileSrc } from "@tauri-apps/api/core";
import { usePlayerStore } from "../stores/playerStore";

const player = usePlayerStore();
const audioEl = ref<HTMLAudioElement | null>(null);

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

watch(
  () => player.currentSong,
  () => {
    player.currentTime = 0;
    player.duration = 0;
  },
);

watch(
  () => player.isPlaying,
  (playing) => {
    if (!audioEl.value) return;
    if (playing) audioEl.value.play();
    else audioEl.value.pause();
  },
);

watch(
  () => player.volume,
  (value) => {
    if (audioEl.value) audioEl.value.volume = value;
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
  if (audioEl.value) audioEl.value.volume = player.volume;
});

function handleSeek(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  player.currentTime = value;
  if (audioEl.value) audioEl.value.currentTime = value;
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
      <div class="h-12 w-12 shrink-0 rounded bg-neutral-800"></div>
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
      <div class="flex items-center gap-4">
        <button
          type="button"
          class="text-neutral-400 hover:text-neutral-100"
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
          class="text-neutral-400 hover:text-neutral-100"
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

    <div class="flex flex-1 items-center justify-end gap-2">
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        class="w-28 accent-emerald-400"
        :value="player.volume"
        @input="player.setVolume(Number(($event.target as HTMLInputElement).value))"
      />
    </div>
  </footer>
</template>
