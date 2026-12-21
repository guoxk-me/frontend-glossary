<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { NuxtLink } from '#components'
import { navigateTo, useRoute, useSeoMeta } from '#imports'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'

const route = useRoute()
const { text, localePath } = useGlossaryLocale()
// AI modified: previous catalog links now open the dictionary's existing layout category.
const destination = computed(() => ({
  path: localePath('/'),
  query: { ...route.query, category: 'layout' },
  hash: route.hash,
}))
useSeoMeta({
  title: () => text('布局'),
  robots: 'noindex, follow',
})
onMounted(() => {
  void navigateTo(destination.value, { replace: true })
})
</script>

<template>
  <p><NuxtLink :to="destination">{{ text('正在前往布局词条，点击继续。') }}</NuxtLink></p>
</template>
