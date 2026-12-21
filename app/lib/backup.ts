import type { LibraryBackup, Term } from '../types/glossary'
import { z } from 'zod'
import { layoutNumberSettings } from './layout-parameters'
import { templateSelectionSchema } from './template-schema'

export const storageKey = 'frontend-glossary:library:v1'
const parametersSchema = z.object({
  duration: z.number().int().min(80).max(1600),
  direction: z.enum(['left', 'right']),
  easing: z.enum(['ease-out', 'ease-in-out', 'linear']),
  width: z.number().int().min(180).max(300),
  collapsed: z.boolean(),
  // AI modified: sidebar settings are bounded but remain absent in legacy backups.
  sidebarPosition: z.enum(['left', 'right']).optional(),
  sidebarDensity: z.enum(['comfortable', 'compact']).optional(),
  sidebarCollapseMode: z.enum(['icons', 'hidden', 'hover']).optional(),
  sidebarHeaderMode: z.enum(['across', 'beside']).optional(),
  sidebarScrollMode: z.enum(['independent', 'page']).optional(),
  sidebarGroupMode: z.enum(['multiple', 'single']).optional(),
  sidebarAnimation: z.boolean().optional(),
  sidebarDuration: z.number().int().min(80).max(600).optional(),
  // AI modified: accept old backups unchanged and bound newly saved split proportions.
  splitRatio: z.number().int().min(30).max(65).optional(),
  cardMinWidth: z.number().int().min(layoutNumberSettings.cardMinWidth.min).max(layoutNumberSettings.cardMinWidth.max).optional(),
  columnWidth: z.number().int().min(layoutNumberSettings.columnWidth.min).max(layoutNumberSettings.columnWidth.max).optional(),
  collectionGap: z.number().int().min(layoutNumberSettings.collectionGap.min).max(layoutNumberSettings.collectionGap.max).optional(),
  navHeight: z.number().int().min(layoutNumberSettings.navHeight.min).max(layoutNumberSettings.navHeight.max).optional(),
  contentMaxWidth: z.number().int().min(layoutNumberSettings.contentMaxWidth.min).max(layoutNumberSettings.contentMaxWidth.max).optional(),
  masterRatio: z.number().int().min(layoutNumberSettings.masterRatio.min).max(layoutNumberSettings.masterRatio.max).optional(),
  tableHeight: z.number().int().min(layoutNumberSettings.tableHeight.min).max(layoutNumberSettings.tableHeight.max).optional(),
  stickyOffset: z.number().int().min(layoutNumberSettings.stickyOffset.min).max(layoutNumberSettings.stickyOffset.max).optional(),
  leftRailWidth: z.number().int().min(layoutNumberSettings.leftRailWidth.min).max(layoutNumberSettings.leftRailWidth.max).optional(),
  rightRailWidth: z.number().int().min(layoutNumberSettings.rightRailWidth.min).max(layoutNumberSettings.rightRailWidth.max).optional(),
  contentWidthMode: z.enum(['fluid', 'contained']).optional(),
  navSticky: z.boolean().optional(),
  masterPosition: z.enum(['left', 'right']).optional(),
}).strict()
// AI modified: old backups have a Chinese draft; migration never regenerates its text.
const schemeSchema = z.object({
  // AI modified: absent rules preserve legacy behavior; unknown policies must not enter saved plans.
  pageRules: z.object({
    tabActivation: z.literal('manual').optional(),
    overlayPolicy: z.literal('coordinated').optional(),
  }).strict().optional(),
  // AI modified: old backups omit page decisions; new backups preserve the original user text.
  pageRequirements: z.string().max(10000).optional(),
  outputLocale: z.enum(['zh', 'en']).default('zh'),
  id: z.string().min(1).max(100),
  title: z.string().trim().min(1).max(80),
  templateSelections: z.array(templateSelectionSchema).max(100).optional(),
  choices: z.array(z.object({
    id: z.string().min(1).max(100),
    termSlug: z.string(),
    target: z.string().trim().min(1).max(60),
    parameters: parametersSchema,
  }).strict()).max(100),
  description: z.string().max(100000),
  hasManualEdits: z.boolean(),
  isStale: z.boolean(),
  updatedAt: z.iso.datetime(),
}).strict()
const backupSchema = z.object({
  version: z.literal(1),
  favorites: z.array(z.string()).max(500),
  templateFavorites: z.array(z.string().min(1).max(100)).max(500).optional(),
  schemes: z.array(schemeSchema).max(100),
}).strict()

// AI modified: validate the complete backup before changing any existing local records.
export function readBackup(text: string, terms: Term[]): LibraryBackup {
  if (text.length > 5_000_000)
    throw new Error('备份超过 5MB，请检查文件。')
  let content: unknown
  try {
    content = JSON.parse(text)
  }
  catch { throw new Error('无法读取 JSON 备份，现有内容未修改。') }
  const backup = backupSchema.safeParse(content)
  if (!backup.success)
    throw new Error('备份结构或版本不受支持，现有内容未修改。')
  const slugs = new Set(terms.map(term => term.slug))
  const ids = new Set<string>()
  for (const scheme of backup.data.schemes) {
    if (ids.has(scheme.id))
      throw new Error('备份包含重复方案编号。')
    ids.add(scheme.id)
    // AI modified: reject ambiguous saved references without changing legacy backup shapes.
    const templateIds = (scheme.templateSelections ?? []).map(selection => selection.id)
    if (new Set(templateIds).size !== templateIds.length)
      throw new Error('备份包含重复模板选择编号。')
    const choiceIds = new Set<string>()
    for (const choice of scheme.choices) {
      if (!slugs.has(choice.termSlug))
        throw new Error('备份包含当前词库没有的词条。')
      if (choiceIds.has(choice.id))
        throw new Error('备份包含重复选择编号。')
      choiceIds.add(choice.id)
    }
  }
  if (backup.data.favorites.some(slug => !slugs.has(slug)))
    throw new Error('收藏包含当前词库没有的词条。')
  return backup.data
}
