<script setup lang="ts">
import type { RegionChoice, TemplateEntry } from '../../types/template'
import { computed, shallowRef, useId } from 'vue'
import { Icon } from '#components'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import { Label } from '../ui/label'
import TemplateRegionEditor from './TemplateRegionEditor.vue'

const props = defineProps<{ regions: TemplateEntry['pages'][number]['regions'], choices: RegionChoice[] }>()
const emit = defineEmits<{ change: [choices: RegionChoice[]] }>()
const { text, isEnglish } = useGlossaryLocale()
const id = useId()
const language = computed(() => isEnglish.value ? 'en' : 'zh')
// AI modified: start with the region overview; expand only the region the user chooses to edit.
const activeRegionId = shallowRef<string | null>(null)
const selectedCount = computed(() => props.choices.filter(choice => choice.isSelected).length)
const hasAllSelected = computed(() => props.regions.length > 0 && selectedCount.value === props.regions.length)
const regionChoices = computed(() => props.regions.flatMap((region, index) => {
  const choice = props.choices.find(choice => choice.regionId === region.id)
  return choice
    ? [
        {
          region,
          choice,
          number: String(index + 1).padStart(2, '0'),
        },
      ]
    : []
}))

function changeChoice(choice: RegionChoice): void {
  emit('change', props.choices.map(current => current.regionId === choice.regionId
    ? choice
    : current))
}
function selectRegion(choice: RegionChoice): void {
  // AI modified: open the selected region in place so adjustments never target a different region.
  const isSelected = !choice.isSelected
  if (isSelected || activeRegionId.value === choice.regionId)
    activeRegionId.value = isSelected ? choice.regionId : null
  changeChoice({ ...choice, isSelected })
}
function toggleAllRegions(): void {
  const isSelected = !hasAllSelected.value
  // AI modified: changing selection keeps each region's text and feature exclusions for reselection.
  emit('change', props.choices.map(choice => ({ ...choice, isSelected })))
  activeRegionId.value = null
}
</script>

<template>
  <section id="template-style-editor" class="template-regions" aria-labelledby="region-heading">
    <header class="region-heading">
      <h2 id="region-heading">
        {{ text('区域拆解') }}
      </h2>
      <Button variant="outline" size="sm" :disabled="!regions.length" @click="toggleAllRegions">
        {{ text(hasAllSelected ? '取消全选' : '全部选择') }}
      </Button>
    </header>
    <p class="region-help">
      {{ text('勾选需要的区域，就地展开调整；取消选择会保留已填写的内容。') }}
    </p>
    <p class="region-count" role="status">
      {{ selectedCount }} / {{ regions.length }} {{ text('个区域') }}
    </p>
    <article v-for="{ region, choice, number } in regionChoices" :key="region.id" class="template-region" :class="{ 'region-selected': choice.isSelected }">
      <div class="region-row">
        <!-- AI modified: Checkbox owns checked state while the associated label keeps the whole row clickable. -->
        <Checkbox :id="`${id}-${region.id}`" class="mt-1" :model-value="choice.isSelected" :aria-label="region.title[language]" @update:model-value="selectRegion(choice)" />
        <Label :for="`${id}-${region.id}`" class="region-label">
          <span class="region-number">{{ number }}</span>
          <span class="region-copy">
            <strong>{{ region.title[language] }}</strong>
            <small v-if="!isEnglish">{{ region.title.en }}</small>
            <span>{{ region.relation[language] }}</span>
            <small v-if="choice.adjustments.trim() || choice.aspects.length !== region.features.length" class="region-customized">{{ text('已自定义要求') }}</small>
          </span>
        </Label>
        <Button v-if="choice.isSelected" variant="ghost" size="sm" :aria-label="`${text(activeRegionId === region.id ? '收起' : '调整')}: ${region.title[language]}`" :aria-expanded="activeRegionId === region.id" :aria-controls="`region-editor-${region.id}`" @click="activeRegionId = activeRegionId === region.id ? null : region.id">
          {{ text(activeRegionId === region.id ? '收起' : '调整') }}<Icon :name="activeRegionId === region.id ? 'lucide:chevron-up' : 'lucide:chevron-down'" />
        </Button>
      </div>
      <div v-if="choice.isSelected" :id="`region-editor-${region.id}`" :hidden="activeRegionId !== region.id" class="region-adjustments">
        <TemplateRegionEditor v-if="activeRegionId === region.id" :region="region" :choice="choice" @change="changeChoice" />
      </div>
    </article>
    <p v-if="!selectedCount" class="region-help">
      {{ text('请至少选择一个区域。') }}
    </p>
  </section>
</template>

<style scoped>
.template-regions { scroll-margin-top: 90px; }
.region-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.region-heading h2 { font-size: 20px; font-weight: 600; }
.region-help { font-size: 13px; line-height: 1.8; color: var(--muted-foreground); margin: 14px 0; }
.region-count { font-size: 12px; color: var(--muted-foreground); margin-bottom: 12px; }
.template-region { border: 1px solid var(--border); border-radius: 8px; margin-top: 10px; overflow: hidden; }
.region-selected { border-color: color-mix(in srgb, var(--selection-foreground) 35%, var(--border)); }
.region-row { display: flex; align-items: start; gap: 8px; padding: 14px; }
.region-label { display: flex; flex: 1; min-width: 0; gap: 10px; align-items: start; cursor: pointer; }
.region-number { padding: 4px 6px; border-radius: 4px; background: var(--muted); font-size: 11px; }
.region-selected .region-number { background: var(--selection); color: var(--selection-foreground); }
.region-copy { display: flex; flex-direction: column; gap: 5px; min-width: 0; font-size: 14px; }
.region-copy small, .region-copy > span { font-size: 12px; line-height: 1.7; color: var(--muted-foreground); }
.region-copy .region-customized { color: var(--selection-foreground); }
.region-adjustments { border-top: 1px solid var(--border); padding: 20px; }
@media(max-width:1150px) { .template-regions { scroll-margin-top: 145px; } }
@media(max-width:540px) { .region-number { display: none; }.region-row { padding: 12px; }.region-adjustments { padding: 16px; }.template-regions :deep([data-slot="button"]) { min-height: 44px; } }
</style>
