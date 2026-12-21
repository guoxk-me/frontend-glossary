import type { DemoParameters, ParameterProfile } from '../types/glossary'

// AI modified: panels, drag handles and backup validation share the same layout constraints.
export const layoutNumberSettings = {
  cardMinWidth: {
    label: '最小卡片宽度',
    min: 160,
    max: 400,
    step: 20,
    unit: 'px',
  },
  columnWidth: {
    label: '目标列宽',
    min: 160,
    max: 400,
    step: 20,
    unit: 'px',
  },
  collectionGap: {
    label: '统一间距',
    min: 8,
    max: 40,
    step: 4,
    unit: 'px',
  },
  navHeight: {
    label: '导航栏高度',
    min: 48,
    max: 96,
    step: 4,
    unit: 'px',
  },
  contentMaxWidth: {
    label: '内容最大宽度',
    min: 640,
    max: 1440,
    step: 40,
    unit: 'px',
  },
  masterRatio: {
    label: '列表区域占比',
    min: 25,
    max: 55,
    step: 1,
    unit: '%',
  },
  tableHeight: {
    label: '表格滚动区域高度',
    min: 180,
    max: 480,
    step: 20,
    unit: 'px',
  },
  stickyOffset: {
    label: '表头吸顶偏移',
    min: 0,
    max: 64,
    step: 4,
    unit: 'px',
  },
  leftRailWidth: {
    label: '左侧栏宽度',
    min: 160,
    max: 280,
    step: 10,
    unit: 'px',
  },
  rightRailWidth: {
    label: '右侧栏宽度',
    min: 120,
    max: 240,
    step: 10,
    unit: 'px',
  },
} as const
export type LayoutNumberField = keyof typeof layoutNumberSettings
export const layoutNumberFields: Partial<Record<ParameterProfile, readonly LayoutNumberField[]>> = {
  'card-grid': ['cardMinWidth', 'collectionGap'],
  'masonry': ['columnWidth', 'collectionGap'],
  'top-nav': ['navHeight', 'contentMaxWidth'],
  'master-detail': ['masterRatio'],
  'sticky-header': ['tableHeight', 'stickyOffset'],
  'holy-grail': ['leftRailWidth', 'rightRailWidth'],
}
export const layoutDefaults: Partial<Record<ParameterProfile, Partial<DemoParameters>>> = {
  'sidebar': {
    sidebarPosition: 'left',
    sidebarDensity: 'comfortable',
    sidebarCollapseMode: 'icons',
    sidebarHeaderMode: 'across',
    sidebarScrollMode: 'independent',
    sidebarGroupMode: 'multiple',
    sidebarAnimation: true,
    sidebarDuration: 200,
  },
  'split-pane': { splitRatio: 45 },
  'card-grid': { cardMinWidth: 240, collectionGap: 16 },
  'masonry': { columnWidth: 220, collectionGap: 16 },
  'top-nav': {
    navHeight: 64,
    contentWidthMode: 'fluid',
    contentMaxWidth: 1120,
    navSticky: false,
  },
  'master-detail': { masterRatio: 38, masterPosition: 'left' },
  'sticky-header': { tableHeight: 260, stickyOffset: 0 },
  'holy-grail': { leftRailWidth: 220, rightRailWidth: 180 },
}
