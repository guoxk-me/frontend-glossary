import type { VueWrapper } from '@vue/test-utils'
import type { Term } from '../../app/types/glossary'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearNuxtState } from '#imports'
import AddToSchemeDialog from '../../app/components/AddToSchemeDialog.vue'
import TemplateDetail from '../../app/components/templates/TemplateDetail.vue'
import TemplateJoinDialog from '../../app/components/templates/TemplateJoinDialog.vue'
import TemplateRegionEditor from '../../app/components/templates/TemplateRegionEditor.vue'
import { storageKey } from '../../app/lib/backup'
import { defaultParameters } from '../../app/lib/glossary'
import { templateSchema } from '../../app/lib/template-schema'
import { selectTemplateRegions } from '../../app/lib/templates'
import { useLibraryStore } from '../../app/stores/library'
import authoredTemplate from '../../content/templates/customer-management.json'

// AI modified: isolate clipboard delivery while keeping selection and plan state real.
const { copyText } = vi.hoisted(() => ({
  copyText: vi.fn(),
}))
vi.mock('../../app/composables/use-delivery', () => ({
  useDelivery: () => ({ copyText, message: '' }),
}))

const template = templateSchema.parse(authoredTemplate)
const choices = template.pages[0]!.regions.map(region => ({
  regionId: region.id,
  isSelected: region.id !== 'toolbar',
  aspects: region.features.map(feature => feature.aspect),
  adjustments: '',
}))
let wrapper: VueWrapper | undefined
beforeEach(() => {
  copyText.mockClear()
  clearNuxtState(key => key.startsWith('template-draft:'))
  localStorage.removeItem(storageKey)
  useLibraryStore().$patch({
    schemes: [],
    favorites: [],
    templateFavorites: [],
    isReady: true,
    saveError: '',
    restoreError: '',
  })
})
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
})

// AI modified: exercise real editing controls and local persistence, including manual-text protection.
describe('模板区域与方案衔接', () => {
  it('布局词条主操作只加入当前布局规则与参数，不采用关联案例', async () => {
    const term: Term = {
      slug: 'sidebar',
      title: '可折叠侧栏',
      english: 'Sidebar',
      category: 'layout',
      aliases: [],
      keywords: [],
      demo: 'sidebar',
      order: 0,
      naming: '常用说法',
      description: '侧栏导航',
      usage: '后台',
      comparison: '顶部导航',
      target: '页面整体',
      phrase: '采用可折叠侧栏。',
      sources: [],
    }
    const parameters = {
      ...defaultParameters(),
      width: 280,
      collapsed: true,
    }
    wrapper = await mountSuspended(AddToSchemeDialog, {
      props: { term, parameters },
      attachTo: document.body,
    })
    expect(wrapper.get('button').text()).toBe('加入方案')
    await wrapper.get('button').trigger('click')
    await flushPromises()
    Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')).find(button => button.textContent?.trim() === '加入并编辑方案')!.click()
    await flushPromises()
    const scheme = useLibraryStore().schemes[0]!
    expect(scheme.choices).toHaveLength(1)
    expect(scheme.choices[0]).toMatchObject({ termSlug: 'sidebar', parameters })
    expect(scheme.templateSelections ?? []).toHaveLength(0)
  })

  it('直接复制所选需求，不新建方案；没有选择时禁止复制', async () => {
    wrapper = await mountSuspended(TemplateDetail, {
      props: { template },
      route: '/layouts/customer-management',
    })
    await wrapper.get('button[aria-label="调整: 左侧导航"]').trigger('click')
    expect(wrapper.findAll('[role="checkbox"][aria-checked="true"]')).toHaveLength(4)
    await wrapper.get('textarea').setValue('强调色改为深绿色')
    await wrapper.get('[role="checkbox"][aria-label="顶部工具栏"]').trigger('click')
    const copyButton = wrapper.findAll('button').find(button => button.text() === '复制需求')!
    await copyButton.trigger('click')
    expect(copyText).toHaveBeenCalledOnce()
    expect(copyText.mock.calls[0]?.[0]).toContain('强调色改为深绿色')
    expect(copyText.mock.calls[0]?.[0]).toContain('Not adopted: Page toolbar')
    expect(useLibraryStore().schemes).toHaveLength(0)
    for (const checkbox of wrapper.findAll('[role="checkbox"][aria-checked="true"]'))
      await checkbox.trigger('click')
    expect(copyButton.attributes('disabled')).toBeDefined()
    expect(useLibraryStore().schemes).toHaveLength(0)
  })

  it('区域就地调整，全选和取消选择保留文字与样式排除', async () => {
    wrapper = await mountSuspended(TemplateDetail, {
      props: { template },
      route: '/layouts/customer-management',
    })
    expect(wrapper.find('textarea').exists()).toBe(false)
    await wrapper.get('button[aria-label="调整: 左侧导航"]').trigger('click')
    await wrapper.get('#adjustments-sidebar').setValue('导航改成绿色')
    await wrapper.get('.region-details [data-slot=collapsible-trigger]').trigger('click')
    await wrapper.get('#aspect-sidebar-palette').trigger('click')
    await wrapper.get('button[aria-label="调整: 顶部工具栏"]').trigger('click')
    expect(wrapper.find('#adjustments-sidebar').exists()).toBe(false)
    await wrapper.get('#adjustments-toolbar').setValue('标题靠左')
    await wrapper.findAll('button').find(button => button.text() === '取消全选')!.trigger('click')
    expect(wrapper.find('textarea').exists()).toBe(false)
    expect(wrapper.findAll('[role="checkbox"][aria-checked="true"]')).toHaveLength(0)
    expect(wrapper.findAll('button').find(button => button.text() === '保存到方案')!.attributes('disabled')).toBeDefined()
    await wrapper.findAll('button').find(button => button.text() === '全部选择')!.trigger('click')
    expect(wrapper.findAll('[role="checkbox"][aria-checked="true"]')).toHaveLength(4)
    await wrapper.get('button[aria-label="调整: 左侧导航"]').trigger('click')
    expect(wrapper.get<HTMLTextAreaElement>('#adjustments-sidebar').element.value).toBe('导航改成绿色')
    await wrapper.get('.region-details [data-slot=collapsible-trigger]').trigger('click')
    expect(wrapper.get('#aspect-sidebar-palette').attributes('aria-checked')).toBe('false')
    await wrapper.get('button[aria-label="调整: 顶部工具栏"]').trigger('click')
    expect(wrapper.get<HTMLTextAreaElement>('#adjustments-toolbar').element.value).toBe('标题靠左')
    await wrapper.findAll('button').find(button => button.text() === '复制需求')!.trigger('click')
    expect(copyText.mock.calls[0]?.[0]).toContain('导航改成绿色')
    expect(copyText.mock.calls[0]?.[0]).toContain('标题靠左')
    expect(copyText.mock.calls[0]?.[0]).not.toContain(template.pages[0]!.regions[0]!.features.find(feature => feature.aspect === 'palette')!.description.en)
  })

  it('保存弹窗使用模板名称，空名称不可提交，取消后保留用户名称', async () => {
    wrapper = await mountSuspended(TemplateJoinDialog, {
      props: {
        selection: selectTemplateRegions(template, 'customers', choices, 'preview'),
        outputLocale: 'en',
      },
      attachTo: document.body,
    })
    await wrapper.get('button').trigger('click')
    await flushPromises()
    const titleInput = document.querySelector<HTMLInputElement>('#template-scheme-title')!
    expect(titleInput.value).toBe(template.title)
    titleInput.value = '   '
    titleInput.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    const confirm = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')).find(button => button.textContent?.includes('确认加入并编辑'))!
    expect(confirm.disabled).toBe(true)
    titleInput.value = '我的客户页面'
    titleInput.dispatchEvent(new Event('input', { bubbles: true }))
    await flushPromises()
    expect(confirm.disabled).toBe(false)
    Array.from(document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')).find(button => button.textContent?.trim() === '取消')!.click()
    await flushPromises()
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(document.querySelector<HTMLInputElement>('#template-scheme-title')!.value).toBe('我的客户页面')
    expect(useLibraryStore().schemes).toHaveLength(0)
  })

  it('结构参数同步预览、复制与备份，自由文字不直接改变预览', async () => {
    wrapper = await mountSuspended(TemplateDetail, {
      props: { template },
      route: '/layouts/customer-management',
    })
    expect(wrapper.text()).toContain('当前采用全部区域')
    const widthControl = wrapper.get('[role="slider"][aria-label="侧栏宽度"]')
    await widthControl.trigger('keydown', { key: 'End' })
    await wrapper.get('[role="switch"][aria-label="桌面端默认收起侧栏"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('.customer-workspace').attributes('style')).toContain('--sidebar-width: 300px')
    expect(wrapper.get('.customer-workspace').classes()).toContain('sidebar-collapsed')
    await wrapper.get('button[aria-label="调整: 左侧导航"]').trigger('click')
    await wrapper.get('#adjustments-sidebar').setValue('侧栏改成绿色')
    expect(wrapper.get('.customer-workspace').attributes('style')).toContain('--sidebar-width: 300px')
    await wrapper.findAll('button').find(button => button.text() === '复制需求')!.trigger('click')
    expect(copyText.mock.calls[0]?.[0]).toContain('300px; collapsed by default')
    expect(copyText.mock.calls[0]?.[0]).toContain('侧栏改成绿色')
    const selection = wrapper.getComponent(TemplateJoinDialog).props('selection')
    const library = useLibraryStore()
    const scheme = library.createScheme('Parameterized layout')
    expect(library.adoptTemplate(scheme, selection, [])).toBe(true)
    const backup = library.exportBackup()
    library.$patch({ schemes: [] })
    library.importBackup(backup, [])
    expect(library.schemes[0]?.templateSelections?.[0]?.regions.find(region => region.id === 'sidebar')?.parameters).toEqual({ width: 300, collapsed: true })
    await wrapper.get('.region-details [data-slot=collapsible-trigger]').trigger('click')
    await wrapper.get('#aspect-sidebar-layout').trigger('click')
    expect(wrapper.get('[role="switch"][aria-label="桌面端默认收起侧栏"]').attributes('disabled')).toBeDefined()
    await wrapper.findAll('button').find(button => button.text() === '复制需求')!.trigger('click')
    expect(copyText.mock.calls.at(-1)?.[0]).not.toContain('300px')
  })

  it('编辑旧方案保留原有区域和手写内容，不自动补选或注入结构参数', async () => {
    const library = useLibraryStore()
    const scheme = library.createScheme('Legacy layout')
    const legacy = selectTemplateRegions(template, 'customers', choices, 'legacy-choice')
    legacy.source.url = '/templates/customer-management'
    expect(library.adoptTemplate(scheme, legacy, [])).toBe(true)
    library.editDescription(scheme, '保留旧方案手写内容')
    const before = library.exportBackup()
    wrapper = await mountSuspended(TemplateDetail, {
      props: { template },
      route: `/layouts/customer-management?page=customers&schemeId=${scheme.id}&selectionId=legacy-choice`,
    })
    expect(wrapper.findAll('[role="checkbox"][aria-checked="true"]')).toHaveLength(3)
    expect(wrapper.get('[role="checkbox"][aria-label="顶部工具栏"]').attributes('aria-checked')).toBe('false')
    const incoming = wrapper.getComponent(TemplateJoinDialog).props('selection')
    expect(incoming.regions.find(region => region.id === 'sidebar')?.parameters).toBeUndefined()
    expect(library.exportBackup()).toBe(before)
    expect(scheme.description).toBe('保留旧方案手写内容')
  })

  it('追加超长手写正文失败时不改变原方案，也不写出无法恢复的备份', () => {
    const library = useLibraryStore()
    const scheme = library.createScheme('Large draft')
    library.editDescription(scheme, 'x'.repeat(100000))
    const before = JSON.stringify(scheme)
    const selection = selectTemplateRegions(template, 'customers', choices, 'too-long')
    expect(library.adoptTemplate(scheme, selection, [])).toBe(false)
    expect(JSON.stringify(scheme)).toBe(before)
    expect(library.saveError).toContain('100000')
  })

  it('区域开关和调整文字通过显式事件提交，不修改原模板', async () => {
    const original = JSON.stringify(template)
    wrapper = await mountSuspended(TemplateRegionEditor, {
      props: { region: template.pages[0]!.regions[0]!, choice: choices[0]! },
    })
    expect(wrapper.get('[data-slot=collapsible-trigger]').attributes('aria-expanded')).toBe('false')
    await wrapper.get('[data-slot=collapsible-trigger]').trigger('click')
    await wrapper.get('#aspect-sidebar-palette').trigger('click')
    await flushPromises()
    const changed = wrapper.emitted('change')?.[0]?.[0]
    expect(changed).toMatchObject({ regionId: 'sidebar' })
    expect(changed).toHaveProperty('aspects', [
      'layout',
      'typography',
      'decoration',
      'states',
    ])
    await wrapper.get('textarea').setValue('深绿色强调')
    expect(wrapper.emitted('change')?.at(-1)?.[0]).toHaveProperty('adjustments', '深绿色强调')
    expect(JSON.stringify(template)).toBe(original)
  })
  it('新加入模板追加手写正文，后续修改选择只标记待更新', () => {
    const library = useLibraryStore()
    const scheme = library.createScheme('Customer workspace')
    library.editDescription(scheme, '保留我的手写内容。')
    const selection = selectTemplateRegions(template, 'customers', choices, 'reference')
    expect(library.adoptTemplate(scheme, selection, [])).toBe(true)
    expect(scheme.description.startsWith('保留我的手写内容。')).toBe(true)
    expect(scheme.description).toContain('Customer table')
    expect(scheme.templateSelections).toHaveLength(1)
    const original = scheme.description
    selection.regions[0]!.adjustments = '改成绿色'
    expect(library.adoptTemplate(scheme, selection, [])).toBe(true)
    expect(scheme.description).toBe(original)
    expect(scheme.isStale).toBe(true)
    expect(library.regenerate(scheme, [], false)).toBe(false)
    expect(library.regenerate(scheme, [], true)).toBe(true)
    expect(scheme.description).toContain('改成绿色')
    expect(JSON.parse(localStorage.getItem(storageKey)!).schemes[0].templateSelections[0].regions[0].adjustments).toBe('改成绿色')
  })
  it('重复加入需要明确决定，模板收藏独立持久化并可导入', () => {
    const library = useLibraryStore()
    const scheme = library.createScheme('Customer workspace')
    const first = selectTemplateRegions(template, 'customers', choices, 'first')
    library.adoptTemplate(scheme, first, [])
    const before = scheme.description
    expect(library.adoptTemplate(scheme, { ...first, id: 'second' }, [])).toBe(false)
    expect(scheme.description).toBe(before)
    expect(library.adoptTemplate(scheme, { ...first, id: 'second' }, [], 'replace')).toBe(true)
    expect(scheme.templateSelections).toHaveLength(1)
    library.toggleTemplateFavorite(template.slug)
    expect(library.favorites).toEqual([])
    const backup = library.exportBackup()
    library.$patch({ schemes: [], templateFavorites: [] })
    library.importBackup(backup, [])
    expect(library.templateFavorites).toEqual([template.slug])
    expect(library.schemes[0]?.templateSelections).toHaveLength(1)
  })
})
