<template>
  <div class="flex flex-col gap-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-semibold tracking-tight">Posts</h1>
      <Button as-child>
        <RouterLink to="/new">
          <Plus />
          New post
        </RouterLink>
      </Button>
    </div>

    <section aria-label="Posts">
      <Empty class="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MessagesSquare />
          </EmptyMedia>
          <EmptyTitle>No posts yet</EmptyTitle>
          <EmptyDescription>Be the first to start a conversation.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button as-child variant="outline">
            <RouterLink to="/new">Create a post</RouterLink>
          </Button>
        </EmptyContent>
      </Empty>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { MessagesSquare, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
</script>
