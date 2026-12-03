<template>
  <header class="border-b">
    <div class="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
      <RouterLink to="/" class="text-lg font-semibold">{{ appName }}</RouterLink>

      <NavigationMenu :viewport="false">
        <NavigationMenuList>
          <NavigationMenuItem v-for="link in links" :key="link.to">
            <NavigationMenuLink
              as-child
              :active="route.path === link.to"
              :class="navigationMenuTriggerStyle()"
            >
              <RouterLink :to="link.to">{{ link.label }}</RouterLink>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  </header>

  <main class="mx-auto max-w-4xl px-4 py-8">
    <RouterView />
  </main>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu'

const appName = `${import.meta.env.VITE_BACKEND_TYPE ?? 'Unknown'} Forum`

const route = useRoute()

const links = [
  { to: '/', label: 'Home' },
  { to: '/new', label: 'New post' },
]
</script>
