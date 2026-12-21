import type { Scheme, Term } from '../types/glossary'
import { describe, expect, it } from 'vitest'
import { readBackup } from './backup'
import { defaultParameters, describeTerm, parameterProfile, searchTerms } from './glossary'
import { layoutNumberSettings } from './layout-parameters'
import { changeOutputLocale, describeScheme, findConflict, refreshDescription, regenerateDescription, reviewSchemeRequirements } from './schemes'

const sidebar: Term = {
  slug: 'sidebar',
  title: '可折叠侧栏',
  description: '后台导航',
  english: 'Sidebar',
  category: 'layout',
  aliases: ['侧边菜单'],
  keywords: ['左边菜单不动', '右边滚动'],
  demo: 'sidebar',
  order: 0,
  naming: '常用说法',
  usage: '多模块后台',
  comparison: '顶部导航',
  target: '页面整体',
  phrase: '采用可折叠侧栏。',
  sources: [],
}
const drawer: Term = {
  ...sidebar,
  slug: 'drawer',
  title: '详情抽屉',
  category: 'interaction',
  demo: 'drawer',
  english: 'Drawer',
  aliases: ['侧边详情'],
  order: 1,
}
const grid: Term = {
  ...sidebar,
  slug: 'grid',
  title: '卡片网格',
  demo: 'grid',
  english: 'Grid',
  aliases: [],
  order: 2,
}
const terms = [sidebar, drawer, grid]
const interactionTerms: Term[] = [
  'tabs',
  'modal',
  'popover',
  'tooltip',
  'drawer',
].map(slug => ({
  ...drawer,
  slug,
  demo: slug,
  phrase: `通用 ${slug} 条件分支`,
}))
function exampleScheme(): Scheme {
  return {
    outputLocale: 'zh',
    id: 'scheme-1',
    title: '订单后台',
    choices: [
      {
        id: 'choice-1',
        termSlug: 'sidebar',
        target: '页面整体',
        parameters: defaultParameters(),
      },
    ],
    description: '',
    hasManualEdits: false,
    isStale: false,
    updatedAt: '2026-10-27T00:00:00.000Z',
  }
}

// AI modified: protect explicit page decisions across every generation and backup entry point.
describe('页面交互规则', () => {
  function interactionScheme(): Scheme {
    return {
      ...exampleScheme(),
      pageRules: { tabActivation: 'manual', overlayPolicy: 'coordinated' },
      choices: interactionTerms.map(term => ({
        id: term.slug,
        termSlug: term.slug,
        target: `${term.slug} 对象`,
        parameters: {
          ...defaultParameters(parameterProfile(term)),
          direction: 'left',
          duration: 320,
        },
      })),
    }
  }
  it('重生成与语言切换直接使用规则，保留参数、补充和手写保护', () => {
    const scheme = interactionScheme()
    scheme.pageRequirements = '停用只影响本地示例。'
    const chinese = describeScheme(scheme, interactionTerms)
    expect(chinese).toContain('标签一律手动激活')
    expect(chinese).toContain('不改变已选面板、不发起面板加载')
    expect(chinese).not.toContain('通用 tabs 条件分支')
    expect(chinese).toContain('打开的模态框 → 打开的设置浮层 → 正在显示的文字提示 → 焦点位于其中的宽屏抽屉')
    expect(chinese).toContain('按住 Escape 的重复按键不继续关闭下层')
    expect(chinese).toContain('设置浮层与文字提示互斥')
    expect(chinese).toContain('从左侧展开，使用 320ms ease-out')
    expect(chinese).toContain(scheme.pageRequirements)
    expect(regenerateDescription(scheme, interactionTerms, false)).toBe(true)
    expect(regenerateDescription(scheme, interactionTerms, false)).toBe(true)
    expect(scheme.description).toBe(chinese)
    expect(scheme.description.split('## 页面浮层规则')).toHaveLength(2)
    scheme.description = '人工正文'
    scheme.hasManualEdits = true
    refreshDescription(scheme, interactionTerms)
    expect(scheme.description).toBe('人工正文')
    expect(regenerateDescription(scheme, interactionTerms, false)).toBe(false)
    expect(regenerateDescription(scheme, interactionTerms, true)).toBe(true)
    expect(scheme.description).toBe(chinese)
    expect(changeOutputLocale(scheme, interactionTerms, 'en', true)).toBe(true)
    expect(scheme.description).toContain('Always use manual activation')
    expect(scheme.description).toContain('open modal → open settings popover → visible tooltip → wide-screen drawer containing focus')
    expect(scheme.description).toContain('from the left with a 320ms ease-out')
    expect(scheme.description).not.toContain('Use Drawer.')
    const backup = {
      version: 1,
      favorites: [],
      schemes: [scheme],
    }
    expect(readBackup(JSON.stringify(backup), interactionTerms)).toEqual(backup)
  })
  it('旧方案和自由文本不隐式开启规则，取消规则恢复通用行为，非法规则拒绝导入', () => {
    const scheme = interactionScheme()
    delete scheme.pageRules
    scheme.pageRequirements = '标签一律手动激活；模态独占。'
    const legacy = describeScheme(scheme, interactionTerms)
    expect(legacy).toContain('通用 tabs 条件分支')
    expect(legacy).not.toContain('## 页面浮层规则')
    scheme.pageRules = { tabActivation: 'manual' }
    expect(describeScheme(scheme, interactionTerms)).toContain('通用 drawer 条件分支')
    scheme.pageRules = {}
    expect(describeScheme(scheme, interactionTerms)).toBe(legacy)
    for (const pageRules of [
      { tabActivation: 'auto' },
      { overlayPolicy: 'guess' },
      { unknown: true },
      null,
    ]) {
      expect(() => readBackup(JSON.stringify({
        version: 1,
        favorites: [],
        schemes: [
          { ...scheme, pageRules },
        ],
      }), interactionTerms)).toThrow()
    }
  })
  it('按实际词条缩减关闭顺序，缺失词条和空方案不生成幽灵浮层', () => {
    const scheme = interactionScheme()
    scheme.choices = scheme.choices.filter(choice => ['tooltip', 'drawer'].includes(choice.termSlug))
    const description = describeScheme(scheme, interactionTerms)
    expect(description).toContain('正在显示的文字提示 → 焦点位于其中的宽屏抽屉')
    expect(description).not.toContain('打开的模态框')
    expect(description).not.toContain('打开的设置浮层')
    expect(description).not.toContain('设置浮层与文字提示互斥')
    expect(describeScheme(scheme, [])).not.toContain('## 页面浮层规则')
    scheme.choices = []
    expect(describeScheme(scheme, interactionTerms)).toBe(`# ${scheme.title}`)
  })
})

// AI modified: parameterized drawer requirements must retain authored bilingual behavior without sample-domain leakage.
describe('抽屉描述采用词条内容', () => {
  it.each(['left', 'right'] as const)('保留双语行为并附加 %s 方向和动效参数', (direction) => {
    const customerDrawer: Term = {
      ...drawer,
      phrase: '打开非模态客户资料面板，关闭后焦点返回原按钮。',
      en: {
        description: '',
        naming: '',
        usage: '',
        comparison: '',
        target: '',
        explanation: '',
        phrase: 'Open a nonmodal customer profile; return focus to the trigger on close.',
      },
    }
    const parameters = {
      ...defaultParameters('drawer'),
      direction,
      duration: 320,
      easing: 'linear' as const,
    }
    const chinese = describeTerm(customerDrawer, parameters, 'zh')
    const english = describeTerm(customerDrawer, parameters, 'en')
    expect(chinese).toContain(customerDrawer.phrase)
    expect(english).toContain(customerDrawer.en!.phrase)
    expect(chinese).toContain(direction === 'left'
      ? '从左侧'
      : '从右侧')
    expect(english).toContain(`from the ${direction}`)
    for (const requirement of [chinese, english]) {
      expect(requirement).toContain('320ms linear')
      expect(requirement).not.toMatch(/订单|order/i)
    }
    expect(chinese).toContain('减少动态效果时直接切换')
    expect(english).toContain('reduced motion')
    const scheme = exampleScheme()
    scheme.choices = [
      {
        id: 'customer-details',
        termSlug: 'drawer',
        target: '客户资料',
        parameters,
      },
    ]
    expect(describeScheme(scheme, [customerDrawer], 'zh')).toContain(chinese)
    expect(describeScheme(scheme, [customerDrawer], 'en')).toContain(english)
  })
})

describe('需求描述保护', () => {
  it('未编辑时参数变化会进入生成描述', () => {
    const scheme = exampleScheme()
    scheme.choices[0]!.parameters.width = 280
    refreshDescription(scheme, terms)
    expect(scheme.description).toContain('280px')
    expect(scheme.isStale).toBe(false)
  })
  it('手写后更改参数、取消重生成、再确认替换', () => {
    const scheme = exampleScheme()
    scheme.description = '保留我的业务要求：订单金额只对管理员显示。'
    scheme.hasManualEdits = true
    scheme.choices[0]!.parameters.collapsed = true
    refreshDescription(scheme, terms)
    expect(scheme.isStale).toBe(true)
    const original = scheme.description
    expect(regenerateDescription(scheme, terms, false)).toBe(false)
    expect(scheme.description).toBe(original)
    expect(scheme.isStale).toBe(true)
    expect(regenerateDescription(scheme, terms, true)).toBe(true)
    expect(scheme.description).toContain('默认收起')
    expect(scheme.description).not.toContain('订单金额')
    expect(scheme.hasManualEdits).toBe(false)
    expect(scheme.isStale).toBe(false)
  })
  it('同对象的不同效果可共存，只有相同效果需要确认更新', () => {
    const scheme = exampleScheme()
    const choice = {
      id: 'choice-2',
      termSlug: 'grid',
      target: '页面整体',
      parameters: defaultParameters(),
    }
    expect(findConflict(scheme, choice)).toBeUndefined()
    expect(findConflict(scheme, { ...choice, termSlug: 'sidebar' })?.id).toBe('choice-1')
    expect(findConflict(scheme, { ...choice, termSlug: 'sidebar', target: '订单列表' })).toBeUndefined()
    expect(findConflict(scheme, { ...choice, termSlug: 'drawer' })).toBeUndefined()
    expect(findConflict(scheme, { ...choice, id: 'choice-1', termSlug: 'sidebar' })).toBeUndefined()
  })
})

describe('本地备份边界', () => {
  it('完整保留手写状态与参数，支持往返', () => {
    const scheme = exampleScheme()
    scheme.description = '用户手写内容'
    scheme.hasManualEdits = true
    scheme.isStale = true
    const backup = {
      version: 1,
      favorites: ['sidebar'],
      schemes: [scheme],
    }
    expect(readBackup(JSON.stringify(backup), terms)).toEqual(backup)
  })
  it.each([
    '{broken',
    JSON.stringify({ version: 2, favorites: [], schemes: [] }),
    JSON.stringify({
      version: 1,
      favorites: ['missing'],
      schemes: [],
    }),
    JSON.stringify({
      version: 1,
      favorites: [],
      schemes: [
        {
          ...exampleScheme(),
          choices: [
            {
              id: 'x',
              termSlug: 'sidebar',
              target: '页面',
              parameters: {
                ...defaultParameters(),
                duration: 5000,
              },
            },
          ],
        },
      ],
    }),
    JSON.stringify({
      version: 1,
      favorites: [],
      schemes: [
        exampleScheme(),
        exampleScheme(),
      ],
    }),
  ])('拒绝无效备份 %s', (text) => {
    expect(() => readBackup(text, terms)).toThrow()
  })
})

describe('可解释的关键词搜索', () => {
  it('支持别名、英文大小写、多个描述词及分类组合', () => {
    expect(searchTerms(terms, 'SIDEBAR')[0]?.slug).toBe('sidebar')
    expect(searchTerms(terms, '侧边菜单')[0]?.slug).toBe('sidebar')
    expect(searchTerms(terms, '左边菜单不动 右边滚动', 'layout')[0]?.slug).toBe('sidebar')
    expect(searchTerms(terms, 'SIDEBAR', 'motion')).toEqual([])
    expect(searchTerms(terms, '不存在的效果')).toEqual([])
  })
  it('输出包括明确的作用对象', () => {
    expect(describeScheme(exampleScheme(), terms)).toContain('## 页面整体')
  })
})

// AI modified: migration and language changes must preserve authored text until explicit acceptance.
describe('输出语言与旧备份兼容', () => {
  it('旧备份按中文读取，正文和手写状态不变', () => {
    const { outputLocale: _locale, ...legacy } = exampleScheme()
    legacy.description = '业务补充：保留审批记录'
    legacy.hasManualEdits = true
    const restored = readBackup(JSON.stringify({
      version: 1,
      favorites: ['sidebar'],
      schemes: [legacy],
    }), terms)
    expect(restored.schemes[0]).toEqual({ ...legacy, outputLocale: 'zh' })
  })
  it('取消语言替换不改正文、语言和待更新状态；确认后才替换', () => {
    const scheme = exampleScheme()
    scheme.description = '手写业务内容'
    scheme.hasManualEdits = true
    scheme.isStale = true
    const before = structuredClone(scheme)
    expect(describeScheme(scheme, terms, 'en')).toContain('240px')
    expect(scheme).toEqual(before)
    expect(changeOutputLocale(scheme, terms, 'en', false)).toBe(false)
    expect(scheme).toEqual(before)
    expect(changeOutputLocale(scheme, terms, 'en', true)).toBe(true)
    expect(scheme.outputLocale).toBe('en')
    expect(scheme.description).toContain('# 订单后台')
    expect(scheme.description).toContain('## 页面整体')
    expect(scheme.description).toContain('expanded by default')
    expect(scheme.description).not.toContain('手写业务内容')
    expect(scheme.hasManualEdits).toBe(false)
    expect(scheme.isStale).toBe(false)
    expect(readBackup(JSON.stringify({
      version: 1,
      favorites: [],
      schemes: [scheme],
    }), terms).schemes[0]).toEqual(scheme)
  })
})

// AI modified: proportions are optional for legacy backups, but explicit new requirements stay bounded.
describe('分栏比例兼容与描述', () => {
  const splitPane: Term = {
    ...sidebar,
    slug: 'split-pane',
    demo: 'split-pane',
    english: 'Split pane',
  }
  it('新比例进入双语描述，旧备份原样保留，显式比例可导入导出', () => {
    const scheme = exampleScheme()
    scheme.choices[0]!.termSlug = splitPane.slug
    scheme.description = '保留旧的手写要求'
    scheme.hasManualEdits = true
    const backup = {
      version: 1,
      favorites: [],
      schemes: [scheme],
    }
    const old = readBackup(JSON.stringify(backup), [splitPane])
    expect(old).toEqual(backup)
    expect(old.schemes[0]!.choices[0]!.parameters.splitRatio).toBeUndefined()
    expect(describeTerm(splitPane, scheme.choices[0]!.parameters, 'zh')).toBe(splitPane.phrase)
    scheme.choices[0]!.parameters.splitRatio = 62
    const restored = readBackup(JSON.stringify(backup), [splitPane])
    expect(restored).toEqual(backup)
    expect(describeTerm(splitPane, restored.schemes[0]!.choices[0]!.parameters, 'zh')).toContain('左侧区域占 62%，右侧区域占 38%')
    expect(describeTerm(splitPane, restored.schemes[0]!.choices[0]!.parameters, 'en')).toContain('left pane to 62% and the right pane to 38%')
  })
  it.each([29, 66, 45.5, '45', null])('拒绝越界或错误类型的比例 %s', (splitRatio) => {
    const scheme = exampleScheme()
    const backup = {
      version: 1,
      favorites: [],
      schemes: [
        {
          ...scheme,
          choices: [
            {
              ...scheme.choices[0],
              parameters: {
                ...defaultParameters(),
                splitRatio,
              },
            },
          ],
        },
      ],
    }
    expect(() => readBackup(JSON.stringify(backup), terms)).toThrow()
  })
})

// AI modified: new layout fields remain optional in version-one backups and never rewrite legacy text.
describe('六种布局参数的兼容与需求描述', () => {
  it.each([
    'card-grid',
    'masonry',
    'top-nav',
    'master-detail',
    'sticky-header',
    'holy-grail',
  ])('%s 的旧参数原样读取，新参数完整往返', (demo) => {
    const term = { ...sidebar, slug: demo, demo }
    const scheme = exampleScheme()
    scheme.choices[0]!.termSlug = demo
    scheme.description = '我的旧需求'
    scheme.hasManualEdits = true
    const backup = {
      version: 1,
      favorites: [],
      schemes: [scheme],
    }
    expect(readBackup(JSON.stringify(backup), [term])).toEqual(backup)
    expect(describeTerm(term, defaultParameters())).toBe(term.phrase)
    scheme.choices[0]!.parameters = defaultParameters(parameterProfile(term))
    expect(readBackup(JSON.stringify(backup), [term])).toEqual(backup)
    expect(describeTerm(term, scheme.choices[0]!.parameters)).not.toBe(term.phrase)
    expect(scheme.description).toBe('我的旧需求')
  })
  it('校验全部新增数字参数和枚举，拒绝错误备份', () => {
    const scheme = exampleScheme()
    const invalidSettings: Record<string, unknown>[] = []
    for (const [field, limits] of Object.entries(layoutNumberSettings)) {
      for (const invalid of [
        limits.min - 1,
        limits.max + 1,
        limits.min + 0.5,
        String(limits.min),
        null,
      ])
        invalidSettings.push({ [field]: invalid })
    }
    invalidSettings.push({ contentWidthMode: 'wide' }, { masterPosition: 'center' }, { navSticky: 'true' })
    for (const invalid of invalidSettings) {
      scheme.choices[0]!.parameters = {
        ...defaultParameters(),
        ...invalid,
      }
      expect(() => readBackup(JSON.stringify({
        version: 1,
        favorites: [],
        schemes: [scheme],
      }), terms)).toThrow()
    }
  })
  it('左右交换保留列表含义，通栏不输出无效限宽，瀑布流明确纵向顺序', () => {
    const master = { ...sidebar, demo: 'master-detail' }
    const parameters = {
      ...defaultParameters('master-detail'),
      masterRatio: 42,
      masterPosition: 'right' as const,
    }
    expect(describeTerm(master, parameters)).toContain('列表区域占 42%，详情区域使用剩余 58%')
    expect(describeTerm(master, parameters)).toContain('列表位于右侧')
    expect(describeTerm(master, parameters, 'en')).toContain('42% to the record list')
    const topNav = { ...sidebar, demo: 'top-nav' }
    expect(describeTerm(topNav, defaultParameters('top-nav'))).not.toContain('1120')
    expect(describeTerm(topNav, {
      ...defaultParameters('top-nav'),
      contentWidthMode: 'contained',
      contentMaxWidth: 960,
    }, 'en')).toContain('960px')
    expect(describeTerm({ ...sidebar, demo: 'masonry' }, defaultParameters('masonry'))).toContain('先纵向后横向')
  })
})

// AI modified: extended sidebar behavior must round-trip without silently rewriting legacy choices.
describe('侧栏行为参数与旧方案兼容', () => {
  it('旧备份原样保留，新侧栏设置完整导入导出并生成双语要求', () => {
    const scheme = exampleScheme()
    scheme.description = '旧侧栏手写要求'
    scheme.hasManualEdits = true
    const backup = {
      version: 1,
      favorites: [],
      schemes: [scheme],
    }
    expect(readBackup(JSON.stringify(backup), terms)).toEqual(backup)
    expect(describeTerm(sidebar, defaultParameters())).toBe(`${sidebar.phrase}侧栏宽度为 240px，默认展开。`)
    scheme.choices[0]!.parameters = {
      ...defaultParameters('sidebar'),
      sidebarPosition: 'right',
      sidebarCollapseMode: 'hover',
      sidebarGroupMode: 'single',
    }
    expect(readBackup(JSON.stringify(backup), terms)).toEqual(backup)
    const zh = describeTerm(sidebar, scheme.choices[0]!.parameters)
    const en = describeTerm(sidebar, scheme.choices[0]!.parameters, 'en')
    expect(zh).toContain('侧栏位于右侧')
    expect(zh).toContain('每次只展开一个')
    expect(en).toContain('keyboard focus')
    expect(en).toContain('200ms')
    expect(en).toContain('On phones')
    const legacyTerm = { ...sidebar, phrase: '采用可折叠侧栏，顶部导航固定，主内容区域独立滚动。' }
    const scrolling = describeTerm(legacyTerm, { ...scheme.choices[0]!.parameters, sidebarScrollMode: 'page' })
    expect(scrolling).toContain('侧栏与正文随页面一起滚动')
    expect(scrolling).not.toContain('顶部导航固定')
    expect(scrolling).not.toContain('主内容区域独立滚动')
    expect(scheme.description).toBe('旧侧栏手写要求')
  })
  it.each([
    { sidebarPosition: 'top' },
    { sidebarDensity: 'tiny' },
    { sidebarCollapseMode: 'off' },
    { sidebarHeaderMode: 'bottom' },
    { sidebarScrollMode: 'fixed' },
    { sidebarGroupMode: 'all' },
    { sidebarAnimation: 'yes' },
    { sidebarDuration: 79 },
    { sidebarDuration: 601 },
    { sidebarDuration: 200.5 },
  ])('拒绝无效侧栏设置 %j', (invalid) => {
    const scheme = exampleScheme()
    const backup = {
      version: 1,
      favorites: [],
      schemes: [
        {
          ...scheme,
          choices: [
            {
              ...scheme.choices[0],
              parameters: {
                ...defaultParameters(),
                ...invalid,
              },
            },
          ],
        },
      ],
    }
    expect(() => readBackup(JSON.stringify(backup), terms)).toThrow()
  })
})

// AI modified: page decisions survive language/regeneration paths while prompts stay outside exported prose.
describe('页面补充要求与生成前检查', () => {
  it('旧方案保持不变，补充原文进入双语结果并可备份往返，清空不留下标题', () => {
    const scheme = exampleScheme()
    const oldDescription = describeScheme(scheme, terms)
    const oldBackup = {
      version: 1,
      favorites: [],
      schemes: [scheme],
    }
    expect(readBackup(JSON.stringify(oldBackup), terms).schemes[0]).not.toHaveProperty('pageRequirements')
    scheme.pageRequirements = '客户选择只更新主详情。\n跟进记录打开抽屉；窄屏改为子视图。'
    for (const locale of ['zh', 'en'] as const) {
      const description = describeScheme(scheme, terms, locale)
      expect(description).toContain(scheme.pageRequirements)
      expect(description).toContain(locale === 'zh'
        ? '## 页面补充要求'
        : '## Page requirements')
      for (const question of reviewSchemeRequirements(scheme, terms))
        expect(description).not.toContain(question)
    }
    expect(readBackup(JSON.stringify(oldBackup), terms).schemes[0]?.pageRequirements).toBe(scheme.pageRequirements)
    scheme.description = '保留手写正文'
    scheme.hasManualEdits = true
    refreshDescription(scheme, terms)
    expect(scheme.description).toBe('保留手写正文')
    expect(scheme.isStale).toBe(true)
    expect(changeOutputLocale(scheme, terms, 'en', false)).toBe(false)
    expect(changeOutputLocale(scheme, terms, 'en', true)).toBe(true)
    expect(scheme.description).toContain(scheme.pageRequirements)
    scheme.pageRequirements = '  '
    expect(describeScheme(scheme, terms, 'zh')).toBe(oldDescription)
    scheme.pageRequirements = 'x'.repeat(10001)
    expect(() => readBackup(JSON.stringify(oldBackup), terms)).toThrow()
  })
  it('按实际效果提示标签、浮层和关闭关系；移除效果后提示更新', () => {
    const scheme = exampleScheme()
    const selectedSlugs = [
      'master-detail',
      'tabs',
      'drawer',
      'popover',
      'tooltip',
      'modal',
    ]
    scheme.choices = selectedSlugs.map((termSlug, index) => ({
      id: String(index),
      termSlug,
      target: '页面',
      parameters: defaultParameters(),
    }))
    const questions = reviewSchemeRequirements(scheme, terms)
    expect(questions.some(question => question.includes('自动还是手动激活'))).toBe(true)
    expect(questions.some(question => question.includes('即时生效'))).toBe(true)
    expect(questions.some(question => question.includes('多个浮层'))).toBe(true)
    expect(questions.some(question => question.includes('处理中'))).toBe(true)
    scheme.choices = [
      {
        id: 'drawer',
        termSlug: 'drawer',
        target: '详情',
        parameters: defaultParameters(),
      },
    ]
    const drawerQuestions = reviewSchemeRequirements(scheme, terms)
    expect(drawerQuestions.some(question => question.includes('覆盖还是挤压'))).toBe(true)
    expect(drawerQuestions.some(question => question.includes('自动还是手动激活'))).toBe(false)
    expect(drawerQuestions.some(question => question.includes('多个浮层'))).toBe(false)
    scheme.choices = []
    expect(reviewSchemeRequirements(scheme, terms)).toEqual([])
  })
})
