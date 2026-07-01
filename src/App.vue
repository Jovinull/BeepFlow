<script setup lang="ts">
import { ref } from "vue";
import AppSidebar, { type SidebarSection } from "./components/AppSidebar.vue";
import PlayerBar from "./components/PlayerBar.vue";
import FoldersView from "./views/FoldersView.vue";
import ArtistsView from "./views/ArtistsView.vue";

const activeSection = ref<SidebarSection>("folders");
</script>

<template>
  <div class="flex h-screen w-screen flex-col overflow-hidden bg-neutral-950">
    <div class="flex min-h-0 flex-1">
      <AppSidebar :active="activeSection" @select="activeSection = $event" />

      <main class="min-w-0 flex-1 overflow-y-auto p-6">
        <FoldersView v-if="activeSection === 'folders'" />
        <ArtistsView v-else />
      </main>
    </div>

    <PlayerBar />
  </div>
</template>
