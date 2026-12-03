<template>
  <header class="border-b">
    <div class="mx-auto flex h-14 max-w-4xl items-center px-4">
      <RouterLink to="/" class="text-lg font-semibold">{{ appName }}</RouterLink>
    </div>
  </header>

  <main class="mx-auto max-w-4xl px-4 py-8">
    <RouterView />
  </main>
</template>

<script setup lang="ts">
const appName = `${import.meta.env.VITE_BACKEND_TYPE ?? 'Unknown'} Forum`
</script>
