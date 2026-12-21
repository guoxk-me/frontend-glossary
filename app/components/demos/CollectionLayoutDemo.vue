<script setup lang="ts">
import type { DemoParameters } from '../../types/glossary'
import { computed } from 'vue'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { layoutNumberSettings } from '../../lib/layout-parameters'
import LayoutResizeHandle from './LayoutResizeHandle.vue'

const props = defineProps<{ kind: string, parameters: DemoParameters, compact?: boolean }>()
const emit = defineEmits<{ change: [parameters: DemoParameters] }>()
const { text } = useGlossaryLocale()
const widthField = computed(() => props.kind === 'masonry'
  ? 'columnWidth'
  : 'cardMinWidth')
const cardWidth = computed(() => props.parameters[widthField.value] ?? (props.kind === 'masonry'
  ? 220
  : 240))
const gap = computed(() => props.parameters.collectionGap ?? 16)
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
</script>

<template>
  <div class="demo-board-title">
    {{ text('项目概览') }} <span>{{ text('项目管理') }}</span>
  </div>
  <div class="collection-viewport">
    <!-- AI modified: responsive columns retain masonry's vertical reading order instead of reordering cards. -->
    <div class="mini-card-grid" :class="{ masonry: kind === 'masonry', adjustable: !compact }" :style="{ '--card-width': `${cardWidth}px`, '--collection-gap': `${gap}px` }">
      <div v-for="(title, index) in ['数据分析', '设计系统', '工作空间', '项目管理', '营销页面', '内容中心']" :key="title" class="mini-project" :style="kind === 'masonry' ? { minHeight: `${[140, 190, 120, 160, 130, 180][index]}px` } : {}">
        <span class="project-symbol">{{ ['◒', '◫', '✳', '◇', '◐', '▦'][index] }}</span>
        <strong>{{ text(title) }}</strong>
        <span class="tiny-muted">{{ text('最近更新 · 今天') }}</span>
        <div class="mini-line" />
        <template v-if="!compact && index === 0">
          <LayoutResizeHandle class="card-edge" :value="cardWidth" v-bind="layoutNumberSettings[widthField]" :label="text(layoutNumberSettings[widthField].label)" @change="change({ [widthField]: $event })" />
          <LayoutResizeHandle class="gap-edge" axis="y" :value="gap" v-bind="layoutNumberSettings.collectionGap" :label="text('统一间距')" @change="change({ collectionGap: $event })" />
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.collection-viewport { max-height: 450px; overflow: auto; padding: 2px; }
.mini-card-grid.adjustable { grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--card-width)), 1fr)); gap: var(--collection-gap); }
.mini-card-grid.masonry.adjustable { display: block; column-count: auto; column-width: var(--card-width); column-gap: var(--collection-gap); }
.masonry.adjustable .mini-project { margin-bottom: var(--collection-gap); break-inside: avoid; }
.mini-project { position: relative; min-width: 0; }
.adjustable .mini-project { padding-right: 24px; padding-bottom: 24px; }
.card-edge { position: absolute; right: 0; top: 0; bottom: 14px; width: 16px; border-radius: 0 8px 0 0; }
.gap-edge { position: absolute; bottom: 0; left: 0; border-radius: 0 0 8px 8px; }
</style>
