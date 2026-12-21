import type { Category, DemoParameters, Locale, ParameterProfile, Term } from '../types/glossary'
import { layoutDefaults } from './layout-parameters'

export const categories: { id: Category, label: string, short: string }[] = [
  { id: 'layout', label: '布局', short: '组织空间' },
  { id: 'motion', label: '动效', short: '表达变化' },
  { id: 'visual', label: '视觉风格', short: '建立层级' },
  { id: 'interaction', label: '交互模式', short: '完成任务' },
]
export function defaultParameters(profile: ParameterProfile = 'none'): DemoParameters {
  return {
    duration: 240,
    direction: 'right',
    easing: 'ease-out',
    width: 240,
    collapsed: false,
    // AI modified: new choices explicitly adopt layout defaults; old saved choices stay untouched.
    ...layoutDefaults[profile],
  }
}
export function parameterProfile(term: Term): ParameterProfile {
  if (term.category === 'layout' && Object.hasOwn(layoutDefaults, term.demo))
    return term.demo as ParameterProfile
  if (term.demo === 'sidebar')
    return 'sidebar'
  if (term.demo === 'drawer')
    return 'drawer'
  if (term.category === 'motion')
    return 'motion'
  return 'none'
}
export function describeTerm(term: Term, parameters: DemoParameters, locale: Locale = 'zh', phraseOverride?: string): string {
  // AI modified: explicit page decisions replace generic behavior before parameters are appended.
  const authoredPhrase = phraseOverride ?? (locale === 'en'
    ? (term.en?.phrase ?? `Use ${term.english}.`)
    : term.phrase)
  const profile = parameterProfile(term)
  // AI modified: optional layout settings extend requirements without silently changing legacy choices.
  const layoutDetails: string[] = []
  const en = locale === 'en'
  if (profile === 'sidebar') {
    if (parameters.sidebarPosition !== undefined) {
      layoutDetails.push(en
        ? `Place the sidebar on the ${parameters.sidebarPosition}.`
        : `侧栏位于${parameters.sidebarPosition === 'left'
          ? '左'
          : '右'}侧。`)
    }
    if (parameters.sidebarDensity !== undefined) {
      layoutDetails.push(en
        ? `Use ${parameters.sidebarDensity} menu spacing.`
        : `菜单使用${parameters.sidebarDensity === 'compact'
          ? '紧凑'
          : '舒适'}间距。`)
    }
    if (parameters.sidebarCollapseMode !== undefined) {
      const modes = {
        icons: en ? 'Keep an icon rail when collapsed; open submenus in a labeled popover.' : '收起后保留图标栏，点击父级图标弹出文字子菜单。',
        hidden: en ? 'Hide the collapsed sidebar completely and retain an open button in the header.' : '收起后完全隐藏侧栏，顶栏保留打开按钮。',
        hover: en ? 'Keep an icon rail and temporarily reveal labels on hover or keyboard focus.' : '收起后保留图标栏，悬停或键盘聚焦时临时展开。',
      }
      layoutDetails.push(modes[parameters.sidebarCollapseMode])
    }
    if (parameters.sidebarHeaderMode !== undefined) {
      layoutDetails.push(parameters.sidebarHeaderMode === 'across'
        ? (en ? 'Let the header span above the sidebar and content.' : '顶栏贯穿顶部，侧栏位于其下方。')
        : (en ? 'Let the sidebar span the full height beside the header and content.' : '侧栏贯穿全高，顶栏位于正文上方。'))
    }
    if (parameters.sidebarScrollMode !== undefined) {
      layoutDetails.push(parameters.sidebarScrollMode === 'independent'
        ? (en ? 'Keep navigation visible while the content scrolls independently; allow long menus to scroll.' : '侧栏保持可见，正文独立滚动；长菜单可独立滚动。')
        : (en ? 'Scroll the sidebar and content together with the sample page; allow long menus to scroll internally.' : '侧栏与正文随页面一起滚动；长菜单仍可在侧栏内滚动。'))
    }
    if (parameters.sidebarGroupMode !== undefined) {
      layoutDetails.push(parameters.sidebarGroupMode === 'single'
        ? (en ? 'Expand one menu group at a time.' : '菜单每次只展开一个分组。')
        : (en ? 'Allow multiple menu groups to remain expanded.' : '允许多个菜单分组同时展开。'))
    }
    if (parameters.sidebarAnimation !== undefined || parameters.sidebarDuration !== undefined) {
      layoutDetails.push(parameters.sidebarAnimation === false
        ? (en ? 'Switch sidebar states without animation.' : '展开收起不使用动画。')
        : (en
            ? `Animate sidebar changes over ${parameters.sidebarDuration ?? 200}ms; switch immediately when reduced motion is requested.`
            : `展开收起动画为 ${parameters.sidebarDuration ?? 200}ms；减少动态效果时直接切换。`))
    }
    // AI modified: whole-page scrolling replaces the old fixed-header assumption only when explicitly chosen.
    const phrase = parameters.sidebarScrollMode === 'page'
      ? (en ? 'Use a collapsible sidebar to organize page navigation.' : '采用可折叠侧栏组织页面导航。')
      : authoredPhrase
    const base = en
      ? `${phrase} Set the sidebar width to ${parameters.width}px, ${parameters.collapsed ? 'collapsed' : 'expanded'} by default.`
      : `${phrase}侧栏宽度为 ${parameters.width}px，默认${parameters.collapsed ? '收起' : '展开'}。`
    if (layoutDetails.length)
      layoutDetails.push(en ? 'On phones, use a navigation drawer with a dismissible overlay and close it after selecting a page.' : '手机端使用带遮罩的导航抽屉，选择页面后收起。')
    return [base, ...layoutDetails].join(en ? ' ' : '')
  }
  if (profile === 'card-grid' && parameters.cardMinWidth !== undefined) {
    layoutDetails.push(en
      ? `Use responsive equal-width cards with a minimum width of ${parameters.cardMinWidth}px; reduce columns on narrow screens.`
      : `卡片等宽并响应式分列，最小宽度为 ${parameters.cardMinWidth}px，窄屏减少列数。`)
  }
  if (profile === 'masonry' && parameters.columnWidth !== undefined) {
    layoutDetails.push(en
      ? `Use responsive columns with a target width of ${parameters.columnWidth}px, preserving top-to-bottom reading order and varied card heights.`
      : `以 ${parameters.columnWidth}px 为目标列宽响应式分列，保留卡片高低错落与先纵向后横向的阅读顺序。`)
  }
  if ((profile === 'card-grid' || profile === 'masonry') && parameters.collectionGap !== undefined) {
    layoutDetails.push(en
      ? `Use a uniform gap of ${parameters.collectionGap}px.`
      : `统一间距为 ${parameters.collectionGap}px。`)
  }
  if (profile === 'top-nav') {
    if (parameters.navHeight !== undefined) {
      layoutDetails.push(en
        ? `Set the navigation height to ${parameters.navHeight}px.`
        : `导航栏高度为 ${parameters.navHeight}px。`)
    }
    if (parameters.contentWidthMode !== undefined) {
      layoutDetails.push(parameters.contentWidthMode === 'fluid'
        ? (en ? 'Let the content fill the available width.' : '正文使用通栏宽度。')
        : (en
            ? `Center the content with a maximum width of ${parameters.contentMaxWidth ?? 1120}px; fit narrow screens.`
            : `正文居中，最大宽度为 ${parameters.contentMaxWidth ?? 1120}px，窄屏适应可用宽度。`))
    }
    if (parameters.navSticky !== undefined) {
      layoutDetails.push(parameters.navSticky
        ? (en ? 'Keep navigation visible at the top while scrolling.' : '滚动时导航固定在顶部。')
        : (en ? 'Let navigation scroll with the page.' : '导航随页面滚动。'))
    }
  }
  if (profile === 'master-detail') {
    if (parameters.masterRatio !== undefined) {
      layoutDetails.push(en
        ? `Allocate ${parameters.masterRatio}% to the record list and the remaining ${100 - parameters.masterRatio}% to its details.`
        : `列表区域占 ${parameters.masterRatio}%，详情区域使用剩余 ${100 - parameters.masterRatio}%。`)
    }
    if (parameters.masterPosition !== undefined) {
      layoutDetails.push(en
        ? `Place the list on the ${parameters.masterPosition}; selecting a record updates its details.`
        : `列表位于${parameters.masterPosition === 'left'
          ? '左'
          : '右'}侧，选中记录后展示对应详情。`)
    }
  }
  if (profile === 'sticky-header') {
    if (parameters.tableHeight !== undefined) {
      layoutDetails.push(en
        ? `Set the table's scroll viewport height to ${parameters.tableHeight}px.`
        : `表格滚动区域高度为 ${parameters.tableHeight}px。`)
    }
    if (parameters.stickyOffset !== undefined) {
      layoutDetails.push(en
        ? `Keep the table header ${parameters.stickyOffset}px below the top of its scroll container.`
        : `表头吸顶位置距离滚动容器顶部 ${parameters.stickyOffset}px。`)
    }
  }
  if (profile === 'holy-grail') {
    if (parameters.leftRailWidth !== undefined) {
      layoutDetails.push(en
        ? `Set the left sidebar width to ${parameters.leftRailWidth}px.`
        : `左侧栏宽度为 ${parameters.leftRailWidth}px。`)
    }
    if (parameters.rightRailWidth !== undefined) {
      layoutDetails.push(en
        ? `Set the right sidebar width to ${parameters.rightRailWidth}px.`
        : `右侧栏宽度为 ${parameters.rightRailWidth}px。`)
    }
    if (layoutDetails.length)
      layoutDetails.push(en ? 'Let the center fill the remaining space while retaining readable content on narrow screens.' : '中央区域自适应剩余空间，窄屏时保持正文可读。')
  }
  if (layoutDetails.length) {
    return [
      authoredPhrase,
      ...layoutDetails,
    ].join(en ? ' ' : '')
  }
  // AI modified: output locale is explicit and independent from the interface locale.
  if (locale === 'en') {
    const phrase = authoredPhrase
    // AI modified: legacy choices without a ratio keep their original description until adjusted.
    if (profile === 'split-pane' && parameters.splitRatio !== undefined)
      return `${phrase} Set the left pane to ${parameters.splitRatio}% and the right pane to ${100 - parameters.splitRatio}%.`
    // AI modified: use the authored behavior in both languages instead of injecting the demo's order domain.
    if (profile === 'drawer')
      return `${phrase} Open from the ${parameters.direction} with a ${parameters.duration}ms ${parameters.easing} transition; switch immediately when reduced motion is requested.`
    if (profile === 'motion') {
      return `${phrase} ${term.demo === 'slide'
        ? `Enter from the ${parameters.direction}. `
        : ''}Use a ${parameters.duration}ms ${parameters.easing} transition. Show the final state immediately when reduced motion is requested.`
    }
    return phrase
  }
  if (profile === 'split-pane' && parameters.splitRatio !== undefined)
    return `${authoredPhrase}左侧区域占 ${parameters.splitRatio}%，右侧区域占 ${100 - parameters.splitRatio}%。`
  if (profile === 'drawer') {
    return `${authoredPhrase}从${parameters.direction === 'right'
      ? '右'
      : '左'}侧展开，使用 ${parameters.duration}ms ${parameters.easing} 过渡；减少动态效果时直接切换。`
  }
  if (profile === 'motion') {
    const direction = term.demo === 'slide'
      ? `从${parameters.direction === 'right'
        ? '右'
        : '左'}侧进入。`
      : ''
    return `${authoredPhrase}${direction}单次过渡时长为 ${parameters.duration}ms，使用 ${parameters.easing} 缓动；减少动态效果时直接呈现结束状态。`
  }
  return authoredPhrase
}
// AI modified: rank curated phrases locally rather than promising arbitrary semantic search.
export function searchTerms(terms: Term[], query: string, category = 'all'): Term[] {
  const words = query.trim().toLocaleLowerCase().split(/\s+/u).filter(Boolean)
  return terms.filter(term => category === 'all' || term.category === category)
    .map((term) => {
      const names = [term.title, term.english, ...term.aliases].join(' ').toLocaleLowerCase()
      const clues = [
        term.description,
        term.en?.description ?? '',
        term.en?.usage ?? '',
        ...term.keywords,
      ].join(' ').toLocaleLowerCase()
      const scores = words.map(word => names.includes(word)
        ? 5
        : clues.includes(word)
          ? 2
          : 0)
      return {
        term,
        score: scores.every(score => score > 0)
          ? scores.reduce<number>((sum, score) => sum + score, 0)
          : -1,
      }
    })
    .filter(match => match.score >= 0)
    .sort((a, b) => b.score - a.score || a.term.order - b.term.order)
    .map(match => match.term)
}
