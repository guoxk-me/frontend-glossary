<script setup lang="ts">
import type { CustomerDraft, CustomerStatus, PreviewCustomer } from '../../lib/customer-preview'
import { useMediaQuery } from '@vueuse/core'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { Icon } from '#components'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { customerStatuses, previewCustomers } from '../../lib/customer-preview'
import { Alert, AlertDescription } from '../ui/alert'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '../ui/dialog'
import { Empty, EmptyDescription, EmptyHeader } from '../ui/empty'
import CustomerPreviewPanel from './CustomerPreviewPanel.vue'
import CustomerPreviewTable from './CustomerPreviewTable.vue'

const props = withDefaults(defineProps<{ sidebarWidth?: number, sidebarCollapsed?: boolean }>(), { sidebarWidth: 220, sidebarCollapsed: false })
const navigationId = useId()
const { text, isEnglish } = useGlossaryLocale()
const isCompact = useMediaQuery('(max-width: 760px)')
const isCollapsed = shallowRef(props.sidebarCollapsed)
// AI modified: requirement controls update the preview; temporary demo toggles never rewrite the chosen default.
watch(() => props.sidebarCollapsed, (collapsed) => {
  isCollapsed.value = collapsed
})
const isMobileMenuOpen = shallowRef(false)
const section = shallowRef<'overview' | 'customers' | 'activity'>('customers')
const customers = shallowRef<PreviewCustomer[]>([...previewCustomers])
const panelMode = shallowRef<'create' | 'detail' | null>(null)
const selectedId = shallowRef<number>()
const selected = computed(() => customers.value.find(customer => customer.id === selectedId.value))
const activities = shallowRef<{ id: number, customer: string, englishCustomer: string, action: string }[]>([])
const feedback = shallowRef('')
function openCustomer(customer: PreviewCustomer): void {
  selectedId.value = customer.id
  panelMode.value = 'detail'
}
function createCustomer(draft: CustomerDraft): void {
  // AI modified: preview actions mutate only this mounted session, never plans or authored content.
  const customer: PreviewCustomer = {
    id: Math.max(...customers.value.map(customer => customer.id)) + 1,
    ...draft,
    englishName: draft.name,
    englishContact: draft.contact,
    lastContact: '刚刚',
  }
  customers.value = [customer, ...customers.value]
  selectedId.value = customer.id
  activities.value = [
    {
      id: activities.value.length + 1,
      customer: customer.name,
      englishCustomer: customer.englishName,
      action: '添加了客户',
    },
    ...activities.value,
  ]
  feedback.value = '客户已加入演示列表。'
  panelMode.value = null
  section.value = 'customers'
}
function changeStatus(status: CustomerStatus): void {
  const customer = selected.value
  if (!customer)
    return
  customers.value = customers.value.map(saved => saved.id === customer.id
    ? { ...saved, status, lastContact: '刚刚' }
    : saved)
  activities.value = [
    {
      id: activities.value.length + 1,
      customer: customer.name,
      englishCustomer: customer.englishName,
      action: '更新了客户状态',
    },
    ...activities.value,
  ]
  feedback.value = '客户状态已更新。'
  panelMode.value = null
}
const workspace = useTemplateRef<HTMLElement>('workspace')
let navigationToggle: HTMLButtonElement | null = null
function toggleSidebar(event: MouseEvent): void {
  navigationToggle = event.currentTarget instanceof HTMLButtonElement
    ? event.currentTarget
    : null
  if (isCompact.value) {
    // AI modified: reveal the full embedded drawer before the library locks outside scrolling.
    const bounds = workspace.value?.getBoundingClientRect()
    if (bounds && (bounds.top < 80 || bounds.bottom > window.innerHeight - 12))
      workspace.value?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    isMobileMenuOpen.value = !isMobileMenuOpen.value
  }
  else {
    isCollapsed.value = !isCollapsed.value
  }
}
</script>

<template>
  <!-- AI modified: embedded mobile navigation shares the library modal behavior and closes back to its trigger. -->
  <Dialog :open="isMobileMenuOpen && isCompact" @update:open="isMobileMenuOpen = $event">
    <div ref="workspace" class="customer-preview-theme customer-workspace" :style="{ '--sidebar-width': `${sidebarWidth}px` }" :class="{ 'sidebar-collapsed': isCollapsed, 'mobile-menu-open': isMobileMenuOpen }">
      <component :is="isCompact ? DialogContent : 'aside'" :id="navigationId" class="customer-sidebar" :contained="isCompact" :show-close-button="false" @close-auto-focus.prevent="navigationToggle?.focus()">
        <template v-if="isCompact">
          <DialogTitle class="sr-only">
            {{ text('演示导航') }}
          </DialogTitle><DialogDescription class="sr-only">
            {{ text('演示工作空间') }}
          </DialogDescription><DialogClose as-child>
            <Button variant="ghost" size="icon" class="absolute right-2 top-2" :aria-label="text('关闭导航')">
              <Icon name="lucide:x" />
            </Button>
          </DialogClose>
        </template>
        <strong class="customer-brand"><span class="brand-mark">A</span><span class="sidebar-label">ACME {{ text('工作台') }}</span></strong>
        <p class="sidebar-label workspace-caption">
          {{ text('工作空间') }}
        </p>
        <nav :aria-label="text('演示导航')">
          <Button :variant="section === 'overview' ? 'secondary' : 'ghost'" :aria-label="text('工作概览')" :aria-current="section === 'overview' ? 'page' : undefined" @click="section = 'overview'; isMobileMenuOpen = false">
            <Icon name="lucide:layout-dashboard" /><span class="sidebar-label">{{ text('工作概览') }}</span>
          </Button>
          <Button :variant="section === 'customers' ? 'secondary' : 'ghost'" :aria-label="text('客户管理')" :aria-current="section === 'customers' ? 'page' : undefined" @click="section = 'customers'; isMobileMenuOpen = false">
            <Icon name="lucide:users" /><span class="sidebar-label">{{ text('客户管理') }}</span>
          </Button>
          <Button :variant="section === 'activity' ? 'secondary' : 'ghost'" :aria-label="text('活动记录')" :aria-current="section === 'activity' ? 'page' : undefined" @click="section = 'activity'; isMobileMenuOpen = false">
            <Icon name="lucide:history" /><span class="sidebar-label">{{ text('活动记录') }}</span>
          </Button>
        </nav>
        <div class="customer-sidebar-foot sidebar-label">
          {{ text('演示工作空间') }}
        </div>
      </component>
      <main class="customer-content">
        <header class="customer-page-header">
          <div class="customer-page-heading">
            <Button variant="outline" size="icon" :aria-label="text('切换侧栏')" :aria-expanded="isCompact ? isMobileMenuOpen : !isCollapsed" :aria-controls="navigationId" @click="toggleSidebar">
              <Icon name="lucide:panel-left" />
            </Button>
            <div><h2>{{ text(section === 'customers' ? '客户管理' : section === 'overview' ? '工作概览' : '活动记录') }}</h2><p>{{ text('统一查看客户，保持清晰的工作视图') }}</p></div>
          </div>
          <Button v-if="section === 'customers'" @click="panelMode = 'create'">
            <Icon name="lucide:plus" />{{ text('新增客户') }}
          </Button>
        </header>
        <Alert v-if="feedback" class="customer-feedback" role="status">
          <AlertDescription>
            {{ text(feedback) }}
          </AlertDescription>
        </Alert>
        <CustomerPreviewTable v-show="section === 'customers'" :customers="customers" :selected-id="selectedId" @open="openCustomer" />
        <Card v-if="section === 'overview'" class="customer-overview">
          <CardContent>
            <p>{{ text('客户总数') }} <strong>{{ customers.length }}</strong></p>
            <div class="customer-overview-counts">
              <p v-for="status in customerStatuses" :key="status.id">
                {{ text(status.title) }}<strong>{{ customers.filter(customer => customer.status === status.id).length }}</strong>
              </p>
            </div>
            <Button variant="outline" @click="section = 'customers'">
              {{ text('查看客户列表') }}
            </Button>
          </CardContent>
        </Card>
        <Card v-if="section === 'activity'" class="customer-activity">
          <CardContent>
            <Empty v-if="!activities.length">
              <EmptyHeader>
                <EmptyDescription>
                  {{ text('暂无活动。试着新增客户或更新客户状态。') }}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
            <ol v-else>
              <li v-for="activity in activities" :key="activity.id">
                <strong>{{ isEnglish ? activity.englishCustomer : activity.customer }}</strong><span>{{ text(activity.action) }}</span>
              </li>
            </ol>
          </CardContent>
        </Card>
      </main>
      <CustomerPreviewPanel :mode="panelMode" :customer="selected" @close="panelMode = null" @create="createCustomer" @status="changeStatus" />
    </div>
  </Dialog>
</template>

<style scoped>
/* AI modified: the authored light template remains light even inside a dark glossary shell. */
:global(.customer-preview-theme) { color-scheme: light; color: #0f172a; --card: #fff; --card-foreground: #0f172a; --secondary: #eff6ff; --secondary-foreground: #1d4ed8; --background: #f8fafc; --foreground: #0f172a; --popover: #fff; --popover-foreground: #0f172a; --muted: #f1f5f9; --muted-foreground: #64748b; --border: #e2e8f0; --input: #e2e8f0; --primary: #0f172a; --primary-foreground: #fff; --accent: #eff6ff; --accent-foreground: #1d4ed8; --ring: #93c5fd; }
.customer-workspace { display: flex; width: 100%; height: 100%; overflow: hidden; position: relative; background: #f8fafc; text-align: left; }
/* AI modified: Dialog owns the surface root; reach it explicitly instead of relying on caller scope attributes. */
.customer-workspace :deep(.customer-sidebar) { width: var(--sidebar-width); flex: none; background: #fff; border-right: 1px solid #e2e8f0; display: flex; flex-direction: column; padding: 28px 18px; overflow-y: auto; }
.customer-brand { display: flex; align-items: center; gap: 10px; white-space: nowrap; font-size: 17px; }
.brand-mark { width: 30px; height: 30px; flex: none; display: grid; place-items: center; background: #0f172a; color: white; border-radius: 6px; font-size: 14px; }
.workspace-caption { margin: 34px 12px 14px; font-size: 12px; color: #94a3b8; }
.customer-sidebar nav { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.customer-sidebar nav :deep([data-slot="button"]) { justify-content: flex-start; gap: 12px; width: 100%; padding: 12px; min-height: 44px; }
.customer-sidebar nav :deep(svg) { width: 19px; height: 19px; flex: none; }
.customer-sidebar-foot { margin-top: auto; padding: 30px 12px 0; font-size: 11px; color: #94a3b8; }
.customer-content { flex: 1; min-width: 0; overflow-y: auto; padding: 40px; }
.customer-page-header { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 28px; }
.customer-page-heading { display: flex; align-items: start; gap: 14px; }.customer-page-heading :deep(button) { margin-top: 4px; }
.customer-page-heading h2 { font-size: 28px; font-weight: 650; line-height: 1.3; letter-spacing: -.03em; }.customer-page-heading p { font-size: 13px; color: #94a3b8; margin-top: 8px; }
.customer-feedback { margin-bottom: 18px; font-size: 13px; color: #047857; }
.sidebar-collapsed :deep(.customer-sidebar) { width: 72px; padding-left: 14px; padding-right: 14px; }.sidebar-collapsed .sidebar-label { display: none; }
.customer-overview, .customer-activity { padding-top: 28px; padding-bottom: 28px; }
.customer-overview > p strong { display: block; font-size: 48px; margin-top: 14px; }.customer-overview-counts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; border-top: 1px solid #e2e8f0; padding-top: 24px; margin: 24px 0; color: #64748b; font-size: 13px; }.customer-overview-counts strong { display: block; font-size: 25px; color: #0f172a; }
.customer-activity li { display: flex; justify-content: space-between; gap: 20px; padding: 20px 0; border-bottom: 1px solid #e2e8f0; }.customer-activity li span, .customer-activity > p { color: #64748b; }
@media (max-width: 1000px) { .customer-content { padding: 28px; } }
@media (max-width: 760px) {
  .mobile-menu-open :deep(.customer-sidebar) { display: flex; position: absolute; inset: 0 auto 0 0; width: min(var(--sidebar-width), 85%); }.mobile-menu-open .sidebar-label { display: initial; }
  .customer-content { padding: 22px 16px; }.customer-page-header { align-items: start; flex-direction: column; gap: 18px; }.customer-page-heading h2 { font-size: 24px; }.customer-page-heading p { max-width: 240px; }.customer-content :deep([data-slot="button"]) { min-height: 40px; }
}
</style>
