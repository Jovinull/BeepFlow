<script setup lang="ts">
import { computed, ref } from "vue";
import { useVirtualList } from "@vueuse/core";
import { usePlayerStore } from "../stores/playerStore";

const player = usePlayerStore();
const searchQuery = ref("");

const filteredPlaylist = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return player.playlist;

  return player.playlist.filter(
    (song) =>
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query) ||
      song.album.toLowerCase().includes(query),
  );
});

const { list, containerProps, wrapperProps } = useVirtualList(filteredPlaylist, {
  itemHeight: 45,
  overscan: 10,
});
</script>

<template>
  <div class="flex h-full min-h-0 flex-col gap-4">
    <div class="flex items-center justify-between gap-4">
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

    <div class="relative shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.35-4.35" />
      </svg>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Buscar por título, artista ou álbum..."
        class="w-full rounded-lg border border-neutral-800 bg-neutral-900 py-2 pl-9 pr-3 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
      />
    </div>

    <div
      v-if="player.playlist.length === 0"
      class="flex flex-1 items-center justify-center text-sm text-neutral-500"
    >
      Nenhuma música encontrada. Selecione uma pasta para começar.
    </div>

    <div
      v-else-if="filteredPlaylist.length === 0"
      class="flex flex-1 items-center justify-center text-sm text-neutral-500"
    >
      Nenhuma música corresponde à busca.
    </div>

    <div
      v-else
      v-bind="containerProps"
      class="min-h-0 flex-1 rounded-md border border-neutral-800"
    >
      <div v-bind="wrapperProps" class="pb-32">
        <div
          v-for="{ data: song } in list"
          :key="song.file_path"
          class="grid h-[45px] cursor-pointer grid-cols-[1fr_1fr_1fr] items-center gap-4 border-b border-neutral-800 px-4 text-sm hover:bg-neutral-800/60"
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
        </div>
      </div>
    </div>
  </div>
</template>
