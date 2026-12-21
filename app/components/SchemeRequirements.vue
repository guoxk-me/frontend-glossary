<script setup lang="ts">
import type { PageRules, Scheme, Term } from '../types/glossary'
import { computed, useId } from 'vue'
import { useGlossaryLocale } from '../composables/use-glossary-locale'
import { reviewSchemeRequirements } from '../lib/schemes'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Checkbox } from './ui/checkbox'
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from './ui/field'
import { Textarea } from './ui/textarea'

const props = defineProps<{ scheme: Scheme, terms: Term[] }>()
const emit = defineEmits<{ change: [requirements: string], rulesChange: [rules: PageRules] }>()
const { text } = useGlossaryLocale()
const id = useId()
// AI modified: derive review guidance without treating filled text as proof that every decision is resolved.
const questions = computed(() => reviewSchemeRequirements(props.scheme, props.terms))
// AI modified: keep inactive selections editable, but never infer rules from authored prose.
const hasTabs = computed(() => props.scheme.choices.some(choice => choice.termSlug === 'tabs') || !!props.scheme.pageRules?.tabActivation)
const hasOverlays = computed(() => props.scheme.choices.some(choice => [
  'modal',
  'popover',
  'tooltip',
  'drawer',
].includes(choice.termSlug)) || !!props.scheme.pageRules?.overlayPolicy)
function chooseRule(rule: keyof PageRules, isEnabled: boolean): void {
  const rules = { ...props.scheme.pageRules }
  if (!isEnabled)
    delete rules[rule]
  else if (rule === 'tabActivation')
    rules.tabActivation = 'manual'
  else rules.overlayPolicy = 'coordinated'
  emit('rulesChange', rules)
}
</script>

<template>
  <Card class="mb-6" data-scheme-requirements>
    <CardHeader>
      <CardTitle><h2>{{ text('生成前检查') }}</h2></CardTitle>
      <CardDescription>{{ text('按已选效果检查下列问题。不适用的可注明；填写后仍需自行核对，不会自动判定完整。') }}</CardDescription>
    </CardHeader>
    <CardContent>
      <FieldSet v-if="hasTabs || hasOverlays" class="mb-6">
        <FieldLegend>{{ text('页面交互规则') }}</FieldLegend>
        <FieldDescription>{{ text('勾选后替换对应词条的通用行为，重新生成及切换语言时保留；仅作用于本方案已选词条。取消勾选恢复通用描述，请同步核对补充文字。') }}</FieldDescription>
        <FieldGroup>
          <Field v-if="hasTabs" orientation="horizontal">
            <Checkbox :id="`${id}-manual-tabs`" data-page-rule="tabs" :model-value="scheme.pageRules?.tabActivation === 'manual'" :aria-describedby="`${id}-tabs-help`" @update:model-value="chooseRule('tabActivation', $event === true)" />
            <FieldContent>
              <FieldLabel :for="`${id}-manual-tabs`">
                {{ text('标签统一手动激活') }}
              </FieldLabel>
              <FieldDescription :id="`${id}-tabs-help`">
                {{ text('方向键只移动焦点；Enter、空格或点击才激活，缓存与加载内容采用同一规则。') }}
              </FieldDescription>
            </FieldContent>
          </Field>
          <Field v-if="hasOverlays" orientation="horizontal">
            <Checkbox :id="`${id}-overlays`" data-page-rule="overlays" :model-value="scheme.pageRules?.overlayPolicy === 'coordinated'" :aria-describedby="`${id}-overlays-help`" @update:model-value="chooseRule('overlayPolicy', $event === true)" />
            <FieldContent>
              <FieldLabel :for="`${id}-overlays`">
                {{ text('协调浮层并存与 Escape 顺序') }}
              </FieldLabel>
              <FieldDescription :id="`${id}-overlays-help`">
                {{ text('模态独占；抽屉可与设置浮层或提示并存，设置浮层与提示互斥。Escape：模态 → 设置浮层 → 提示 → 焦点所在抽屉，一次一层。') }}
              </FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
      <ul v-if="questions.length" class="list-disc pl-5 mb-5 space-y-2 text-sm text-muted-foreground">
        <li v-for="question in questions" :key="question">
          {{ text(question) }}
        </li>
      </ul>
      <p v-else class="text-sm text-muted-foreground mb-4">
        {{ text('加入效果或案例后显示对应提示，也可以先写页面要求。') }}
      </p>
      <Field>
        <FieldLabel :for="id">
          {{ text('页面补充要求') }}
        </FieldLabel>
        <Textarea :id="id" :model-value="scheme.pageRequirements ?? ''" :aria-describedby="`${id}-help`" maxlength="10000" class="min-h-32 max-h-64 overflow-y-auto" :placeholder="text('例如：选择客户只更新主详情；点击跟进记录打开抽屉；切换客户时关闭抽屉。')" @update:model-value="emit('change', String($event))" />
        <FieldDescription :id="`${id}-help`">
          {{ text('填写内容随方案保存并加入生成结果，保持原文。问题提示不会写入正文；修改后若有手写正文，需重新生成并确认替换。') }}
        </FieldDescription>
      </Field>
      <p class="text-xs text-muted-foreground mt-2 text-right">
        {{ scheme.pageRequirements?.length ?? 0 }} / 10000
      </p>
    </CardContent>
  </Card>
</template>
