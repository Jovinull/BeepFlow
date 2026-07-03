<script setup lang="ts">
import { usePlayerStore } from "../stores/playerStore";

const player = usePlayerStore();
</script>

<template>
  <div class="flex h-full flex-col gap-4">
    <div class="flex items-center justify-between">
      <div class="min-w-0">
        <h2 class="text-sm font-medium text-neutral-200">Pasta de músicas</h2>
        <p class="truncate text-xs text-neutral-500">
          {{ player.currentFolder || "Nenhuma pasta selecionada" }}
        </p>
      </div>
      <button
        type="button"
        class="shrink-0 rounded-md bg-neutral-800 px-4 py-2 text-sm font-medium text-neutral-100 hover:bg-neutral-700"
        @click="player.loadFolder()"
      >
        Selecionar Pasta de Músicas
      </button>
    </div>

    <div
      v-if="player.playlist.length === 0"
      class="flex flex-1 items-center justify-center text-sm text-neutral-500"
    >
      Nenhuma música encontrada. Selecione uma pasta para começar.
    </div>

    <ul v-else class="flex-1 divide-y divide-neutral-800 overflow-y-auto rounded-md border border-neutral-800">
      <li
        v-for="song in player.playlist"
        :key="song.file_path"
        class="grid cursor-pointer grid-cols-[1fr_1fr_1fr] gap-4 px-4 py-2 text-sm hover:bg-neutral-800/60"
        :class="{ 'bg-neutral-800/80': player.currentSong?.file_path === song.file_path }"
        @click="player.playSong(song)"
      >
        <span
          class="truncate"
          :class="player.currentSong?.file_path === song.file_path ? 'text-emerald-400' : 'text-neutral-100'"
        >
          {{ song.title }}
        </span>
        <span class="truncate text-neutral-400">{{ song.artist }}</span>
        <span class="truncate text-neutral-400">{{ song.album }}</span>
      </li>
    </ul>
  </div>
</template>
