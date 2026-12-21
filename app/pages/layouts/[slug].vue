<script setup lang="ts">
import { computed } from 'vue'
import { createError, useRoute } from '#imports'
import TemplateDetail from '../../components/templates/TemplateDetail.vue'
import { useTemplates } from '../../composables/use-templates'

// AI modified: the view key isolates drafts when switching saved references for the same case.
const route = useRoute()
const { templates } = useTemplates()
const template = computed(() => templates.value.find(template => template.slug === route.params.slug))
if (!template.value)
  throw createError({ statusCode: 404, statusMessage: 'Layout case not found' })
</script>

<template>
  <TemplateDetail v-if="template" :key="`${template.slug}:${route.query.schemeId ?? 'new'}:${route.query.selectionId ?? 'new'}`" :template="template" />
</template>
