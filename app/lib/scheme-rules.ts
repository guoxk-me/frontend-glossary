import type { Locale, PageRules, Scheme, Term } from '../types/glossary'

// AI modified: page policies own their bilingual behavior, not fragile replacements in generated prose.
const manualTabs = {
  zh: '在同一位置用水平标签页切换相关内容，每次显示一个面板，并明确选中状态与键盘焦点。标签一律手动激活：Tab 进入当前标签，左右方向键只移动标签焦点，不改变已选面板、不发起面板加载；Enter 或空格激活焦点所在的标签，点击直接激活。内容已缓存、即时可用和需要等待时均使用同一规则。Tab 离开标签组后进入当前已选面板。为标签与面板建立可访问关联，隐藏面板中的控件不可进入键盘焦点顺序。',
  en: 'Use horizontal tabs to switch related content in one location, showing one panel at a time with distinct selection and keyboard focus. Always use manual activation: Tab enters the current tab; Left and Right Arrow only move focus without changing the selected panel or starting a panel load. Enter or Space activates the focused tab; clicking activates it directly. Apply the same rule to cached, immediately available and loading content. Tab leaves the tab group for the currently selected panel. Expose the tab-panel relationships and exclude hidden-panel controls from keyboard focus order.',
}
const overlayPriority = [
  'modal',
  'popover',
  'tooltip',
  'drawer',
] as const
const overlayPhrases: Record<typeof overlayPriority[number], Record<Locale, string>> = {
  modal: {
    zh: '点击操作按钮打开带标题、操作说明、取消和确认入口的模态对话框，先关闭其他浮层并直接将焦点移到取消按钮。背景不可操作，Tab 与 Shift+Tab 在框内移动。Escape 只取消当前模态，不执行确认操作；关闭后将焦点返回仍存在的触发按钮，触发按钮消失时按页面补充要求使用后备焦点，不恢复旧浮层。',
    en: 'Open a modal dialog with a title, action description, Cancel and Confirm controls. Close other overlays first and move focus directly to Cancel. Keep the background inert and Tab and Shift+Tab inside the dialog. Escape cancels only this modal without confirming the action. Return focus to the existing trigger on close, or use the fallback specified in the page requirements if it disappeared. Do not restore prior overlays.',
  },
  popover: {
    zh: '点击设置按钮，在按钮附近打开带有明确命名选项的非模态气泡浮层，将焦点移到首个选项，背景保持可操作。再次点击按钮或点击外部可关闭；Escape 按页面浮层优先级关闭。焦点原在浮层内部时返回触发按钮；点击外部或焦点原在背景时保留新焦点。浮层适应视口边缘，避免裁切。',
    en: 'Open a nonmodal settings popover near its trigger with named options, moving focus to the first option while keeping the background interactive. Close on another trigger click or an outside click; handle Escape using the page overlay priority. Return focus to the trigger only when focus was inside the popover; preserve the new focus after an outside click or when focus was already in the background. Fit the popover within viewport edges.',
  },
  tooltip: {
    zh: '仅在页面浮层并存规则允许时，悬停或键盘聚焦触发元素显示关联的简短文字提示，不移动焦点。指针移入提示时保持可读；悬停和焦点均离开后隐藏，Escape 按页面浮层优先级隐藏提示。提示不含交互控件，不替代控件名称；触屏所需的必要说明常显。',
    en: 'Show associated brief tooltip text on hover or keyboard focus only when the page overlay coexistence rules permit it, without moving focus. Keep it readable while the pointer is over the tooltip; hide it when both hover and focus leave. Escape hides it according to the page overlay priority. Include no interactive controls, do not replace control names, and keep essential touch guidance visible.',
  },
  drawer: {
    zh: '宽屏选择记录后打开非模态详情抽屉，保留列表筛选和滚动位置，列表仍可选择其他记录。打开后将焦点移入详情，不限制焦点在抽屉内。没有更高优先级浮层且焦点位于抽屉内时，Escape 才关闭抽屉；也可使用关闭按钮。主动关闭后焦点返回仍存在的触发按钮，入口消失时使用页面约定的后备焦点；切换对象导致自动关闭时保留新操作焦点。',
    en: 'On wide screens, open a nonmodal detail drawer for the selected record while preserving list filters and scroll position; other records remain selectable. Move focus into the details without trapping it. Escape closes the drawer only when no higher-priority overlay is open and focus is inside it; a close button also dismisses it. On explicit dismissal, return focus to the existing trigger or the page-defined fallback. When an object change closes it automatically, retain focus on the newly operated control.',
  },
}

export function describePageInteraction(slug: string, rules: PageRules | undefined, locale: Locale): string | undefined {
  if (slug === 'tabs' && rules?.tabActivation === 'manual')
    return manualTabs[locale]
  if (rules?.overlayPolicy === 'coordinated') {
    const overlay = overlayPriority.find(overlay => overlay === slug)
    if (overlay)
      return overlayPhrases[overlay][locale]
  }
}

export function describePageRules(scheme: Scheme, terms: Term[], locale: Locale): string[] {
  if (scheme.pageRules?.overlayPolicy !== 'coordinated')
    return []
  // AI modified: removing an effect must also remove its layer from the generated policy.
  const selected = new Set(scheme.choices.filter(choice => terms.some(term => term.slug === choice.termSlug)).map(choice => choice.termSlug))
  const overlays = overlayPriority.filter(slug => selected.has(slug))
  if (!overlays.length)
    return []
  const isEnglish = locale === 'en'
  const labels = isEnglish
    ? {
        modal: 'open modal',
        popover: 'open settings popover',
        tooltip: 'visible tooltip',
        drawer: 'wide-screen drawer containing focus',
      }
    : {
        modal: '打开的模态框',
        popover: '打开的设置浮层',
        tooltip: '正在显示的文字提示',
        drawer: '焦点位于其中的宽屏抽屉',
      }
  const paragraphs = [
    isEnglish ? '## Page overlay rules' : '## 页面浮层规则',
    isEnglish
      ? `Handle Escape in this fixed order, skipping inactive layers: ${overlays.map(slug => labels[slug]).join(' → ')}. Never use opening order to decide priority; visual stacking follows this order.`
      : `Escape 按固定顺序查找第一个符合条件的对象，跳过未打开的层：${overlays.map(slug => labels[slug]).join(' → ')}。不使用打开先后顺序；视觉叠放遵守此优先级。`,
    isEnglish
      ? 'Handle one layer per press and consume that dismissal event. Holding Escape must not cascade through lower layers: release and press again. If no layer qualifies, do not close or navigate. Show at most one instance of each selected overlay type; a new instance replaces the previous one.'
      : '一次按下只处理一层并消费该关闭事件；按住 Escape 的重复按键不继续关闭下层，须松开后重新按下。没有符合条件的对象时不关闭、不返回。每种已选浮层最多显示一个实例，新的实例替换旧实例。',
  ]
  if (selected.has('modal')) {
    paragraphs.push(isEnglish
      ? 'The modal is exclusive. Before opening it, close other overlays and move focus directly to Cancel without visiting old triggers. While it is open, ignore requests to open background overlays. Do not restore prior overlays after cancellation or completion. Follow the page requirements for pending-operation cancellation and fallback focus.'
      : '模态独占：打开前关闭其他浮层，焦点直接移到取消按钮，不依次返回旧触发控件；模态期间忽略背景浮层的打开请求。取消或完成后不恢复旧浮层。处理中取消的业务含义及后备焦点按页面补充要求执行。')
  }
  if (selected.has('drawer') && selected.has('popover')) {
    paragraphs.push(isEnglish
      ? 'A wide-screen drawer and settings popover may coexist. Opening the popover retains the drawer record. Clicking the drawer counts as an outside click for the popover: close only the popover and retain the new focus. Escape dismissing the popover must not dismiss the drawer.'
      : '宽屏抽屉与设置浮层允许并存，打开设置浮层保留抽屉记录。点击抽屉属于设置浮层的外部点击，只关闭设置浮层并保留新焦点。Escape 关闭设置浮层时不关闭抽屉。')
  }
  if (selected.has('drawer') && selected.has('tooltip')) {
    paragraphs.push(isEnglish
      ? 'A drawer and a tooltip may coexist. A visible tooltip consumes Escape first even if focus is in the drawer; hiding it does not move focus or close the drawer.'
      : '抽屉与文字提示允许并存。即使焦点位于抽屉内，正在显示的提示也先消费 Escape；隐藏提示不移动焦点、不关闭抽屉。')
  }
  if (selected.has('popover') && selected.has('tooltip')) {
    paragraphs.push(isEnglish
      ? 'The settings popover and tooltip are mutually exclusive: opening the popover hides the tooltip and suppresses hover- or focus-triggered tooltips until the popover closes.'
      : '设置浮层与文字提示互斥：打开设置浮层先隐藏提示，期间不响应提示的悬停或聚焦显示。')
  }
  if (selected.has('tooltip')) {
    paragraphs.push(isEnglish
      ? 'A dismissed tooltip must not immediately reappear from existing hover or focus. After any blocking layer closes, both pointer and focus must leave its trigger and tooltip region before a new hover or focus can show it.'
      : '文字提示关闭后，不因原有悬停或焦点仍在而立即重现。阻挡层关闭后，指针和焦点都须离开原触发及提示区域，再重新悬停或聚焦才能显示。')
  }
  if (selected.has('drawer')) {
    paragraphs.push(isEnglish
      ? 'Escape does not close a drawer while focus is in the background. If the narrow-screen layout replaces the drawer with a detail subview, Escape does not navigate back; use the explicit Back control. Close old overlays when entering that subview and retain only tooltips belonging to its visible controls.'
      : '焦点位于背景时 Escape 不关闭抽屉。若窄屏把抽屉改为详情子视图，Escape 不执行返回，使用明确的返回按钮；进入子视图时关闭旧浮层，仅允许该视图可见控件的提示。')
  }
  return [
    paragraphs.join('\n\n'),
  ]
}
