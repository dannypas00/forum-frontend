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

    <section aria-label="Posts" :aria-busy="state === 'loading'">
      <ul v-if="state === 'loading'" class="flex flex-col gap-3" aria-label="Loading posts">
        <li v-for="n in 3" :key="n" class="flex flex-col gap-3 rounded-xl border p-5">
          <Skeleton class="h-5 w-2/5" />
          <Skeleton class="h-4 w-full" />
          <Skeleton class="h-4 w-3/4" />
        </li>
      </ul>

      <Empty v-else-if="state === 'error'" class="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleAlert />
          </EmptyMedia>
          <EmptyTitle>Posts couldn't be loaded</EmptyTitle>
          <EmptyDescription>Something went wrong while fetching posts.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" @click="load">
            <RotateCw />
            Try again
          </Button>
        </EmptyContent>
      </Empty>

      <Empty v-else-if="posts.length === 0" class="border border-dashed">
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

      <ul v-else class="flex flex-col gap-3">
        <li v-for="post in posts" :key="post.id">
          <RouterLink
            :to="{ name: 'post', params: { id: post.id } }"
            class="hover:bg-accent/50 focus-visible:ring-ring/50 group flex flex-col gap-1.5 rounded-xl border p-5 transition-colors outline-none focus-visible:ring-3"
          >
            <h2 class="font-semibold group-hover:underline">{{ post.title }}</h2>
            <p v-if="excerpts[post.id]" class="text-muted-foreground line-clamp-2 text-sm">
              {{ excerpts[post.id] }}
            </p>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { CircleAlert, MessagesSquare, Plus, RotateCw } from '@lucide/vue'
import { api, type Post } from '@/api'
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
import { postExcerpt } from '@/lib/postContent'

const state = ref<'loading' | 'error' | 'loaded'>('loading')
const posts = ref<Post[]>([])

const excerpts = computed(() =>
  Object.fromEntries(posts.value.map((post) => [post.id, postExcerpt(post.body)])),
)

async function load() {
  state.value = 'loading'
  try {
    posts.value = (await api.posts.index()).items
    state.value = 'loaded'
  } catch (error) {
    console.error(error)
    state.value = 'error'
  }
}

onMounted(load)
</script>
