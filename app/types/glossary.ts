import type { TemplateSelection } from './template'

export type Locale = 'zh' | 'en'
// AI modified: authored guidance sections share one display contract across both languages.
export interface TermGuidance {
  heading: string
  paragraphs: string[]
}
export interface TermTranslation {
  guidance?: TermGuidance[]
  description: string
  naming: string
  usage: string
  comparison: string
  target: string
  phrase: string
  explanation: string
}
export type Category = 'layout' | 'motion' | 'visual' | 'interaction'
export type Direction = 'left' | 'right'
export type Easing = 'ease-out' | 'ease-in-out' | 'linear'
export interface Term {
  guidance?: TermGuidance[]
  en?: TermTranslation
  slug: string
  title: string
  description: string
  english: string
  category: Category
  aliases: string[]
  keywords: string[]
  demo: string
  order: number
  naming: string
  usage: string
  comparison: string
  target: string
  phrase: string
  sources: { title: string, url: string }[]
}
export interface DemoParameters {
  duration: number
  direction: Direction
  easing: Easing
  width: number
  collapsed: boolean
  // AI modified: old saved choices may predate adjustable split proportions.
  // AI modified: optional sidebar behavior preserves older saved choices without inventing new requirements.
  sidebarPosition?: 'left' | 'right'
  sidebarDensity?: 'comfortable' | 'compact'
  sidebarCollapseMode?: 'icons' | 'hidden' | 'hover'
  sidebarHeaderMode?: 'across' | 'beside'
  sidebarScrollMode?: 'independent' | 'page'
  sidebarGroupMode?: 'multiple' | 'single'
  sidebarAnimation?: boolean
  sidebarDuration?: number
  splitRatio?: number
  cardMinWidth?: number
  columnWidth?: number
  collectionGap?: number
  navHeight?: number
  contentWidthMode?: 'fluid' | 'contained'
  contentMaxWidth?: number
  navSticky?: boolean
  masterRatio?: number
  masterPosition?: 'left' | 'right'
  tableHeight?: number
  stickyOffset?: number
  leftRailWidth?: number
  rightRailWidth?: number
}
export interface SchemeChoice {
  id: string
  termSlug: string
  target: string
  parameters: DemoParameters
}
export interface Scheme {
  // AI modified: explicit interaction policies survive regeneration independently of free text.
  pageRules?: PageRules
  // AI modified: optional page decisions survive regeneration without migrating old plans.
  pageRequirements?: string
  outputLocale: Locale
  id: string
  title: string
  choices: SchemeChoice[]
  templateSelections?: TemplateSelection[]
  description: string
  hasManualEdits: boolean
  isStale: boolean
  updatedAt: string
}
export interface PageRules {
  tabActivation?: 'manual'
  overlayPolicy?: 'coordinated'
}
export interface LibraryBackup {
  version: 1
  templateFavorites?: string[]
  favorites: string[]
  schemes: Scheme[]
}
export type ParameterProfile = 'sidebar' | 'split-pane' | 'card-grid' | 'masonry' | 'top-nav' | 'master-detail' | 'sticky-header' | 'holy-grail' | 'motion' | 'drawer' | 'none'
