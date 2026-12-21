<script setup lang="ts">
import type { DemoParameters } from '../../../types/glossary'
import { useId } from 'vue'
import { useGlossaryLocale } from '../../../composables/use-glossary-locale'
import { sidebarOptions } from '../../../lib/sidebar-demo'
import { Field, FieldGroup, FieldLabel } from '../../ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { Slider } from '../../ui/slider'
import { Switch } from '../../ui/switch'

const props = defineProps<{ parameters: DemoParameters, toolbar?: boolean }>()
const emit = defineEmits<{ change: [parameters: DemoParameters] }>()
const { text } = useGlossaryLocale()
const id = useId()
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
function choose(field: typeof sidebarOptions[number]['field'], selection: unknown): void {
  // AI modified: library control events retain the same declared-option validation as saved settings.
  if (typeof selection === 'string' && sidebarOptions.find(option => option.field === field)?.options.some(option => option.value === selection))
    change({ [field]: selection })
}
</script>

<template>
  <FieldGroup class="sidebar-settings" :class="{ toolbar }">
    <Field v-for="setting in sidebarOptions" :key="setting.field">
      <FieldLabel :for="`${id}-${setting.field}`">
        {{ text(setting.label) }}
      </FieldLabel>
      <Select :model-value="parameters[setting.field] ?? setting.fallback" @update:model-value="choose(setting.field, $event)">
        <SelectTrigger :id="`${id}-${setting.field}`" class="w-full" :aria-label="text(`${toolbar ? '预览：' : ''}${setting.label}`)">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem v-for="option in setting.options" :key="option.value" :value="option.value">
              {{ text(option.label) }}
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
    <Field orientation="horizontal">
      <Switch :id="`${id}-animation`" :model-value="parameters.sidebarAnimation ?? true" :aria-label="text(`${toolbar ? '预览：' : ''}展开收起动画`)" @update:model-value="change({ sidebarAnimation: $event })" />
      <FieldLabel :for="`${id}-animation`">
        {{ text('展开收起动画') }}
      </FieldLabel>
    </Field>
    <Field>
      <FieldLabel :for="`${id}-duration`">
        {{ text('侧栏动画时长') }} · {{ parameters.sidebarDuration ?? 200 }} ms
      </FieldLabel>
      <Slider :id="`${id}-duration`" :min="80" :max="600" :step="20" :model-value="[parameters.sidebarDuration ?? 200]" :disabled="parameters.sidebarAnimation === false" :aria-label="text(`${toolbar ? '预览：' : ''}侧栏动画时长`)" @update:model-value="change({ sidebarDuration: $event?.[0] ?? 200 })" />
    </Field>
  </FieldGroup>
</template>

<style scoped>
.sidebar-settings { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; grid-column: 1 / -1; width: 100%; }
.toolbar { gap: 12px; }
</style>
