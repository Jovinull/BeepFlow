<script setup lang="ts">
import { usePlayerStore } from "../stores/playerStore";

const player = usePlayerStore();

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
</script>

<template>
  <footer
    class="flex h-20 shrink-0 items-center justify-between border-t border-neutral-800 bg-neutral-900/80 px-4"
  >
    <div class="flex min-w-0 flex-1 items-center gap-3">
      <div class="h-12 w-12 shrink-0 rounded bg-neutral-800"></div>
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-neutral-100">
          {{ player.currentTrack?.title ?? "Nenhuma música tocando" }}
        </p>
        <p class="truncate text-xs text-neutral-400">
          {{ player.currentTrack?.artist ?? "—" }}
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
          @click="player.previous()"
        >
          ⏮
        </button>
        <button
          type="button"
          class="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-900"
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
          @click="player.next()"
        >
          ⏭
        </button>
        <button
          type="button"
          class="text-neutral-400 hover:text-neutral-100"
          :class="{ 'text-emerald-400': player.loopMode !== 'off' }"
          title="Repetir"
          @click="player.cycleLoopMode()"
        >
          {{ player.loopMode === "one" ? "🔂" : "🔁" }}
        </button>
      </div>
      <span class="text-xs text-neutral-500">
        {{ formatDuration(player.currentTrack?.duration ?? 0) }}
      </span>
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
