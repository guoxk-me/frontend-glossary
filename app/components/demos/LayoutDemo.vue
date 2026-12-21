<script setup lang="ts">
import type { DemoParameters } from '../../types/glossary'
import { useElementSize } from '@vueuse/core'
import { computed, shallowRef, useId, useTemplateRef } from 'vue'
import { Icon } from '#components'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { layoutNumberSettings } from '../../lib/layout-parameters'
import { Button } from '../ui/button'
import CollectionLayoutDemo from './CollectionLayoutDemo.vue'
import LayoutResizeHandle from './LayoutResizeHandle.vue'
import SidebarDemo from './sidebar/SidebarDemo.vue'
import StickyHeaderLayoutDemo from './StickyHeaderLayoutDemo.vue'
import TopNavLayoutDemo from './TopNavLayoutDemo.vue'

const props = defineProps<{ kind: string, parameters: DemoParameters, compact?: boolean }>()

const emit = defineEmits<{ change: [parameters: DemoParameters] }>()
const { text } = useGlossaryLocale()

const selected = shallowRef(0)
const id = useId()
const body = useTemplateRef<HTMLElement>('body')
const { width: bodyWidth } = useElementSize(body)
// AI modified: parameter state belongs to the parent; only sample selection stays local.
const splitRatio = computed(() => props.parameters.splitRatio ?? 45)
const sidebarScale = computed(() => Math.min(0.65, (bodyWidth.value || 488) * 0.4 / 300))
const sidebarWidth = computed(() => props.compact
  ? 74
  : props.parameters.width * (props.kind === 'sidebar'
    ? sidebarScale.value
    : 0.65))
const masterRatio = computed(() => props.parameters.masterRatio ?? 38)
const isMasterRight = computed(() => props.kind === 'master-detail' && props.parameters.masterPosition === 'right')
// AI modified: scale both rails together to preserve a readable center even at their maximum widths.
const railScale = computed(() => Math.min(0.55, (bodyWidth.value || 488) * 0.5 / 520))
const records = [
  {
    code: 'ORD-1001',
    customer: 'Acme Inc.',
    amount: '¥ 2,400',
    status: '进行中',
    product: '专业版订阅 × 1',
  },
  {
    code: 'ORD-1002',
    customer: 'North Studio',
    amount: '¥ 8,600',
    status: '已完成',
    product: '设计系统',
  },
  {
    code: 'ORD-1003',
    customer: 'Orbit Lab',
    amount: '¥ 1,280',
    status: '待处理',
    product: '数据看板',
  },
]
const record = computed(() => records[selected.value] ?? records[0]!)
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
</script>

<template>
  <SidebarDemo v-if="kind === 'sidebar' && !compact" :parameters="parameters" @change="emit('change', $event)" />
  <div v-else class="layout-demo" :class="[`layout-${kind}`, { compact }]">
    <CollectionLayoutDemo v-if="kind === 'card-grid' || kind === 'masonry'" :kind="kind" :parameters="parameters" :compact="compact" @change="emit('change', $event)" />
    <TopNavLayoutDemo v-else-if="kind === 'top-nav'" :parameters="parameters" :compact="compact" @change="emit('change', $event)" />
    <StickyHeaderLayoutDemo v-else-if="kind === 'sticky-header'" :parameters="parameters" :compact="compact" @change="emit('change', $event)" />
    <template v-else>
      <Button v-if="kind === 'master-detail' && !compact" class="position-toggle" variant="outline" size="sm" :aria-pressed="isMasterRight" @click="change({ masterPosition: isMasterRight ? 'left' : 'right' })">
        {{ text('交换列表位置') }}
      </Button>
      <div class="mini-admin" :class="{ 'with-top': ['sidebar', 'top-nav', 'holy-grail', 'sticky-header'].includes(kind) }">
        <div v-if="['sidebar', 'top-nav', 'holy-grail', 'sticky-header'].includes(kind)" class="mini-top">
          <strong>Workspace</strong>
          <span>{{ text('概览 项目 团队') }}</span>
          <i />
        </div>
        <div ref="body" class="mini-admin-body" :class="{ reversed: isMasterRight }">
          <aside v-if="!['top-nav', 'sticky-header', 'split-pane', 'master-detail'].includes(kind)" :id="`${id}-sidebar`" class="mini-sidebar" :style="{ width: kind === 'holy-grail' ? `${compact ? 60 : (parameters.leftRailWidth ?? 220) * railScale}px` : !parameters.collapsed ? `${sidebarWidth}px` : '40px' }">
            <div class="mini-logo">
              ◈ <b v-if="kind === 'holy-grail' || !parameters.collapsed">Acme Inc.</b>
            </div>
            <div v-for="(icon, index) in ['lucide:layout-dashboard', 'lucide:package', 'lucide:users', 'lucide:settings']" :key="index" :class="{ active: index === 0 }">
              <Icon :name="icon" :size="12" />
              <span v-if="kind === 'holy-grail' || !parameters.collapsed">{{ [text('工作台'), text('项目管理'), text('团队成员'), text('设置')][index] }}</span>
            </div>
          </aside>
          <div v-if="kind === 'split-pane' || kind === 'master-detail'" :id="`${id}-master`" class="mini-master" :style="{ width: `${kind === 'split-pane' ? splitRatio : masterRatio}%` }">
            <strong>{{ kind === 'split-pane' ? text('文件列表') : text('订单列表') }}</strong>
            <Button v-for="(title, index) in ['设计系统', '前端词典', '数据看板']" :key="title" variant="ghost" :class="{ selected: selected === index }" @click="selected = index">
              {{ text(title) }} <Icon name="lucide:chevron-right" :size="12" />
            </Button>
          </div>
          <LayoutResizeHandle v-if="!compact && kind === 'sidebar' && !parameters.collapsed" :value="parameters.width" :min="180" :max="300" :step="10" :pixels-per-unit="sidebarScale" :label="text('调整侧栏宽度')" :controls="`${id}-sidebar`" @change="change({ width: $event })" />
          <LayoutResizeHandle v-if="!compact && kind === 'split-pane'" :value="splitRatio" :min="30" :max="65" :step="1" unit="%" :pixels-per-unit="(bodyWidth || 488) / 100" :label="text('调整左右分栏比例')" :controls="`${id}-master`" @change="change({ splitRatio: $event })" />
          <LayoutResizeHandle v-if="!compact && kind === 'master-detail'" :value="masterRatio" v-bind="layoutNumberSettings.masterRatio" :direction="isMasterRight ? -1 : 1" :pixels-per-unit="(bodyWidth || 488) / 100" :label="text('列表区域占比')" :controls="`${id}-master`" @change="change({ masterRatio: $event })" />
          <LayoutResizeHandle v-if="!compact && kind === 'holy-grail'" :value="parameters.leftRailWidth ?? 220" v-bind="layoutNumberSettings.leftRailWidth" :pixels-per-unit="railScale" :label="text('左侧栏宽度')" :controls="`${id}-sidebar`" @change="change({ leftRailWidth: $event })" />
          <div class="mini-content" :class="{ 'scroll-demo': ['sidebar', 'sticky-header'].includes(kind) }">
            <header class="mini-content-header">
              <Button v-if="kind === 'sidebar' && !compact" variant="ghost" size="icon-sm" :aria-label="text('切换演示侧栏')" :aria-expanded="!parameters.collapsed" :aria-controls="`${id}-sidebar`" @click="change({ collapsed: !parameters.collapsed })">
                <Icon name="lucide:panel-left" :size="14" />
              </Button>
              <strong>{{ kind === 'master-detail' || kind === 'split-pane' ? [text('设计系统'), text('前端词典'), text('数据看板')][selected] : text('工作台') }}</strong>
              <span>{{ text('今天，星期二') }}</span>
            </header>
            <!-- AI modified: record selection changes sample details only, without updating saved layout settings. -->
            <dl v-if="kind === 'master-detail'" class="record-details">
              <dt>{{ text('订单编号') }}</dt><dd>{{ record.code }}</dd>
              <dt>{{ text('客户') }}</dt><dd>{{ record.customer }}</dd>
              <dt>{{ text('金额') }}</dt><dd>{{ record.amount }}</dd>
              <dt>{{ text('当前状态') }}</dt><dd>{{ text(record.status) }}</dd>
              <dt>{{ text('商品信息') }}</dt><dd>{{ text(record.product) }}</dd>
            </dl>
            <div v-else class="mini-stats">
              <div v-for="(stat, index) in ['总访问量', '活跃用户', '完成任务']" :key="stat">
                <span>{{ text(stat) }}</span>
                <b>{{ ['12,480', '1,286', '86'][index] }}</b>
                <small>↗ {{ [12.8, 8.2, 16][index] }}%</small>
              </div>
            </div>
            <div v-if="kind !== 'master-detail'" class="mini-table">
              <div class="mini-table-heading">
                {{ text('最近项目') }} <span>{{ text('状态') }}</span>
              </div>
              <div v-for="n in ['sidebar', 'sticky-header'].includes(kind) ? 12 : 3" :key="n" class="mini-row">
                <span class="mini-avatar" />
                <span>{{ [text('官网改版'), text('订单管理系统'), text('数据可视化')][(n - 1) % 3] }}</span>
                <em>{{ n % 2 ? text('进行中') : text('已完成') }}</em>
              </div>
            </div>
          </div>
          <LayoutResizeHandle v-if="!compact && kind === 'holy-grail'" :value="parameters.rightRailWidth ?? 180" v-bind="layoutNumberSettings.rightRailWidth" :direction="-1" :pixels-per-unit="railScale" :label="text('右侧栏宽度')" :controls="`${id}-right`" @change="change({ rightRailWidth: $event })" />
          <aside v-if="kind === 'holy-grail'" :id="`${id}-right`" class="mini-right" :style="{ width: `${compact ? 35 : (parameters.rightRailWidth ?? 180) * railScale}px` }">
            <strong>{{ text('动态') }}</strong>
            <div v-for="n in 4" :key="n" class="mini-line" />
          </aside>
        </div>
        <div v-if="kind === 'holy-grail'" class="mini-bottom">
          {{ text('© Workspace · 帮助中心') }}
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* AI modified: proportional previews retain measurable drag ranges without clipping the content on narrow screens. */
.layout-sidebar:not(.compact) .mini-sidebar, .layout-holy-grail:not(.compact) .mini-sidebar { max-width: none; transition: none; }
.reversed { flex-direction: row-reverse; }
.position-toggle { align-self: flex-start; margin-bottom: 12px; }
.record-details { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); gap: 12px 8px; font-size: 11px; }
.record-details dt { color: var(--muted-foreground); }
.record-details dd { overflow-wrap: anywhere; }
.mini-master { min-width: 0; }
.mini-master button { white-space: normal; text-align: left; }
.layout-holy-grail .mini-stats { grid-template-columns: 1fr; }
.layout-holy-grail .mini-content-header > span { display: none; }
.layout-holy-grail .mini-row { flex-wrap: wrap; }
.layout-holy-grail .mini-sidebar, .layout-holy-grail .mini-right { overflow-wrap: anywhere; }
.layout-holy-grail .mini-content { overflow: hidden; }
</style>
