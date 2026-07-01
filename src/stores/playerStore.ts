import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export interface Track {
  id: string;
  path: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  coverUrl?: string;
}

export interface Song {
  file_path: string;
  title: string;
  artist: string;
  album: string;
}

export type LoopMode = "off" | "one" | "all";

export const usePlayerStore = defineStore("player", () => {
  const queue = ref<Track[]>([]);
  const currentIndex = ref(-1);
  const isPlaying = ref(false);
  const volume = ref(1);
  const loopMode = ref<LoopMode>("off");
  const isShuffle = ref(false);

  const playlist = ref<Song[]>([]);
  const currentFolder = ref("");

  const currentTrack = computed(() => queue.value[currentIndex.value] ?? null);
  const hasPrevious = computed(() => currentIndex.value > 0);
  const hasNext = computed(
    () => currentIndex.value < queue.value.length - 1 || loopMode.value === "all",
  );

  function setQueue(tracks: Track[], startIndex = 0) {
    queue.value = tracks;
    currentIndex.value = tracks.length > 0 ? startIndex : -1;
    isPlaying.value = tracks.length > 0;
  }

  function playTrackAt(index: number) {
    if (index < 0 || index >= queue.value.length) return;
    currentIndex.value = index;
    isPlaying.value = true;
  }

  function togglePlay() {
    if (currentTrack.value) isPlaying.value = !isPlaying.value;
  }

  function next() {
    if (queue.value.length === 0) return;
    if (isShuffle.value) {
      currentIndex.value = Math.floor(Math.random() * queue.value.length);
      return;
    }
    if (currentIndex.value < queue.value.length - 1) {
      currentIndex.value++;
    } else if (loopMode.value === "all") {
      currentIndex.value = 0;
    } else {
      isPlaying.value = false;
    }
  }

  function previous() {
    if (queue.value.length === 0) return;
    if (currentIndex.value > 0) {
      currentIndex.value--;
    } else if (loopMode.value === "all") {
      currentIndex.value = queue.value.length - 1;
    }
  }

  function toggleShuffle() {
    isShuffle.value = !isShuffle.value;
  }

  function cycleLoopMode() {
    loopMode.value =
      loopMode.value === "off" ? "all" : loopMode.value === "all" ? "one" : "off";
  }

  function setVolume(value: number) {
    volume.value = Math.min(1, Math.max(0, value));
  }

  async function loadFolder() {
    const selected = await open({ directory: true, multiple: false });
    if (!selected || Array.isArray(selected)) return;

    currentFolder.value = selected;
    playlist.value = await invoke<Song[]>("scan_directory", { path: selected });
  }

  return {
    queue,
    currentIndex,
    isPlaying,
    volume,
    loopMode,
    isShuffle,
    currentTrack,
    hasPrevious,
    hasNext,
    playlist,
    currentFolder,
    setQueue,
    playTrackAt,
    togglePlay,
    next,
    previous,
    toggleShuffle,
    cycleLoopMode,
    setVolume,
    loadFolder,
  };
});
