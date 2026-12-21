import type { Locale, Scheme, SchemeChoice, Term } from '../types/glossary'
import { describeTerm } from './glossary'
import { describePageInteraction, describePageRules } from './scheme-rules'
import { describeTemplate } from './templates'

export function describeScheme(scheme: Scheme, terms: Term[], locale: Locale = scheme.outputLocale): string {
  return [
    `# ${scheme.title}`,
    ...scheme.choices.map((choice) => {
      const term = terms.find(term => term.slug === choice.termSlug)
      return `## ${choice.target}\n${term
        ? describeTerm(term, choice.parameters, locale, describePageInteraction(term.slug, scheme.pageRules, locale))
        : locale === 'en'
          ? 'This term is unavailable. Please select another.'
          : '词条已不可用，请重新选择。'}`
    }),
    // AI modified: saved template snapshots participate in regeneration and language previews.
    ...(scheme.templateSelections ?? []).map(selection => describeTemplate(selection, locale)),
    ...describePageRules(scheme, terms, locale),
    // AI modified: include authored page decisions, never the unanswered review questions.
    ...(scheme.pageRequirements?.trim()
      ? [`## ${locale === 'en'
          ? 'Page requirements'
          : '页面补充要求'}\n${scheme.pageRequirements}`]
      : []),
  ].join('\n\n')
}
export function refreshDescription(scheme: Scheme, terms: Term[]): void {
  // AI modified: parameter changes must never silently replace hand-written requirements.
  if (scheme.hasManualEdits)
    scheme.isStale = true
  else scheme.description = describeScheme(scheme, terms)
  scheme.updatedAt = new Date().toISOString()
}
export function regenerateDescription(scheme: Scheme, terms: Term[], hasConfirmed: boolean): boolean {
  if (scheme.hasManualEdits && !hasConfirmed)
    return false
  scheme.description = describeScheme(scheme, terms)
  scheme.hasManualEdits = false
  scheme.isStale = false
  scheme.updatedAt = new Date().toISOString()
  return true
}
export function findConflict(scheme: Scheme, incoming: SchemeChoice): SchemeChoice | undefined {
  return scheme.choices.find((choice) => {
    if (choice.id === incoming.id || choice.target.trim() !== incoming.target.trim())
      return false
    // AI modified: categories describe discovery, not mutually exclusive styles.
    return choice.termSlug === incoming.termSlug
  })
}

// AI modified: only an explicit confirmation commits a language candidate and discards manual edits.
export function changeOutputLocale(scheme: Scheme, terms: Term[], locale: Locale, hasConfirmed: boolean): boolean {
  if (!hasConfirmed || locale === scheme.outputLocale)
    return false
  scheme.description = describeScheme(scheme, terms, locale)
  scheme.outputLocale = locale
  scheme.hasManualEdits = false
  scheme.isStale = false
  scheme.updatedAt = new Date().toISOString()
  return true
}

// AI modified: review prompts follow selected effects; they do not claim semantic completeness or block generation.
export function reviewSchemeRequirements(scheme: Scheme, terms: Term[]): string[] {
  const hasReferences = !!scheme.templateSelections?.length
  if (!scheme.choices.length && !hasReferences)
    return []
  const slugs = new Set(scheme.choices.map(choice => choice.termSlug))
  const questions = [
    '每个效果作用于哪个对象？由什么操作触发，改变哪个区域？',
    '切换对象、标签或筛选时，哪些选择、滚动位置和面板需要保留或清除？',
    '窄屏如何排列或切换区域？在什么宽度变化，返回后恢复哪些状态？',
  ]
  if (hasReferences || slugs.has('drawer') || terms.some(term => slugs.has(term.slug) && term.category === 'layout'))
    questions.push('各区域怎样嵌套和分配空间？详情面板覆盖还是挤压内容，宽度与滚动范围是什么？')
  if (slugs.has('tabs'))
    questions.push('标签页采用自动还是手动激活？等待加载和未保存输入如何处理？')
  if (slugs.has('popover'))
    questions.push('浮层选项即时生效还是点击应用？关闭是否撤销，选择保留多久？')
  if (slugs.has('modal'))
    questions.push('确认或取消分别改变什么？处理中、成功、失败如何反馈，原按钮消失后焦点去哪里？')
  if (scheme.choices.filter(choice => [
    'drawer',
    'modal',
    'popover',
    'tooltip',
  ].includes(choice.termSlug)).length > 1) {
    questions.push('多个浮层是否互斥？一次 Escape 关闭哪一层，关闭或切换后焦点回到哪里？')
  }
  return questions
}
