<script setup lang="ts">
import type { DemoParameters, Term } from '../types/glossary'
import { computed, useId } from 'vue'
import { useGlossaryLocale } from '../composables/use-glossary-locale'
import { parameterProfile } from '../lib/glossary'
import { layoutDefaults, layoutNumberFields, layoutNumberSettings } from '../lib/layout-parameters'
import SidebarSettings from './demos/sidebar/SidebarSettings.vue'
import { Field, FieldDescription, FieldGroup, FieldLabel } from './ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Slider } from './ui/slider'
import { Switch } from './ui/switch'

const props = defineProps<{ term: Term, parameters: DemoParameters }>()

const emit = defineEmits<{ change: [parameters: DemoParameters] }>()

const { text } = useGlossaryLocale()

// AI modified: shadcn controls emit typed values without depending on native select events.
const profile = computed(() => parameterProfile(props.term))
const id = useId()
const numericFields = computed(() => layoutNumberFields[profile.value] ?? [])
const defaults = computed(() => layoutDefaults[profile.value] ?? {})
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
</script>

<template>
  <FieldGroup v-if="profile !== 'none'" class="parameter-grid">
    <template v-if="profile === 'sidebar'">
      <Field>
        <FieldLabel :for="`${id}-width`">
          {{ text('侧栏宽度') }} <span>{{ parameters.width }} px</span>
        </FieldLabel>
        <Slider :id="`${id}-width`" :min="180" :max="300" :step="10" :model-value="[parameters.width]" :aria-label="text('侧栏宽度')" @update:model-value="change({ width: $event?.[0] ?? parameters.width })" />
        <FieldDescription>{{ text('展开时的目标宽度') }}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>{{ text('默认状态') }}</FieldLabel>
        <div class="flex items-center gap-3">
          <Switch :id="`${id}-collapsed`" :model-value="parameters.collapsed" :aria-label="text('默认状态')" @update:model-value="change({ collapsed: $event })" /><FieldLabel :for="`${id}-collapsed`">
            {{ parameters.collapsed ? text('已收起 · 点击展开') : text('已展开 · 点击收起') }}
          </FieldLabel>
        </div>
      </Field>
      <SidebarSettings :parameters="parameters" @change="emit('change', $event)" />
    </template>
    <!-- AI modified: split panes share one saved proportion with their direct resize handle. -->
    <template v-else-if="profile === 'split-pane'">
      <Field>
        <FieldLabel :for="`${id}-split-ratio`">
          {{ text('左侧区域占比') }} <span>{{ parameters.splitRatio ?? 45 }}%</span>
        </FieldLabel>
        <Slider :id="`${id}-split-ratio`" :min="30" :max="65" :step="1" :model-value="[parameters.splitRatio ?? 45]" :aria-label="text('左侧区域占比')" @update:model-value="change({ splitRatio: $event?.[0] ?? parameters.splitRatio ?? 45 })" />
        <FieldDescription>{{ text('右侧使用剩余空间，可直接拖动预览中的分隔线。') }}</FieldDescription>
      </Field>
    </template>
    <!-- AI modified: the six additional layouts expose the same saved settings as their preview handles. -->
    <template v-else-if="numericFields.length">
      <Field v-if="profile === 'top-nav'">
        <FieldLabel>{{ text('内容宽度模式') }}</FieldLabel>
        <Select :model-value="parameters.contentWidthMode ?? 'fluid'" @update:model-value="change({ contentWidthMode: $event === 'contained' ? 'contained' : 'fluid' })">
          <SelectTrigger :aria-label="text('内容宽度模式')">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="fluid">
                {{ text('通栏') }}
              </SelectItem><SelectItem value="contained">
                {{ text('居中限宽') }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field v-for="field in numericFields" :key="field">
        <FieldLabel :for="`${id}-${field}`">
          {{ text(layoutNumberSettings[field].label) }} <span>{{ parameters[field] ?? defaults[field] }} {{ layoutNumberSettings[field].unit }}</span>
        </FieldLabel>
        <Slider :id="`${id}-${field}`" :model-value="[parameters[field] ?? defaults[field] ?? layoutNumberSettings[field].min]" :min="layoutNumberSettings[field].min" :max="layoutNumberSettings[field].max" :step="layoutNumberSettings[field].step" :aria-label="text(layoutNumberSettings[field].label)" :disabled="field === 'contentMaxWidth' && (parameters.contentWidthMode ?? 'fluid') === 'fluid'" @update:model-value="change({ [field]: $event?.[0] ?? parameters[field] ?? defaults[field] })" />
        <FieldDescription v-if="field === 'contentMaxWidth'">
          {{ text('选择居中限宽后生效，也可以直接拖动预览的正文边界。') }}
        </FieldDescription>
      </Field>
      <Field v-if="profile === 'top-nav'">
        <FieldLabel :for="`${id}-sticky`">
          {{ text('导航固定顶部') }}
        </FieldLabel>
        <Switch :id="`${id}-sticky`" :model-value="parameters.navSticky ?? false" :aria-label="text('导航固定顶部')" @update:model-value="change({ navSticky: $event })" />
      </Field>
      <Field v-if="profile === 'master-detail'">
        <FieldLabel>{{ text('列表位置') }}</FieldLabel>
        <Select :model-value="parameters.masterPosition ?? 'left'" @update:model-value="change({ masterPosition: $event === 'right' ? 'right' : 'left' })">
          <SelectTrigger :aria-label="text('列表位置')">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="left">
                {{ text('左侧') }}
              </SelectItem><SelectItem value="right">
                {{ text('右侧') }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </template>
    <template v-else>
      <Field>
        <FieldLabel :for="`${id}-duration`">
          {{ text('动画时长') }} <span>{{ parameters.duration }} ms</span>
        </FieldLabel>
        <Slider :id="`${id}-duration`" :min="80" :max="1600" :step="40" :model-value="[parameters.duration]" :aria-label="text('动画时长')" @update:model-value="change({ duration: $event?.[0] ?? parameters.duration })" />
      </Field>
      <Field>
        <FieldLabel :for="`${id}-easing`">
          {{ text('缓动曲线') }}
        </FieldLabel>
        <Select :model-value="parameters.easing" @update:model-value="change({ easing: $event as DemoParameters['easing'] })">
          <SelectTrigger :id="`${id}-easing`">
            <SelectValue />
          </SelectTrigger><SelectContent>
            <SelectGroup>
              <SelectItem value="ease-out">
                {{ text('ease-out · 先快后慢') }}
              </SelectItem>
              <SelectItem value="ease-in-out">
                {{ text('ease-in-out · 两端平缓') }}
              </SelectItem>
              <SelectItem value="linear">
                {{ text('linear · 匀速') }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Field v-if="term.demo === 'slide' || profile === 'drawer'">
        <FieldLabel :for="`${id}-direction`">
          {{ text('进入方向') }}
        </FieldLabel>
        <Select :model-value="parameters.direction" @update:model-value="change({ direction: $event as DemoParameters['direction'] })">
          <SelectTrigger :id="`${id}-direction`">
            <SelectValue />
          </SelectTrigger><SelectContent>
            <SelectGroup>
              <SelectItem value="right">
                {{ text('从右侧进入') }}
              </SelectItem>
              <SelectItem value="left">
                {{ text('从左侧进入') }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    </template>
  </FieldGroup>
</template>
