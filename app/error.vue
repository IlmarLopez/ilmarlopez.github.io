<script setup lang="ts">
import type { NuxtError } from '#app'
import { profile } from '~/data/profile'

// RF-16. Prerendered into 404.html (`experimental.prerenderErrorPages`), which the host serves with status 404
// for any address it does not have.
const props = defineProps<{ error: NuxtError }>()
const missing = computed(() => props.error.statusCode === 404)

useShellHead()
useHead({
  title: () => `${missing.value ? 'Page not found' : 'Something went wrong'}, ${profile.name}`,
  meta: [{ name: 'robots', content: 'noindex' }],
})
</script>

<template>
  <NuxtLayout>
    <LostPage :missing="missing" />
  </NuxtLayout>
</template>
