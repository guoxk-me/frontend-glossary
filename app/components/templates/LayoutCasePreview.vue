<script setup lang="ts">
import type { LayoutParameters, RegionChoice, TemplateEntry } from '../../types/template'
import { computed, useId } from 'vue'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { Button } from '../ui/button'
import { Field, FieldLabel } from '../ui/field'
import { Slider } from '../ui/slider'
import { Switch } from '../ui/switch'
import CustomerManagementDemo from './CustomerManagementDemo.vue'
import TemplateFullscreenPreview from './TemplateFullscreenPreview.vue'
import TemplatePreview from './TemplatePreview.vue'

const props = defineProps<{ page: TemplateEntry['pages'][number], title: string, choices: RegionChoice[], isOnline: boolean }>()
const emit = defineEmits<{ change: [choices: RegionChoice[]] }>()
const { text } = useGlossaryLocale()
const id = useId()
const sidebarRegion = computed(() => props.page.regions.find(region => region.parameterProfile === 'sidebar'))
const sidebarChoice = computed(() => props.choices.find(choice => choice.regionId === sidebarRegion.value?.id))
const canAdjustSidebar = computed(() => !!sidebarChoice.value?.isSelected && sidebarChoice.value.aspects.includes('layout'))
const parameters = computed<LayoutParameters>(() => sidebarChoice.value?.parameters ?? { width: 220, collapsed: false })
function changeParameters(patch: Partial<LayoutParameters>): void {
  if (!canAdjustSidebar.value || !sidebarChoice.value)
    return
  // AI modified: one choice owns both preview parameters and the persisted requirement snapshot.
  emit('change', props.choices.map(choice => choice.regionId === sidebarRegion.value?.id
    ? {
        ...choice,
        parameters: {
          ...parameters.value,
          ...patch,
        },
      }
    : choice))
}
</script>

<template>
  <section class="layout-case-preview" :aria-labelledby="`${id}-heading`">
    <header class="preview-heading">
      <h2 :id="`${id}-heading`">
        {{ text('布局预览与参数') }}
      </h2>
      <TemplateFullscreenPreview :src="page.preview" :title="title" :demo="page.demo" :parameters="parameters" :disabled="!page.demo && !isOnline" />
    </header>
    <p class="preview-note">
      {{ text('明确参数会改变预览；自由文字仅记录为待实现要求。') }}
    </p>
    <div v-if="page.demo === 'customer-management' && sidebarRegion" class="layout-parameter-controls">
      <Field>
        <FieldLabel :for="`${id}-width`">
          {{ text('侧栏宽度') }} · {{ parameters.width }} px
        </FieldLabel>
        <Slider :id="`${id}-width`" :min="180" :max="300" :step="10" :model-value="[parameters.width]" :disabled="!canAdjustSidebar" :aria-label="text('侧栏宽度')" @update:model-value="changeParameters({ width: $event?.[0] ?? parameters.width })" />
      </Field>
      <Field>
        <FieldLabel :for="`${id}-collapsed`">
          {{ text('桌面端默认收起侧栏') }}
        </FieldLabel>
        <Switch :id="`${id}-collapsed`" :model-value="parameters.collapsed" :disabled="!canAdjustSidebar" :aria-label="text('桌面端默认收起侧栏')" @update:model-value="changeParameters({ collapsed: $event })" />
      </Field>
      <Button variant="outline" size="sm" :disabled="!canAdjustSidebar" @click="changeParameters({ width: 220, collapsed: false })">
        {{ text('恢复默认') }}
      </Button>
      <p v-if="!canAdjustSidebar" class="preview-note parameter-help">
        {{ text('选择侧栏区域并采用布局特征后，可将参数加入需求。') }}
      </p>
    </div>
    <!-- AI modified: parameter changes are visible in the full case, not a second unrelated layout demo. -->
    <div v-if="page.demo === 'customer-management'" class="live-layout-case">
      <CustomerManagementDemo :sidebar-width="parameters.width" :sidebar-collapsed="parameters.collapsed" />
    </div>
    <TemplatePreview v-else :src="page.thumbnail" :title="title" />
    <p class="preview-note">
      {{ text('演示中的临时操作不修改需求；取消区域只改变采用范围。窄屏通过菜单按钮查看侧栏。') }}
    </p>
  </section>
</template>

<style scoped>
.layout-case-preview { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.preview-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.preview-heading h2 { font-size: 20px; font-weight: 600; }
.preview-note { color: var(--muted-foreground); font-size: 12px; line-height: 1.8; }
.layout-parameter-controls { display: grid; grid-template-columns: minmax(160px,1fr) minmax(140px,1fr) auto; align-items: center; gap: 24px; padding: 20px; border: 1px solid var(--border); border-radius: 8px; }
.parameter-help { grid-column: 1 / -1; }
.live-layout-case { height: 560px; overflow: hidden; border: 1px solid var(--border); border-radius: 8px; }
@media(max-width:640px) { .layout-parameter-controls { grid-template-columns: 1fr; gap: 20px; }.live-layout-case { height: 480px; } }
</style>
