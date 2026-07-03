import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export interface Song {
  file_path: string;
  title: string;
  artist: string;
  album: string;
}

export type RepeatMode = "off" | "all" | "one";

function fisherYatesShuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const usePlayerStore = defineStore("player", () => {
  const playlist = ref<Song[]>([]);
  const currentFolder = ref("");

  const currentSong = ref<Song | null>(null);
  const isPlaying = ref(false);
  const currentTime = ref(0);
  const duration = ref(0);
  const volume = ref(1);
  const isMuted = ref(false);

  const isShuffle = ref(false);
  const repeatMode = ref<RepeatMode>("off");
  const shuffleQueue = ref<Song[]>([]);

  const favorites = ref<string[]>([]);

  const activeQueue = computed(() => (isShuffle.value ? shuffleQueue.value : playlist.value));
  const currentIndex = computed(() =>
    currentSong.value
      ? activeQueue.value.findIndex((song) => song.file_path === currentSong.value!.file_path)
      : -1,
  );
  const hasPrevious = computed(() => currentIndex.value > 0 || repeatMode.value === "all");
  const hasNext = computed(
    () => currentIndex.value >= 0 && currentIndex.value < activeQueue.value.length - 1 || repeatMode.value === "all",
  );
  const favoriteSongs = computed(() =>
    playlist.value.filter((song) => favorites.value.includes(song.file_path)),
  );

  async function scanFolder(path: string) {
    playlist.value = await invoke<Song[]>("scan_directory", { path });
    if (isShuffle.value) shuffleQueue.value = fisherYatesShuffle(playlist.value);
  }

  async function loadFolder() {
    const selected = await open({ directory: true, multiple: false });
    if (!selected || Array.isArray(selected)) return;

    currentFolder.value = selected;
    await scanFolder(selected);
  }

  function playSong(song: Song) {
    currentSong.value = song;
    isPlaying.value = true;
  }

  function togglePlay() {
    if (currentSong.value) isPlaying.value = !isPlaying.value;
  }

  function nextSong() {
    const queue = activeQueue.value;
    if (queue.length === 0) return;

    const index = currentIndex.value;
    if (index < queue.length - 1) {
      currentSong.value = queue[index + 1];
      isPlaying.value = true;
    } else if (repeatMode.value === "all") {
      currentSong.value = queue[0];
      isPlaying.value = true;
    } else {
      isPlaying.value = false;
    }
  }

  function prevSong() {
    const queue = activeQueue.value;
    if (queue.length === 0) return;

    const index = currentIndex.value;
    if (index > 0) {
      currentSong.value = queue[index - 1];
      isPlaying.value = true;
    } else if (repeatMode.value === "all") {
      currentSong.value = queue[queue.length - 1];
      isPlaying.value = true;
    }
  }

  function toggleShuffle() {
    isShuffle.value = !isShuffle.value;
    shuffleQueue.value = isShuffle.value ? fisherYatesShuffle(playlist.value) : [];
  }

  function cycleRepeatMode() {
    repeatMode.value =
      repeatMode.value === "off" ? "all" : repeatMode.value === "all" ? "one" : "off";
  }

  function setVolume(value: number) {
    volume.value = Math.min(1, Math.max(0, value));
  }

  function toggleMute() {
    isMuted.value = !isMuted.value;
  }

  function toggleFavorite(filePath: string) {
    const index = favorites.value.indexOf(filePath);
    if (index === -1) favorites.value.push(filePath);
    else favorites.value.splice(index, 1);
  }

  return {
    playlist,
    currentFolder,
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    shuffleQueue,
    favorites,
    hasPrevious,
    hasNext,
    favoriteSongs,
    scanFolder,
    loadFolder,
    playSong,
    togglePlay,
    nextSong,
    prevSong,
    toggleShuffle,
    cycleRepeatMode,
    setVolume,
    toggleMute,
    toggleFavorite,
  };
}, {
  persist: {
    pick: ["currentFolder", "volume", "isMuted", "favorites"],
  },
});
