<script setup lang="ts">
export type SidebarSection = "folders" | "artists";

defineProps<{
  active: SidebarSection;
}>();

const emit = defineEmits<{
  select: [section: SidebarSection];
}>();

const items: { id: SidebarSection; label: string }[] = [
  { id: "folders", label: "Pastas" },
  { id: "artists", label: "Artistas" },
];
</script>

<template>
  <aside class="flex w-56 shrink-0 flex-col border-r border-neutral-800 bg-neutral-900/60 p-4">
    <h1 class="mb-6 px-2 text-lg font-semibold tracking-wide text-neutral-100">BeepFlow</h1>

    <nav class="flex flex-col gap-1">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="rounded-md px-3 py-2 text-left text-sm font-medium transition-colors"
        :class="
          active === item.id
            ? 'bg-neutral-800 text-white'
            : 'text-neutral-400 hover:bg-neutral-800/60 hover:text-neutral-200'
        "
        @click="emit('select', item.id)"
      >
        {{ item.label }}
      </button>
    </nav>
  </aside>
</template>
