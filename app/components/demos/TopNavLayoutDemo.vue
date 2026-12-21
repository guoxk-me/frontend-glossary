<script setup lang="ts">
import type { DemoParameters } from '../../types/glossary'
import { useElementSize } from '@vueuse/core'
import { computed, shallowRef, useTemplateRef } from 'vue'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { layoutNumberSettings } from '../../lib/layout-parameters'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Toggle } from '../ui/toggle'
import LayoutResizeHandle from './LayoutResizeHandle.vue'

const props = defineProps<{ parameters: DemoParameters, compact?: boolean }>()
const emit = defineEmits<{ change: [parameters: DemoParameters] }>()
const { text } = useGlossaryLocale()
const viewport = useTemplateRef<HTMLElement>('viewport')
const { width } = useElementSize(viewport)
const selected = shallowRef(0)
const scale = computed(() => Math.min(0.65, (width.value || 640) / 1440))
const isContained = computed(() => props.parameters.contentWidthMode === 'contained')
const contentWidth = computed(() => isContained.value
  ? props.parameters.contentMaxWidth ?? 1120
  : 1440)
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
</script>

<template>
  <div v-if="!compact" class="preview-controls">
    <Toggle variant="outline" size="sm" :model-value="parameters.navSticky ?? false" @update:model-value="change({ navSticky: $event })">
      {{ text('导航固定顶部') }}
    </Toggle>
    <Toggle variant="outline" size="sm" :model-value="isContained" @update:model-value="change({ contentWidthMode: $event ? 'contained' : 'fluid' })">
      {{ text('居中限宽') }}
    </Toggle>
  </div>
  <!-- AI modified: tabs provide one active destination and keyboard navigation inside the sample. -->
  <Tabs v-model="selected" class="top-nav-tabs">
    <div ref="viewport" class="top-nav-viewport mini-admin">
      <!-- AI modified: navigation sticks within the sample page, so scrolling demonstrates the saved behavior. -->
      <nav class="sample-nav" :class="{ pinned: parameters.navSticky }" :style="{ height: `${compact ? 36 : parameters.navHeight ?? 64}px` }" :aria-label="text('演示导航')">
        <strong>Workspace</strong>
        <TabsList>
          <TabsTrigger v-for="(title, index) in ['概览', '项目', '团队']" :key="title" type="button" :value="index">
            {{ text(title) }}
          </TabsTrigger>
        </TabsList>
        <LayoutResizeHandle v-if="!compact" class="nav-bottom" axis="y" :value="parameters.navHeight ?? 64" v-bind="layoutNumberSettings.navHeight" :label="text('导航栏高度')" @change="change({ navHeight: $event })" />
      </nav>
      <TabsContent :value="selected" class="sample-content" :style="{ width: isContained && !compact ? `${contentWidth * scale}px` : '100%' }">
        <template v-if="!compact">
          <LayoutResizeHandle class="content-left" :direction="-1" :pixels-per-unit="scale / 2" :value="contentWidth" v-bind="layoutNumberSettings.contentMaxWidth" :label="text('内容左边界')" @change="change({ contentWidthMode: 'contained', contentMaxWidth: $event })" />
          <LayoutResizeHandle class="content-right" :pixels-per-unit="scale / 2" :value="contentWidth" v-bind="layoutNumberSettings.contentMaxWidth" :label="text('内容右边界')" @change="change({ contentWidthMode: 'contained', contentMaxWidth: $event })" />
        </template>
        <h4>{{ [text('工作台'), text('项目管理'), text('团队成员')][selected] }}</h4>
        <div v-for="n in compact ? 3 : 14" :key="n" class="sample-row">
          <span>{{ text('项目管理') }} {{ n }}</span><span>{{ text(n % 2 ? '进行中' : '已完成') }}</span>
        </div>
      </TabsContent>
    </div>
  </Tabs>
</template>

<style scoped>
.preview-controls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.top-nav-viewport { height: 320px; overflow: auto; }
.sample-nav { position: relative; display: flex; align-items: center; gap: 14px; padding: 0 16px 12px; background: var(--background); border-bottom: 1px solid var(--border); font-size: 11px; z-index: 3; }
.sample-nav.pinned { position: sticky; top: 0; }
.nav-bottom { position: absolute; left: 0; bottom: 0; }
.sample-content { position: relative; max-width: 100%; margin: 0 auto; padding: 20px 22px; }
.sample-content h4 { font-size: 12px; font-weight: 600; margin-bottom: 12px; }
.sample-row { min-height: 44px; display: flex; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--border); font-size: 10px; }
.content-left, .content-right { position: absolute; width: 14px; top: 12px; height: 100px; border: 1px dashed var(--border); }
.content-left { left: 0; } .content-right { right: 0; }
@media (max-width: 540px) { .sample-nav { gap: 8px; padding-left: 8px; padding-right: 8px; } }
</style>
