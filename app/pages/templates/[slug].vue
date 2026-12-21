<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { NuxtLink } from '#components'
import { navigateTo, useRoute, useSeoMeta } from '#imports'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'

const route = useRoute()
const { text, localePath } = useGlossaryLocale()
// AI modified: keep old static links usable, including saved selection queries and anchors.
const destination = computed(() => ({
  path: localePath(`/layouts/${route.params.slug}`),
  query: route.query,
  hash: route.hash,
}))
useSeoMeta({
  title: () => text('完整案例'),
  robots: 'noindex, follow',
})
onMounted(() => {
  void navigateTo(destination.value, { replace: true })
})
</script>

<template>
  <p><NuxtLink :to="destination">{{ text('正在前往案例，点击继续。') }}</NuxtLink></p>
</template>
