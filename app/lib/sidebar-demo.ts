import type { DemoParameters } from '../types/glossary'

// AI modified: one vocabulary drives the preview tools and the saved parameter panel.
export const sidebarOptions = [
  {
    field: 'sidebarPosition',
    label: '侧栏位置',
    fallback: 'left',
    options: [
      { value: 'left', label: '左侧' },
      { value: 'right', label: '右侧' },
    ],
  },
  {
    field: 'sidebarDensity',
    label: '菜单密度',
    fallback: 'comfortable',
    options: [
      { value: 'comfortable', label: '舒适' },
      { value: 'compact', label: '紧凑' },
    ],
  },
  {
    field: 'sidebarCollapseMode',
    label: '收起形态',
    fallback: 'icons',
    options: [
      { value: 'icons', label: '图标栏' },
      { value: 'hidden', label: '完全隐藏' },
      { value: 'hover', label: '悬停展开' },
    ],
  },
  {
    field: 'sidebarHeaderMode',
    label: '顶栏关系',
    fallback: 'across',
    options: [
      { value: 'across', label: '顶栏贯穿顶部' },
      { value: 'beside', label: '侧栏贯穿全高' },
    ],
  },
  {
    field: 'sidebarScrollMode',
    label: '滚动方式',
    fallback: 'independent',
    options: [
      { value: 'independent', label: '正文独立滚动' },
      { value: 'page', label: '整页一起滚动' },
    ],
  },
  {
    field: 'sidebarGroupMode',
    label: '分组展开规则',
    fallback: 'multiple',
    options: [
      { value: 'multiple', label: '允许多个展开' },
      { value: 'single', label: '每次展开一个' },
    ],
  },
] as const satisfies ReadonlyArray<{ field: keyof DemoParameters, label: string, fallback: string, options: ReadonlyArray<{ value: string, label: string }> }>

export const sidebarMenus = [
  {
    id: 'overview',
    title: '工作台',
    icon: 'lucide:layout-dashboard',
    children: [],
  },
  {
    id: 'projects',
    title: '项目管理',
    icon: 'lucide:package',
    children: [
      { id: 'all-projects', title: '全部项目' },
      { id: 'my-projects', title: '我负责的' },
      { id: 'archived-projects', title: '已归档项目' },
    ],
  },
  {
    id: 'team',
    title: '团队成员',
    icon: 'lucide:users',
    children: [
      { id: 'members', title: '成员列表' },
      { id: 'roles', title: '角色说明' },
    ],
  },
  {
    id: 'settings',
    title: '设置',
    icon: 'lucide:settings',
    children: [
      { id: 'workspace', title: '工作区设置' },
      { id: 'notifications', title: '通知偏好' },
    ],
  },
] as const
export interface SidebarSession {
  page: string
  menuQuery: string
  expandedGroups: string[]
  contentQuery: string
  projectStatus: string
  selectedProject: number | null
  emailUpdates: boolean
  mainScroll: number
  menuScroll: number
  pageScroll: number
}
export function createSidebarSession(): SidebarSession {
  return {
    page: 'overview',
    menuQuery: '',
    expandedGroups: ['projects'],
    contentQuery: '',
    projectStatus: 'all',
    selectedProject: null,
    emailUpdates: true,
    mainScroll: 0,
    menuScroll: 0,
    pageScroll: 0,
  }
}
export const sidebarProjects = [
  {
    id: 1,
    title: '官网改版',
    owner: 'Lin',
    status: '进行中',
    progress: 72,
  },
  {
    id: 2,
    title: '订单管理系统',
    owner: 'Chen',
    status: '已完成',
    progress: 100,
  },
  {
    id: 3,
    title: '数据可视化',
    owner: 'Lin',
    status: '进行中',
    progress: 48,
  },
  {
    id: 4,
    title: '设计系统',
    owner: 'Zhou',
    status: '已归档',
    progress: 100,
  },
  {
    id: 5,
    title: '营销页面',
    owner: 'Chen',
    status: '进行中',
    progress: 32,
  },
  {
    id: 6,
    title: '内容中心',
    owner: 'Zhou',
    status: '进行中',
    progress: 64,
  },
  {
    id: 7,
    title: '工作空间',
    owner: 'Lin',
    status: '已完成',
    progress: 100,
  },
  {
    id: 8,
    title: '前端词典',
    owner: 'Chen',
    status: '进行中',
    progress: 85,
  },
]
