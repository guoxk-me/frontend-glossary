<script setup lang="ts">
import type { SidebarSession } from '../../../lib/sidebar-demo'
import type { DemoParameters } from '../../../types/glossary'
import { useElementSize } from '@vueuse/core'
import { computed, nextTick, onMounted, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { Icon } from '#components'
import { useGlossaryLocale } from '../../../composables/use-glossary-locale'
import { Button } from '../../ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '../../ui/dialog'
import LayoutResizeHandle from '../LayoutResizeHandle.vue'
import SidebarNavigation from './SidebarNavigation.vue'
import SidebarPages from './SidebarPages.vue'

const props = defineProps<{ parameters: DemoParameters, session: SidebarSession, viewport: 'auto' | 'desktop' | 'mobile' }>()
const emit = defineEmits<{ change: [parameters: DemoParameters], session: [patch: Partial<SidebarSession>] }>()
const { text } = useGlossaryLocale()
const id = useId()
let toggleElement: HTMLButtonElement | null = null
const canvas = useTemplateRef<HTMLElement>('canvas')
const page = useTemplateRef<HTMLElement>('page')
const main = useTemplateRef<HTMLElement>('main')
const side = useTemplateRef<HTMLElement>('side')
const { width } = useElementSize(canvas)
const isMobile = computed(() => props.viewport === 'mobile' || (props.viewport === 'auto' && width.value > 0 && width.value < 640))
const isDrawerOpen = shallowRef(false)
const isHovered = shallowRef(false)
const hasSidebarFocus = shallowRef(false)
const isPeeking = computed(() => props.parameters.collapsed && props.parameters.sidebarCollapseMode === 'hover' && (isHovered.value || hasSidebarFocus.value))
const isHidden = computed(() => props.parameters.collapsed && props.parameters.sidebarCollapseMode === 'hidden')
const isRail = computed(() => props.parameters.collapsed && !isPeeking.value)
const isRight = computed(() => props.parameters.sidebarPosition === 'right')
const isPageScroll = computed(() => props.parameters.sidebarScrollMode === 'page' && !isMobile.value)
const styles = computed(() => ({ '--rail-space': `${isMobile.value || isHidden.value
  ? 0
  : props.parameters.collapsed
    ? 56
    : props.parameters.width + 14}px`, '--open-width': `${props.parameters.width}px`, '--sidebar-duration': `${props.parameters.sidebarAnimation === false
  ? 0
  : props.parameters.sidebarDuration ?? 200}ms` }))
function change(patch: Partial<DemoParameters>): void {
  emit('change', {
    ...props.parameters,
    ...patch,
  })
}
function toggleNavigation(event: MouseEvent): void {
  // AI modified: keep the native event target for focus restoration after the library drawer closes.
  toggleElement = event.currentTarget instanceof HTMLButtonElement
    ? event.currentTarget
    : null
  if (!isMobile.value) {
    change({ collapsed: !props.parameters.collapsed })
    return
  }
  // AI modified: reveal the complete sample before modal focus locking, so phone users can reach every menu.
  const bounds = page.value?.getBoundingClientRect()
  if (bounds && (bounds.top < 80 || bounds.bottom > window.innerHeight - 12))
    page.value?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
  isDrawerOpen.value = true
}
function navigate(destination: string): void {
  // AI modified: navigation changes only the experience; desktop layout settings survive mobile drawer use.
  emit('session', {
    page: destination,
    contentQuery: '',
    projectStatus: 'all',
    selectedProject: null,
    mainScroll: 0,
    pageScroll: 0,
  })
  isDrawerOpen.value = false
  if (main.value)
    main.value.scrollTop = 0
  if (page.value)
    page.value.scrollTop = 0
}
function leaveSidebar(event: FocusEvent): void {
  hasSidebarFocus.value = event.relatedTarget instanceof Node && !!side.value?.contains(event.relatedTarget)
}
watch(isMobile, () => {
  isDrawerOpen.value = false
})
onMounted(async () => {
  await nextTick()
  if (main.value)
    main.value.scrollTop = props.session.mainScroll
  if (page.value)
    page.value.scrollTop = props.session.pageScroll
})
</script>

<template>
  <div ref="canvas" class="sidebar-canvas">
    <div ref="page" class="sidebar-workspace" :class="{ 'mobile': isMobile, 'desktop-forced': viewport === 'desktop', 'page-scroll': isPageScroll }" :style="styles" @scroll="emit('session', { pageScroll: ($event.target as HTMLElement).scrollTop })">
      <div class="workspace-grid" :class="{ right: isRight, beside: parameters.sidebarHeaderMode === 'beside' && !isMobile }">
        <header class="workspace-header">
          <Button variant="ghost" size="icon-lg" class="header-toggle" :aria-label="text(isMobile ? '打开手机导航' : '切换演示侧栏')" :aria-expanded="isMobile ? isDrawerOpen : !parameters.collapsed" :aria-controls="`${id}-navigation`" @click="toggleNavigation">
            <Icon name="lucide:panel-left" :size="20" />
          </Button>
          <strong>Workspace</strong><span class="header-caption">{{ text('示例工作区') }}</span>
        </header>
        <aside v-if="!isMobile && !isHidden" :id="`${id}-navigation`" ref="side" class="sidebar-shell" :class="{ peeking: isPeeking }" @pointerenter="isHovered = true" @pointerleave="isHovered = false" @focusin="hasSidebarFocus = true" @focusout="leaveSidebar">
          <div class="rail-body">
            <SidebarNavigation :parameters="parameters" :session="session" :rail="isRail" @session="emit('session', $event)" @select="navigate" />
          </div>
          <LayoutResizeHandle v-if="!parameters.collapsed" class="sidebar-width-handle" :value="parameters.width" :min="180" :max="300" :step="10" :direction="isRight ? -1 : 1" :label="text('调整侧栏宽度')" :controls="`${id}-navigation`" @change="change({ width: $event })" />
        </aside>
        <main ref="main" class="workspace-main" :aria-label="text('示例页面内容')" @scroll="emit('session', { mainScroll: ($event.target as HTMLElement).scrollTop })">
          <SidebarPages :session="session" @session="emit('session', $event)" @navigate="navigate" />
        </main>
      </div>
      <!-- AI modified: a contained modal drawer supplies focus trapping, Escape and overlay dismissal without changing collapsed. -->
      <Dialog v-if="isMobile" v-model:open="isDrawerOpen">
        <DialogContent :id="`${id}-navigation`" :side="isRight ? 'right' : 'left'" contained :show-close-button="false" class="mobile-drawer w-[min(var(--open-width),85%)] pt-10 shadow-lg" @interact-outside="isDrawerOpen = false" @close-auto-focus.prevent="toggleElement?.focus()">
          <DialogTitle class="sr-only">
            {{ text('手机导航') }}
          </DialogTitle><DialogDescription class="sr-only">
            {{ text('选择菜单后关闭导航，保留当前页面。') }}
          </DialogDescription>
          <DialogClose as-child>
            <Button variant="ghost" size="icon-lg" class="drawer-close" :aria-label="text('关闭手机导航')">
              <Icon name="lucide:x" :size="20" />
            </Button>
          </DialogClose>
          <SidebarNavigation :parameters="parameters" :session="session" @session="emit('session', $event)" @select="navigate" />
        </DialogContent>
      </Dialog>
    </div>
  </div>
</template>

<style scoped>
.sidebar-canvas { width: 100%; overflow-x: auto; padding: 2px; }
.sidebar-workspace { height: 560px; max-height: 70dvh; min-height: 360px; border: 1px solid var(--border); border-radius: 10px; background: var(--background); position: relative; isolation: isolate; overflow: hidden; }
.workspace-grid { height: 100%; display: grid; grid-template-columns: var(--rail-space) minmax(0, 1fr); grid-template-rows: 56px minmax(0, 1fr); grid-template-areas: 'header header' 'sidebar main'; transition: grid-template-columns var(--sidebar-duration) ease-out; }
.workspace-grid.right { grid-template-columns: minmax(0, 1fr) var(--rail-space); grid-template-areas: 'header header' 'main sidebar'; }
.workspace-grid.beside { grid-template-areas: 'sidebar header' 'sidebar main'; }
.workspace-grid.beside.right { grid-template-areas: 'header sidebar' 'main sidebar'; }
.workspace-header { grid-area: header; display: flex; align-items: center; gap: 12px; min-width: 0; padding: 10px 16px; border-bottom: 1px solid var(--border); background: var(--background); font-size: 13px; }
.header-caption { margin-left: auto; color: var(--muted-foreground); font-size: 11px; }
.sidebar-shell { grid-area: sidebar; position: relative; min-width: 0; min-height: 0; z-index: 3; border-right: 1px solid var(--border); }
.right .sidebar-shell { border-right: 0; border-left: 1px solid var(--border); }
.rail-body { height: 100%; width: 100%; overflow: hidden; }
.sidebar-shell:has(.sidebar-width-handle) .rail-body { width: calc(100% - 14px); }
.right .sidebar-shell:has(.sidebar-width-handle) .rail-body { margin-left: 14px; }
.sidebar-width-handle { position: absolute; right: 0; top: 0; bottom: 0; width: 14px; }
.right .sidebar-width-handle { right: auto; left: 0; }
.peeking .rail-body { position: absolute; top: 0; bottom: 0; width: var(--open-width); box-shadow: 8px 0 24px #0002; }
.right .peeking .rail-body { right: 0; box-shadow: -8px 0 24px #0002; }
.workspace-main { grid-area: main; min-width: 0; min-height: 0; overflow: auto; overscroll-behavior: contain; container-type: inline-size; background: var(--muted); }
.page-scroll { overflow-y: auto; overscroll-behavior: contain; }
.page-scroll .workspace-grid { height: auto; min-height: 100%; grid-template-rows: 56px auto; }
.page-scroll .workspace-main { overflow: visible; }
.page-scroll .rail-body { height: 470px; max-height: 65dvh; }
.mobile { width: 390px; max-width: 100%; margin: 0 auto; }
.mobile .workspace-grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'header' 'main'; }
.desktop-forced { min-width: 720px; }
.drawer-close { position: absolute; top: 4px; right: 4px; }
@media (prefers-reduced-motion: reduce) { .workspace-grid { transition: none; } }
</style>
