<script setup lang="ts">
import type { DemoParameters } from '../../types/glossary'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { layoutNumberSettings } from '../../lib/layout-parameters'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import LayoutResizeHandle from './LayoutResizeHandle.vue'

const props = defineProps<{ parameters: DemoParameters, compact?: boolean }>()
const emit = defineEmits<{ change: [parameters: DemoParameters] }>()
const { text } = useGlossaryLocale()
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
</script>

<template>
  <div class="sticky-sample">
    <!-- AI modified: stick the real table heading, not a toolbar, within an independently resizable viewport. -->
    <div class="table-viewport" :style="{ height: `${compact ? 230 : parameters.tableHeight ?? 260}px` }">
      <Table container-class="overflow-visible" class="border-separate border-spacing-0">
        <TableHeader class="sticky top-0 bg-muted" :style="{ top: `${compact ? 0 : parameters.stickyOffset ?? 0}px` }">
          <TableRow><TableHead>{{ text('最近项目') }}</TableHead><TableHead>{{ text('状态') }}</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="n in compact ? 6 : 24" :key="n">
            <TableCell>{{ [text('官网改版'), text('订单管理系统'), text('数据可视化')][(n - 1) % 3] }} {{ n }}</TableCell><TableCell>{{ text(n % 2 ? '进行中' : '已完成') }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
    <LayoutResizeHandle v-if="!compact" class="offset-marker" axis="y" :style="{ top: `${parameters.stickyOffset ?? 0}px` }" :value="parameters.stickyOffset ?? 0" v-bind="layoutNumberSettings.stickyOffset" :label="text('表头吸顶偏移')" @change="change({ stickyOffset: $event })" />
    <LayoutResizeHandle v-if="!compact" axis="y" :value="parameters.tableHeight ?? 260" v-bind="layoutNumberSettings.tableHeight" :label="text('表格滚动区域高度')" @change="change({ tableHeight: $event })" />
  </div>
</template>

<style scoped>
.sticky-sample { position: relative; padding-right: 20px; }
.table-viewport { overflow: auto; border: 1px solid var(--border); border-radius: 8px; }
.offset-marker { position: absolute; right: 0; width: 20px !important; border-top: 2px solid var(--primary); }
.offset-marker::before { content: ''; position: absolute; right: 20px; top: -2px; width: 24px; border-top: 2px dashed var(--primary); pointer-events: none; }
</style>
