import type { VueWrapper } from '@vue/test-utils'
import type { Term } from '../../app/types/glossary'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import SchemeEditor from '../../app/components/SchemeEditor.vue'
import { storageKey } from '../../app/lib/backup'
import { defaultParameters, parameterProfile } from '../../app/lib/glossary'
import { layoutNumberFields, layoutNumberSettings } from '../../app/lib/layout-parameters'
import { useLibraryStore } from '../../app/stores/library'
import { chooseOption } from '../helpers/controls'

const sidebar: Term = {
  slug: 'sidebar',
  title: '可折叠侧栏',
  description: '后台导航',
  english: 'Sidebar',
  category: 'layout',
  aliases: [],
  keywords: [],
  demo: 'sidebar',
  order: 0,
  naming: '常用说法',
  usage: '后台',
  comparison: '顶部导航',
  target: '页面整体',
  phrase: '采用可折叠侧栏。',
  sources: [],
}
const splitPane: Term = {
  ...sidebar,
  slug: 'split-pane',
  demo: 'split-pane',
  title: '分栏工作区',
  english: 'Split pane',
  phrase: '采用可调整的分栏布局。',
}
const additionalLayouts: Term[] = [
  'card-grid',
  'masonry',
  'top-nav',
  'master-detail',
  'sticky-header',
  'holy-grail',
].map(demo => ({
  ...sidebar,
  demo,
  slug: demo,
  title: demo,
  phrase: '采用对应布局。',
}))
const interactions: Term[] = [
  'tabs',
  'drawer',
  'popover',
  'tooltip',
  'modal',
].map(slug => ({
  ...sidebar,
  slug,
  demo: slug,
  category: 'interaction',
  phrase: `通用 ${slug} 行为`,
}))
const catalog = [
  sidebar,
  splitPane,
  ...additionalLayouts,
  ...interactions,
]
// AI modified: isolate the content-loading boundary; keep editing, controls, dialogs and storage real.
vi.mock('../../app/composables/use-catalog', () => ({
  useCatalog: () => ({
    terms: computed(() => catalog),
  }),
}))

let wrapper: VueWrapper | undefined
beforeEach(() => {
  localStorage.removeItem(storageKey)
  useLibraryStore().$patch({
    schemes: [],
    favorites: [],
    isReady: true,
    saveError: '',
    restoreError: '',
  })
})
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

async function clickButton(label: string): Promise<void> {
  const button = [
    ...document.querySelectorAll('button'),
  ].find(button => button.textContent?.trim() === label)
  expect(button, `Missing button: ${label}`).toBeDefined()
  button!.click()
  await flushPromises()
}

async function chooseChineseOutput(editor: VueWrapper): Promise<void> {
  await editor.get('#scheme-output-locale').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  const option = [
    ...document.querySelectorAll<HTMLElement>('[role="option"]'),
  ].find(option => option.textContent?.trim() === '中文')
  expect(option).toBeDefined()
  option!.focus()
  option!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await flushPromises()
}

async function openEditor(term: Term = sidebar): Promise<VueWrapper> {
  const library = useLibraryStore()
  const scheme = library.createScheme('订单工作台')
  library.addChoice(scheme, {
    id: 'sidebar-choice',
    termSlug: term.slug,
    target: '页面整体',
    parameters: defaultParameters(parameterProfile(term)),
  }, catalog)
  wrapper = await mountSuspended(SchemeEditor, {
    props: { scheme },
    attachTo: document.body,
  })
  return wrapper
}

describe('方案编辑的 Nuxt 集成', () => {
  it('同类效果可同时保存，重复同一效果必须确认，手写正文保留', () => {
    const library = useLibraryStore()
    const scheme = library.createScheme('组合布局')
    const grid: Term = { ...sidebar, slug: 'grid', title: '卡片网格' }
    const terms = [sidebar, grid]
    const choice = {
      id: 'sidebar',
      termSlug: 'sidebar',
      target: '页面',
      parameters: defaultParameters(),
    }
    expect(library.addChoice(scheme, choice, terms)).toBe(true)
    library.editDescription(scheme, '保留手写要求')
    expect(library.addChoice(scheme, { ...choice, id: 'grid', termSlug: 'grid' }, terms)).toBe(true)
    expect(scheme.choices).toHaveLength(2)
    const duplicate = {
      ...choice,
      id: 'new-sidebar',
      parameters: { ...choice.parameters, width: 280 },
    }
    expect(library.addChoice(scheme, duplicate, terms)).toBe(false)
    expect(library.addChoice(scheme, duplicate, terms, true)).toBe(true)
    expect(scheme.choices.map(choice => choice.termSlug)).toEqual(['grid', 'sidebar'])
    expect(scheme.description).toBe('保留手写要求')
    expect(scheme.isStale).toBe(true)
  })

  it('调整参数后保留手写描述，取消不替换，确认才生成并保存', async () => {
    const editor = await openEditor()
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('手写要求：保留订单权限说明。')
    await clickButton('预览与调整参数')
    // AI modified: use the slider's public keyboard interaction instead of native input mutation.
    await editor.get('[role="slider"]').trigger('keydown', { key: 'End' })
    await editor.get('[role="slider"]').trigger('keydown', { key: 'ArrowLeft' })
    await editor.get('[role="slider"]').trigger('keydown', { key: 'ArrowLeft' })
    expect(editor.get<HTMLTextAreaElement>('#scheme-description').element.value).toBe('手写要求：保留订单权限说明。')
    expect(editor.text()).toContain('方案已变化，描述待更新')
    await clickButton('重新生成')
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('重新生成并替换手写内容')
    await clickButton('取消，保留原文')
    expect(editor.get<HTMLTextAreaElement>('#scheme-description').element.value).toBe('手写要求：保留订单权限说明。')
    expect(editor.text()).toContain('方案已变化，描述待更新')
    await clickButton('重新生成')
    await clickButton('确认替换描述')
    expect(editor.get<HTMLTextAreaElement>('#scheme-description').element.value).toContain('280')
    expect(editor.get<HTMLTextAreaElement>('#scheme-description').element.value).not.toContain('手写要求')
    expect(editor.get('.stale-alert').element.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(localStorage.getItem(storageKey)).toContain('280')
  })

  it('侧栏预览与面板双向同步，重播保留参数，恢复默认复原且保护手写描述', async () => {
    const editor = await openEditor()
    const scheme = useLibraryStore().schemes[0]!
    await clickButton('预览与调整参数')
    await editor.get('button[aria-label="切换演示侧栏"]').trigger('click')
    expect(editor.get('[role="switch"]').attributes('aria-checked')).toBe('true')
    expect(scheme.choices[0]!.parameters.collapsed).toBe(true)
    expect(scheme.description).toContain('collapsed by default')
    expect(editor.find('[role="separator"]').exists()).toBe(false)
    await editor.get('[role="switch"]').trigger('click')
    expect(editor.get('button[aria-label="切换演示侧栏"]').attributes('aria-expanded')).toBe('true')
    await editor.get('[role="separator"]').trigger('keydown', { key: 'End' })
    expect(editor.get('[role="slider"]').attributes('aria-valuenow')).toBe('300')
    expect(scheme.description).toContain('300px')
    await editor.get('[role="slider"]').trigger('keydown', { key: 'Home' })
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('180')
    await clickButton('重播演示')
    expect(scheme.choices[0]!.parameters.width).toBe(180)
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('180')
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('保留我的布局说明。')
    await editor.get('button[aria-label="切换演示侧栏"]').trigger('click')
    await clickButton('恢复默认参数')
    expect(scheme.choices[0]!.parameters).toEqual(defaultParameters('sidebar'))
    expect(editor.get('button[aria-label="切换演示侧栏"]').attributes('aria-expanded')).toBe('true')
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('240')
    expect(scheme.description).toBe('保留我的布局说明。')
    expect(scheme.isStale).toBe(true)
    expect(JSON.parse(localStorage.getItem(storageKey)!).schemes[0].choices[0].parameters.width).toBe(240)
  })

  // AI modified: exercise navigation as a user would and prove that temporary actions never alter the plan.
  it('侧栏搜索临时展开匹配分组，清空恢复；切换页面与筛选不写入方案', async () => {
    const editor = await openEditor()
    await clickButton('预览与调整参数')
    const library = useLibraryStore()
    const saved = library.exportBackup()
    expect(editor.get('button[aria-label="团队成员"]').attributes('aria-expanded')).toBe('false')
    await editor.get<HTMLInputElement>('input[placeholder="搜索菜单"]').setValue('成员')
    expect(editor.get('button[aria-label="团队成员"]').attributes('aria-expanded')).toBe('true')
    await editor.get<HTMLInputElement>('input[placeholder="搜索菜单"]').setValue('')
    expect(editor.get('button[aria-label="团队成员"]').attributes('aria-expanded')).toBe('false')
    await editor.get('button[aria-label="团队成员"]').trigger('click')
    await clickButton('成员列表')
    expect(editor.get('.page-title').text()).toBe('成员列表')
    await editor.get<HTMLInputElement>('input[aria-label="搜索示例成员"]').setValue('Lin')
    expect(editor.findAll('.member-row')).toHaveLength(1)
    expect(library.exportBackup()).toBe(saved)
    await clickButton('重播演示')
    expect(editor.get('.page-title').text()).toBe('工作台')
    expect(editor.get<HTMLInputElement>('input[placeholder="搜索菜单"]').element.value).toBe('')
    expect(library.exportBackup()).toBe(saved)
  })

  it('侧栏预览工具和面板互通，结构与动画进入需求，参数变化保护手写正文', async () => {
    const editor = await openEditor()
    const scheme = useLibraryStore().schemes[0]!
    await clickButton('预览与调整参数')
    await clickButton('布局工具')
    await chooseOption('[role="combobox"][aria-label="预览：侧栏位置"]', '右侧')
    expect(editor.get('[role="combobox"][aria-label="侧栏位置"]').text()).toContain('右侧')
    expect(scheme.description).toContain('sidebar on the right')
    await chooseOption('[role="combobox"][aria-label="顶栏关系"]', '侧栏贯穿全高')
    expect(editor.get('[role="combobox"][aria-label="预览：顶栏关系"]').text()).toContain('侧栏贯穿全高')
    expect(scheme.description).toContain('full height beside')
    await chooseOption('[role="combobox"][aria-label="滚动方式"]', '整页一起滚动')
    expect(scheme.description).toContain('sidebar and content together')
    const duration = editor.get('[role="slider"][aria-label="侧栏动画时长"]')
    await duration.trigger('keydown', { key: 'Home' })
    for (let step = 0; step < 12; step++)
      await duration.trigger('keydown', { key: 'ArrowRight' })
    expect(scheme.description).toContain('320ms')
    await editor.get('[role="switch"][aria-label="展开收起动画"]').trigger('click')
    expect(scheme.description).toContain('without animation')
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('保留审批权限要求。')
    await chooseOption('[role="combobox"][aria-label="菜单密度"]', '紧凑')
    expect(scheme.description).toBe('保留审批权限要求。')
    expect(scheme.isStale).toBe(true)
    await clickButton('恢复默认参数')
    expect(scheme.choices[0]!.parameters).toEqual(defaultParameters('sidebar'))
    expect(scheme.description).toBe('保留审批权限要求。')
  })

  it('图标栏通过子菜单导航，完全隐藏仍可打开，悬停不修改保存的收起状态', async () => {
    const editor = await openEditor()
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    await clickButton('预览与调整参数')
    await editor.get('button[aria-label="切换演示侧栏"]').trigger('click')
    await editor.get('button[aria-label="团队成员"]').trigger('click')
    await flushPromises()
    const popupChoice = [
      ...document.querySelectorAll<HTMLButtonElement>('[data-slot="popover-content"] button'),
    ].find(button => button.textContent?.trim() === '成员列表')
    expect(popupChoice).toBeDefined()
    popupChoice!.click()
    await flushPromises()
    expect(editor.get('.page-title').text()).toBe('成员列表')
    expect(scheme.choices[0]!.parameters.collapsed).toBe(true)
    await chooseOption('[role="combobox"][aria-label="收起形态"]', '完全隐藏')
    expect(editor.find('[aria-label="示例侧栏导航"]').exists()).toBe(false)
    await editor.get('button[aria-label="切换演示侧栏"]').trigger('click')
    expect(editor.find('[aria-label="示例侧栏导航"]').exists()).toBe(true)
    await chooseOption('[role="combobox"][aria-label="收起形态"]', '悬停展开')
    await editor.get('button[aria-label="切换演示侧栏"]').trigger('click')
    const saved = library.exportBackup()
    await editor.get('.sidebar-shell').trigger('pointerenter')
    expect(editor.find('input[placeholder="搜索菜单"]').exists()).toBe(true)
    editor.get<HTMLInputElement>('input[placeholder="搜索菜单"]').element.focus()
    await editor.get('.sidebar-shell').trigger('pointerleave')
    expect(editor.find('input[placeholder="搜索菜单"]').exists()).toBe(true)
    editor.get<HTMLButtonElement>('button[aria-label="切换演示侧栏"]').element.focus()
    await flushPromises()
    expect(editor.find('input[placeholder="搜索菜单"]').exists()).toBe(false)
    expect(library.exportBackup()).toBe(saved)
  })

  it('单组规则即时收拢其他分组，手机导航关闭不改变桌面折叠参数', async () => {
    const editor = await openEditor()
    const library = useLibraryStore()
    await clickButton('预览与调整参数')
    await editor.get('button[aria-label="团队成员"]').trigger('click')
    await chooseOption('[role="combobox"][aria-label="分组展开规则"]', '每次展开一个')
    expect(editor.get('button[aria-label="项目管理"]').attributes('aria-expanded')).toBe('false')
    expect(editor.get('button[aria-label="团队成员"]').attributes('aria-expanded')).toBe('true')
    await editor.get('button[aria-label="切换演示侧栏"]').trigger('click')
    const saved = library.exportBackup()
    await chooseOption('[role="combobox"][aria-label="预览设备"]', '手机')
    await editor.get('button[aria-label="打开手机导航"]').trigger('click')
    await flushPromises()
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('手机导航')
    await clickButton('成员列表')
    expect(editor.get('.page-title').text()).toBe('成员列表')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    await chooseOption('[role="combobox"][aria-label="预览设备"]', '桌面')
    expect(editor.get('button[aria-label="切换演示侧栏"]').attributes('aria-expanded')).toBe('false')
    expect(library.exportBackup()).toBe(saved)
  })

  it('全屏与页内共享页面、筛选和滚动，关闭后不重置；重播才清空临时体验', async () => {
    const editor = await openEditor()
    await clickButton('预览与调整参数')
    await clickButton('全部项目')
    await editor.get<HTMLInputElement>('input[aria-label="搜索示例项目"]').setValue('设计')
    const main = editor.get<HTMLElement>('[aria-label="示例页面内容"]')
    main.element.scrollTop = 40
    await main.trigger('scroll')
    await clickButton('全屏体验')
    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.querySelector('.page-title')?.textContent).toBe('全部项目')
    expect(dialog.querySelector<HTMLInputElement>('input[aria-label="搜索示例项目"]')?.value).toBe('设计')
    expect(dialog.querySelector('[aria-label="示例页面内容"]')?.scrollTop).toBe(40)
    await clickButton('退出全屏')
    expect(editor.get('.page-title').text()).toBe('全部项目')
    expect(editor.get<HTMLInputElement>('input[aria-label="搜索示例项目"]').element.value).toBe('设计')
    await clickButton('重播演示')
    expect(editor.get('.page-title').text()).toBe('工作台')
  })

  it('分栏比例双向同步并保存；切换示例和重播不改变方案，旧无比例选择可编辑', async () => {
    const editor = await openEditor(splitPane)
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    await clickButton('预览与调整参数')
    await editor.get('[role="separator"]').trigger('keydown', { key: 'End' })
    expect(editor.get('[role="slider"]').attributes('aria-valuenow')).toBe('65')
    expect(scheme.description).toContain('65%')
    expect(scheme.description).toContain('35%')
    await editor.get('[role="slider"]').trigger('keydown', { key: 'Home' })
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('30')
    expect(editor.get('.mini-master').attributes('style')).toContain('30%')
    const saved = library.exportBackup()
    await editor.get('.mini-master button:nth-of-type(2)').trigger('click')
    expect(editor.get('.mini-content-header strong').text()).toBe('前端词典')
    await clickButton('重播演示')
    expect(editor.get('.mini-content-header strong').text()).toBe('设计系统')
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('30')
    expect(library.exportBackup()).toBe(saved)
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('我的分栏要求。')
    await editor.get('[role="separator"]').trigger('keydown', { key: 'ArrowRight' })
    expect(scheme.description).toBe('我的分栏要求。')
    expect(scheme.isStale).toBe(true)
    await clickButton('恢复默认参数')
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('45')
    expect(editor.get('[role="slider"]').attributes('aria-valuenow')).toBe('45')
    expect(scheme.description).toBe('我的分栏要求。')
    delete scheme.choices[0]!.parameters.splitRatio
    await flushPromises()
    expect(editor.get('[role="separator"]').attributes('aria-valuenow')).toBe('45')
    await editor.get('[role="separator"]').trigger('keydown', { key: 'ArrowLeft' })
    expect(scheme.choices[0]!.parameters.splitRatio).toBe(44)
  })

  // AI modified: verify each layout through the actual editor, controls, description and persistent storage.
  it.each(additionalLayouts)('$demo 的直接操作与参数互通，重播保留布局，恢复默认保护手写要求', async (term) => {
    const editor = await openEditor(term)
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    await clickButton('预览与调整参数')
    if (term.demo === 'top-nav')
      await clickButton('居中限宽')
    for (const field of layoutNumberFields[parameterProfile(term)] ?? []) {
      const setting = layoutNumberSettings[field]
      const label = field === 'contentMaxWidth'
        ? '内容右边界'
        : setting.label
      const handle = `[role="separator"][aria-label="${label}"]`
      const slider = `[role="slider"][aria-label="${setting.label}"]`
      await editor.get(handle).trigger('keydown', { key: 'End' })
      expect(editor.get(slider).attributes('aria-valuenow')).toBe(String(setting.max))
      expect(scheme.choices[0]!.parameters[field]).toBe(setting.max)
      expect(scheme.description).toContain(String(setting.max))
      await editor.get(slider).trigger('keydown', { key: 'Home' })
      expect(editor.get(handle).attributes('aria-valuenow')).toBe(String(setting.min))
      expect(scheme.choices[0]!.parameters[field]).toBe(setting.min)
    }
    const saved = library.exportBackup()
    await clickButton('重播演示')
    expect(library.exportBackup()).toBe(saved)
    expect(JSON.parse(localStorage.getItem(storageKey)!).schemes[0].choices[0].parameters).toEqual(scheme.choices[0]!.parameters)
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('保留手写业务要求。')
    await clickButton('恢复默认参数')
    expect(scheme.choices[0]!.parameters).toEqual(defaultParameters(parameterProfile(term)))
    expect(scheme.description).toBe('保留手写业务要求。')
    expect(scheme.isStale).toBe(true)
  })

  it('主从列表换边仍调整列表占比；切换记录和重播只改变示例详情', async () => {
    const editor = await openEditor(additionalLayouts.find(term => term.demo === 'master-detail')!)
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    await clickButton('预览与调整参数')
    await clickButton('交换列表位置')
    expect(scheme.choices[0]!.parameters.masterPosition).toBe('right')
    expect(editor.get('.mini-admin-body').classes()).toContain('reversed')
    expect(editor.get('[aria-label="列表位置"]').text()).toBe('右侧')
    await editor.get('[role="separator"]').trigger('keydown', { key: 'ArrowLeft' })
    expect(scheme.choices[0]!.parameters.masterRatio).toBe(39)
    expect(scheme.description).toContain('39% to the record list')
    expect(scheme.description).toContain('list on the right')
    const saved = library.exportBackup()
    await editor.get('.mini-master button:nth-of-type(2)').trigger('click')
    expect(editor.get('.record-details').text()).toContain('North Studio')
    expect(editor.get('.record-details').text()).toContain('8,600')
    await clickButton('重播演示')
    expect(editor.get('.record-details').text()).toContain('Acme Inc.')
    expect(library.exportBackup()).toBe(saved)
  })

  it('顶部导航固定开关双向同步，临时菜单选择不改需求或存储', async () => {
    const editor = await openEditor(additionalLayouts.find(term => term.demo === 'top-nav')!)
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    await clickButton('预览与调整参数')
    await clickButton('导航固定顶部')
    expect(editor.get('[role="switch"]').attributes('aria-checked')).toBe('true')
    expect(editor.get('.sample-nav').classes()).toContain('pinned')
    expect(scheme.description).toContain('Keep navigation visible')
    await editor.get('[role="switch"]').trigger('click')
    expect(editor.get('.sample-nav').classes()).not.toContain('pinned')
    expect(scheme.description).toContain('navigation scroll with the page')
    const saved = library.exportBackup()
    await editor.findAll('[role=tab]').find(tab => tab.text() === '项目')!.trigger('mousedown', { button: 0 })
    expect(editor.get('.sample-content h4').text()).toBe('项目管理')
    await clickButton('重播演示')
    expect(editor.get('.sample-content h4').text()).toBe('工作台')
    expect(library.exportBackup()).toBe(saved)
  })

  it('本机保存失败时仍保留编辑文本并显示恢复提示', async () => {
    const editor = await openEditor()
    // AI modified: Happy DOM binds storage methods on access; replace the boundary to avoid leaking a spy.
    vi.stubGlobal('localStorage', {
      setItem: () => { throw new Error('Storage unavailable') },
    })
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('保存失败也不能丢失的描述。')
    expect(editor.get<HTMLTextAreaElement>('#scheme-description').element.value).toBe('保存失败也不能丢失的描述。')
    expect(editor.text()).toContain('保存失败，输入仍保留')
  })
  it('新方案默认英文，切换输出先预览，取消保留正文，确认后持久化', async () => {
    const editor = await openEditor()
    const scheme = useLibraryStore().schemes[0]!
    expect(scheme.outputLocale).toBe('en')
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('手机端抽屉需要全屏')
    await chooseChineseOutput(editor)
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('候选描述')
    expect(scheme.outputLocale).toBe('en')
    await clickButton('取消，保留原文')
    expect(scheme.description).toBe('手机端抽屉需要全屏')
    expect(editor.get('#scheme-output-locale').text()).toBe('English')
    expect(document.activeElement).toBe(editor.get('#scheme-output-locale').element)
    expect(scheme.outputLocale).toBe('en')
    await chooseChineseOutput(editor)
    await clickButton('确认替换描述')
    expect(scheme.outputLocale).toBe('zh')
    expect(scheme.description).toContain('默认展开')
    expect(JSON.parse(localStorage.getItem(storageKey)!).schemes[0].outputLocale).toBe('zh')
  })
})

// AI modified: exercise the visible supplement field, manual protection, persistence and failure boundaries together.
describe('方案页面补充输入', () => {
  it('规则选项保护手写正文；确认后重生成、语言切换和恢复都保留规则', async () => {
    const editor = await openEditor(interactions[0]!)
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    for (const term of interactions.slice(1)) {
      library.addChoice(scheme, {
        id: term.slug,
        termSlug: term.slug,
        target: term.slug,
        parameters: defaultParameters(parameterProfile(term)),
      }, catalog)
    }
    await editor.get('#scheme-description').setValue('原有手写描述')
    await editor.get('[data-page-rule="tabs"]').trigger('click')
    await editor.get('[data-page-rule="overlays"]').trigger('click')
    expect(scheme.pageRules).toEqual({ tabActivation: 'manual', overlayPolicy: 'coordinated' })
    expect(scheme.description).toBe('原有手写描述')
    expect(scheme.isStale).toBe(true)
    await clickButton('重新生成')
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('Always use manual activation')
    await clickButton('取消，保留原文')
    expect(scheme.description).toBe('原有手写描述')
    await clickButton('重新生成')
    await clickButton('确认替换描述')
    const english = scheme.description
    await clickButton('重新生成')
    expect(scheme.description).toBe(english)
    expect(english).toContain('open modal → open settings popover → visible tooltip → wide-screen drawer containing focus')
    await chooseChineseOutput(editor)
    await clickButton('确认替换描述')
    expect(scheme.description).toContain('标签一律手动激活')
    expect(scheme.description).not.toContain('通用 tabs 行为')
    expect(scheme.hasManualEdits).toBe(false)
    wrapper?.unmount()
    wrapper = undefined
    library.$patch({ schemes: [], isReady: false })
    library.hydrate(catalog)
    const restored = library.schemes[0]!
    expect(restored.pageRules).toEqual({ tabActivation: 'manual', overlayPolicy: 'coordinated' })
    wrapper = await mountSuspended(SchemeEditor, {
      props: { scheme: restored },
      attachTo: document.body,
    })
    expect(wrapper.get('[data-page-rule="tabs"]').attributes('aria-checked')).toBe('true')
    expect(wrapper.get('[data-page-rule="overlays"]').attributes('aria-checked')).toBe('true')
    await wrapper.get('[data-page-rule="tabs"]').trigger('click')
    await wrapper.get('[data-page-rule="overlays"]').trigger('click')
    expect(restored.description).toContain('通用 tabs 行为')
    expect(restored.description).not.toContain('## 页面浮层规则')
    expect(restored.pageRules).toEqual({})
  })
  it('规则保存失败保留当前选择，超长生成结果拒绝而不改变原方案', async () => {
    const editor = await openEditor(interactions[0]!)
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    vi.stubGlobal('localStorage', {
      setItem: () => { throw new Error('Unavailable') },
    })
    await editor.get('[data-page-rule="tabs"]').trigger('click')
    expect(scheme.pageRules?.tabActivation).toBe('manual')
    expect(editor.text()).toContain('保存失败，输入仍保留')
    scheme.pageRequirements = 'x'.repeat(100000)
    const before = JSON.stringify(scheme)
    expect(library.editPageRules(scheme, {}, catalog)).toBe(false)
    expect(JSON.stringify(scheme)).toBe(before)
  })
  it('补充自动保存；手写后修改需确认，取消保留，重新生成保留最新补充', async () => {
    const editor = await openEditor()
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    const notes = '切换客户关闭跟进抽屉；窄屏使用子视图。'
    expect(editor.get('[data-scheme-requirements]').text()).toContain('不会自动判定完整')
    expect(editor.get('[data-scheme-requirements]').text()).not.toContain('标签页采用自动')
    await editor.get('[data-scheme-requirements] textarea').setValue(notes)
    expect(editor.get<HTMLTextAreaElement>('#scheme-description').element.value).toContain(notes)
    expect(scheme.hasManualEdits).toBe(false)
    expect(JSON.parse(library.exportBackup()).schemes[0].pageRequirements).toBe(notes)
    await editor.get<HTMLTextAreaElement>('#scheme-description').setValue('我的手写正文')
    const revised = `${notes} 取消操作不改变客户状态。`
    await editor.get('[data-scheme-requirements] textarea').setValue(revised)
    expect(scheme.description).toBe('我的手写正文')
    expect(scheme.isStale).toBe(true)
    await clickButton('重新生成')
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain(revised)
    await clickButton('取消，保留原文')
    expect(scheme.description).toBe('我的手写正文')
    expect(scheme.pageRequirements).toBe(revised)
    await clickButton('重新生成')
    await clickButton('确认替换描述')
    expect(scheme.description).toContain(revised)
    expect(scheme.hasManualEdits).toBe(false)
    await chooseChineseOutput(editor)
    expect(document.querySelector('[role="alertdialog"]')?.textContent).toContain('页面补充要求')
    await clickButton('确认替换描述')
    expect(scheme.description).toContain(revised)
    wrapper?.unmount()
    wrapper = undefined
    library.$patch({ schemes: [], isReady: false })
    library.hydrate(catalog)
    expect(library.schemes[0]?.pageRequirements).toBe(revised)
    expect(library.schemes[0]?.description).toContain(revised)
  })
  it('仅有补充时仍可生成，清空补充后移除输出段落', async () => {
    const editor = await openEditor()
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    library.removeChoice(scheme, scheme.choices[0]!.id, catalog)
    await editor.get('[data-scheme-requirements] textarea').setValue('先明确页面范围。')
    await clickButton('重新生成')
    expect(scheme.description).toContain('先明确页面范围。')
    await editor.get('[data-scheme-requirements] textarea').setValue('')
    expect(scheme.description).not.toContain('Page requirements')
  })
  it('保存失败保留当前补充，超长输入或生成结果拒绝且不改变已有方案', async () => {
    const editor = await openEditor()
    const library = useLibraryStore()
    const scheme = library.schemes[0]!
    vi.stubGlobal('localStorage', {
      setItem: () => { throw new Error('Storage unavailable') },
    })
    await editor.get('[data-scheme-requirements] textarea').setValue('保留当前输入')
    expect(scheme.pageRequirements).toBe('保留当前输入')
    expect(editor.text()).toContain('保存失败，输入仍保留')
    const previous = JSON.stringify(scheme)
    expect(library.editPageRequirements(scheme, 'x'.repeat(10001), catalog)).toBe(false)
    expect(JSON.stringify(scheme)).toBe(previous)
    expect(library.editPageRequirements(scheme, '新要求', [
      {
        ...sidebar,
        en: {
          description: '',
          naming: '',
          usage: '',
          comparison: '',
          target: '',
          explanation: '',
          phrase: 'x'.repeat(100000),
        },
      },
    ])).toBe(false)
    expect(JSON.stringify(scheme)).toBe(previous)
  })
})
