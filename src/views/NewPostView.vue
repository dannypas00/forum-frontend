<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">New post</h1>
    <p class="text-muted-foreground">Post creation is coming soon.</p>
    <div>
      <Button as-child variant="outline">
        <RouterLink to="/">
          <ArrowLeft />
          Back to posts
        </RouterLink>
      </Button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ArrowLeft } from '@lucide/vue'
import { Button } from '@/components/ui/button'
</script>
