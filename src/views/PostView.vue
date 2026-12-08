<template>
  <div class="flex flex-col gap-6">
    <div>
      <Button as-child variant="ghost" size="sm" class="-ml-3">
        <RouterLink to="/">
          <ArrowLeft />
          All posts
        </RouterLink>
      </Button>
    </div>

    <div
      v-if="state === 'loading'"
      class="flex flex-col gap-6"
      aria-busy="true"
      aria-label="Loading post"
    >
      <Skeleton class="h-8 w-3/5" />
      <div class="flex flex-col gap-3">
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-2/3" />
      </div>
    </div>

    <Empty v-else-if="state === 'not-found'" class="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FileQuestion />
        </EmptyMedia>
        <EmptyTitle>Post not found</EmptyTitle>
        <EmptyDescription>It may have been deleted, or the link is wrong.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button as-child variant="outline">
          <RouterLink to="/">Back to all posts</RouterLink>
        </Button>
      </EmptyContent>
    </Empty>

    <Empty v-else-if="state === 'error'" class="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CircleAlert />
        </EmptyMedia>
        <EmptyTitle>This post couldn't be loaded</EmptyTitle>
        <EmptyDescription>Something went wrong while fetching the post.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" @click="load">
          <RotateCw />
          Try again
        </Button>
      </EmptyContent>
    </Empty>

    <article v-else-if="post" class="flex flex-col gap-6">
      <h1 class="text-3xl font-semibold tracking-tight break-words">{{ post.title }}</h1>
      <!-- eslint-disable-next-line vue/no-v-html -- sanitized through the editor schema -->
      <div class="prose prose-neutral dark:prose-invert max-w-none break-words" v-html="body" />
    </article>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { ArrowLeft, CircleAlert, FileQuestion, RotateCw } from '@lucide/vue'
import { api, NotFoundError, type Post } from '@/api'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { sanitizePostHtml } from '@/lib/postContent'

const props = defineProps<{ id: string }>()

const state = ref<'loading' | 'not-found' | 'error' | 'loaded'>('loading')
const post = ref<Post>()
const body = computed(() => (post.value ? sanitizePostHtml(post.value.body) : ''))

let request = 0

async function load() {
  const current = ++request
  state.value = 'loading'
  try {
    const result = await api.posts.show(props.id)
    if (current !== request) return
    post.value = result
    state.value = 'loaded'
  } catch (error) {
    if (current !== request) return
    if (error instanceof NotFoundError) {
      state.value = 'not-found'
    } else {
      console.error(error)
      state.value = 'error'
    }
  }
}

watch(() => props.id, load, { immediate: true })
</script>
