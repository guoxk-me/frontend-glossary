<script setup lang="ts">
import type { SidebarSession } from '../../../lib/sidebar-demo'
import type { DemoParameters } from '../../../types/glossary'
import { computed, onMounted, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { Icon } from '#components'
import { useGlossaryLocale } from '../../../composables/use-glossary-locale'
import { sidebarMenus } from '../../../lib/sidebar-demo'
import { Button } from '../../ui/button'
import { Collapsible, CollapsibleContent } from '../../ui/collapsible'
import { Empty, EmptyDescription, EmptyHeader } from '../../ui/empty'
import { Input } from '../../ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover'

const props = defineProps<{ parameters: DemoParameters, session: SidebarSession, rail?: boolean }>()
const emit = defineEmits<{ select: [page: string], session: [patch: Partial<SidebarSession>] }>()
const { text } = useGlossaryLocale()
const id = useId()
const menu = useTemplateRef<HTMLElement>('menu')
const popup = shallowRef('')
// AI modified: an icon rail exposes all destinations while preserving the hidden search for the next expansion.
const query = computed(() => props.rail
  ? ''
  : props.session.menuQuery.trim().toLocaleLowerCase())
const visibleMenus = computed(() => sidebarMenus.map(group => ({
  ...group,
  children: group.children.filter(child => !query.value || `${text(child.title)} ${child.title}`.toLocaleLowerCase().includes(query.value) || `${text(group.title)} ${group.title}`.toLocaleLowerCase().includes(query.value)),
})).filter(group => !query.value || group.children.length || `${text(group.title)} ${group.title}`.toLocaleLowerCase().includes(query.value)))
onMounted(() => {
  if (menu.value)
    menu.value.scrollTop = props.session.menuScroll
})
watch(() => props.parameters.sidebarGroupMode, (mode) => {
  if (mode === 'single' && props.session.expandedGroups.length > 1) {
    emit('session', {
      expandedGroups: props.session.expandedGroups.slice(-1),
    })
  }
})
function toggleGroup(group: string): void {
  const expanded = props.session.expandedGroups
  emit('session', {
    expandedGroups: expanded.includes(group)
      ? expanded.filter(open => open !== group)
      : props.parameters.sidebarGroupMode === 'single'
        ? [group]
        : [...expanded, group],
  })
}
function select(page: string): void {
  popup.value = ''
  emit('select', page)
}
function isActive(group: { id: string, children: readonly { id: string }[] }): boolean {
  return group.id === props.session.page || group.children.some(child => child.id === props.session.page)
}
</script>

<template>
  <nav ref="menu" class="sidebar-navigation" :class="{ rail, dense: parameters.sidebarDensity === 'compact' }" :aria-label="text('示例侧栏导航')" @scroll="emit('session', { menuScroll: ($event.target as HTMLElement).scrollTop })">
    <div class="nav-brand">
      <Icon name="lucide:layers" :size="20" /><strong v-if="!rail">Acme Workspace</strong>
    </div>
    <!-- AI modified: navigation controls use library focus and input behavior while keeping preview-only state. -->
    <Input v-if="!rail" class="nav-search" type="search" :aria-label="text('搜索菜单')" :placeholder="text('搜索菜单')" :model-value="session.menuQuery" @update:model-value="emit('session', { menuQuery: String($event) })" />
    <p v-if="!rail" class="nav-caption">
      {{ text('工作空间') }}
    </p>
    <!-- AI modified: searching reveals matching branches without overwriting their ordinary expansion state. -->
    <div v-for="group in visibleMenus" :key="group.id" class="nav-group">
      <Popover v-if="rail && group.children.length" :open="popup === group.id" @update:open="popup = $event ? group.id : ''">
        <PopoverTrigger as-child>
          <Button class="nav-button" :variant="isActive(group) ? 'secondary' : 'ghost'" :title="text(group.title)" :aria-label="text(group.title)">
            <Icon :name="group.icon" :size="18" />
          </Button>
        </PopoverTrigger>
        <PopoverContent :side="parameters.sidebarPosition === 'right' ? 'left' : 'right'" align="start" class="sidebar-submenu">
          <strong>{{ text(group.title) }}</strong><Button v-for="child in group.children" :key="child.id" variant="ghost" class="nav-button" :aria-current="session.page === child.id ? 'page' : undefined" @click="select(child.id)">
            {{ text(child.title) }}
          </Button>
        </PopoverContent>
      </Popover>
      <Collapsible v-else :open="!!query || session.expandedGroups.includes(group.id)">
        <Button class="nav-button" :variant="isActive(group) ? 'secondary' : 'ghost'" :aria-label="text(group.title)" :title="rail ? text(group.title) : undefined" :aria-expanded="group.children.length ? !!query || session.expandedGroups.includes(group.id) : undefined" :aria-controls="group.children.length ? `${id}-${group.id}` : undefined" :aria-current="!group.children.length && isActive(group) ? 'page' : undefined" @click="group.children.length ? toggleGroup(group.id) : select(group.id)">
          <Icon :name="group.icon" :size="18" /><span v-if="!rail">{{ text(group.title) }}</span><Icon v-if="group.children.length && !rail" name="lucide:chevron-down" :size="14" />
        </Button>
        <CollapsibleContent v-if="group.children.length && !rail" :id="`${id}-${group.id}`" class="nav-children">
          <Button v-for="child in group.children" :key="child.id" class="nav-button" :variant="session.page === child.id ? 'secondary' : 'ghost'" :aria-current="session.page === child.id ? 'page' : undefined" @click="select(child.id)">
            {{ text(child.title) }}
          </Button>
        </CollapsibleContent>
      </Collapsible>
    </div>
    <Empty v-if="!visibleMenus.length" class="px-0 py-4">
      <EmptyHeader>
        <EmptyDescription>
          {{ text('没有匹配的菜单') }}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
    <div v-if="!rail" class="nav-footer">
      {{ text('示例工作区') }}<small>{{ text('菜单选择仅用于体验') }}</small>
    </div>
  </nav>
</template>

<style scoped>
.sidebar-navigation { height: 100%; overflow: auto; overscroll-behavior: contain; padding: 14px 10px; background: var(--background); font-size: 13px; }
.nav-brand { display: flex; align-items: center; gap: 10px; min-height: 38px; margin-bottom: 18px; white-space: nowrap; }
.nav-brand strong { font-size: 13px; }
.nav-caption { margin: 24px 8px 10px; font-size: 11px; color: var(--muted-foreground); }
.nav-button { text-align: left; justify-content: flex-start; gap: 10px; width: 100%; height: auto; min-height: 42px; padding: 10px; margin: 3px 0; }
.nav-button span { flex: 1; }
.nav-children { margin-left: 18px; padding-left: 10px; border-left: 1px solid var(--border); }

.nav-footer { margin-top: 40px; padding: 16px 8px; border-top: 1px solid var(--border); color: var(--muted-foreground); font-size: 12px; }
.nav-footer small { display: block; margin-top: 8px; font-size: 11px; }
.rail { padding: 12px 6px; }
.rail .nav-brand, .rail .nav-button { justify-content: center; }
.rail .nav-brand { margin-bottom: 28px; }
.rail .nav-button { padding-left: 4px; padding-right: 4px; }
.dense .nav-button { min-height: 32px; padding-top: 5px; padding-bottom: 5px; }
</style>
