# 前端词典

看见效果，找到名字。一本面向前端界面表达的中英文视觉词典：从布局、动效、视觉风格和交互模式中找到想要的效果，再组合成清楚的需求描述。

## 当前功能

- 32 个词条的完整中英文内容，支持中文、英文、别名与通俗关键词搜索、分类筛选和收藏。
- 全局搜索支持 Cmd/Ctrl+K；关键词和分类随 URL 保存，返回列表恢复滚动位置；侧栏各分类独立折叠并记住偏好。
- 中文路径保持不变，英文使用 `/en/`；语言图标先弹窗提醒，确认后只切换界面。中文模式常显英文术语。
- 每个词条有独立页面、可操作演示、适用场景、相近概念和来源；部分效果可调整参数。
- 多个具名方案，按作用对象组合效果；同对象同类别冲突需要确认替换。
- 新方案默认英文输出，旧方案保留中文输出及原文；输出语言独立于界面。切换输出语言先比较候选描述，确认后替换整份正文。
- 描述可手写；参数变化只标记待更新，确认后才替换手写正文。自定义中文不自动翻译，英文输出含中文时显示提示。
- 方案的“生成前检查”按已选效果提示对象关系、状态、窄屏与浮层决策；页面补充要求随生成结果输出，保留原文并沿用手写保护，不自动判定需求完整。
- 页面交互规则支持手动标签激活与固定浮层协调策略；选择后直接生成对应中英文行为，重生成、切换语言和备份恢复均保留。仅作用于所选词条，不解析自由文本，也不改写布局案例快照；取消规则需同步核对补充文字。
- 本地自动保存、Markdown 复制与下载、带校验的 JSON 备份导入导出。页面补充要求及页面交互规则使用可选字段，旧备份可读取；含此字段的新备份需在支持该字段的版本导入。
- 浅色、深色、跟随系统；移动端导航；完整双语词库的 PWA 离线缓存与保存后更新。

首版不需要后端、账号或在线 AI。收藏与方案只在当前浏览器，请定期导出备份。词条释义目前为编辑草稿，需要持续校对。

## 布局词条与完整案例

Layouts 就是词典现有的「布局」分类（`/?category=layout`），没有独立的 Templates 或 Layouts 模块入口。现有 8 个布局词条保留解释、演示和加入方案能力；“加入方案”采用当前布局规则与参数。

全部 8 种布局支持双向调整：预览中的操作同步下方参数和需求描述，参数面板也反向更新预览。拖动手柄支持鼠标、触摸、对应方向键与 Home/End。方案编辑沿用相同操作，手写正文保留并标记待更新。

- 可折叠侧栏：可读尺寸的工作台，支持菜单搜索、多级导航、页面切换、项目筛选与详情；图标栏、完全隐藏、悬停临时展开三种收起形态；宽度、左右位置、密度、顶栏关系、滚动模式、分组规则和动画参数双向同步。支持全屏共享状态和手机导航抽屉。
- 分栏工作区：左右比例。
- 卡片网格：响应式最小卡片宽度、统一间距；瀑布流：响应式目标列宽、统一间距，保持先纵向后横向的阅读顺序。
- 顶部导航：导航高度、通栏/居中限宽、导航固定顶部；可拖动导航底边和正文边界。
- 主从布局：列表占比、左右位置；记录选择展示对应的示例详情。
- 吸顶表头：表格滚动区域高度、表头吸顶偏移；表头在表格容器内实际吸顶。
- 圣杯布局：独立左右栏宽度，中间使用剩余空间；窄屏预览按比例缩放两栏。

“重播演示”只重置示例选择和滚动等临时状态；“恢复默认参数”才复原布局设置。分类页卡片保持仅浏览。新参数均为可选字段，旧备份可原样读取，未明确调整前不改写原有需求。

有独特价值的完整案例放在对应布局词条的解释和演示之后，点击“使用这个案例”进入区域选择。首个客户管理案例关联可折叠侧栏词条。案例新选择默认采用全部区域，可调整侧栏参数、补充外观要求，再复制需求或保存到方案；自由文字仅记录为待实现要求。

旧链接、收藏、方案和备份保持兼容。案例继续通过 `content/templates/*.json` 维护，详见[布局案例使用与维护](docs/templates.md)。当前不包含业务接口、源码下载或自由搭建。

## 本地启动

使用 Node 24.22.1、pnpm 10.28.0（版本已固定）。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

开发地址由终端显示。PWA 在开发模式关闭；离线验收要使用生产构建：

```bash
pnpm build
pnpm preview
```

默认预览为 `http://127.0.0.1:4173`，也可用 `PORT=4273 pnpm preview` 指定端口。首次联网打开后，等待“离线内容已就绪”，再关闭网络访问未打开过的词条。外部参考资料仍需联网。

## 技术栈与检查

Nuxt 4.6.3、Nuxt Content 3.16.2、Vue 3.5、shadcn-vue、Tailwind CSS 4、Pinia、VueUse、Zod。Nuxt Content 使用 Node 原生 SQLite 处理构建期内容，部署产物是静态文件。

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:unit
pnpm test:nuxt
pnpm check
pnpm deps:check
```

国际化路由由 `@nuxtjs/i18n` 10.6.0 管理；界面词句位于 `app/lib/interface-text.ts`，词条英文解释和描述模板位于 Markdown 的 `en` 字段。

主题由 `@nuxtjs/color-mode` 管理，沿用原有本机偏好；`@nuxtjs/sitemap` 与 `@nuxtjs/robots` 在构建时生成 SEO 文件，词典和词条允许收录，收藏与方案页不收录。canonical 统一使用 `https://front.guoxk.me`。

开发时启用 Nuxt DevTools、`@nuxt/hints` 和 `@nuxt/a11y`，后者目前为 alpha，仅作为开发辅助。生产静态站点不加载这两个诊断模块。`@nuxt/test-utils`、`@vue/test-utils` 和 Happy DOM 用于真实 Nuxt 组件交互测试，`pnpm test` 同时执行核心规则与组件测试。

业务界面的按钮、表单、折叠、表格和弹层统一复用 `app/components/ui/`；ESLint 会拦截业务模板中的原生控件。内嵌演示使用 Dialog 的 `contained` 模式，吸顶表格通过 `containerClass` 保持单一滚动容器。

直接依赖使用 `pnpm-workspace.yaml` 的命名 catalog；提交 `pnpm-lock.yaml`。Taze 的检查与更新分开，`pnpm deps:update` 会改版本，之后必须重新执行检查。Husky 提交前检查暂存文件，commitlint 校验 Conventional Commits，支持中文描述。

兼容性约束：TypeScript 固定在 Vue 类型检查与 ESLint 支持的 6.0.3；Workbox 固定 7.4.0，构建期 Rollup 与旧 semver 有显式覆盖，保留 pnpm 信任降级检查。具体原因与验证记录见 [实现说明](docs/implementation.md)。

## 目录

| 位置 | 内容 |
| --- | --- |
| `content/terms/` | Markdown 正文与词条元信息 |
| `content.config.ts` | Nuxt Content 集合字段校验 |
| `app/components/demos/` | 四类独立演示 |
| `app/components/ui/` | 项目维护的 shadcn-vue 组件源码 |
| `app/lib/` | 搜索、描述、冲突与备份规则，以及核心测试 |
| `test/nuxt/` | Nuxt 组件交互与存储失败测试 |
| `app/stores/library.ts` | 收藏、方案和本地持久化 |
| `docs/prd.md` | 已确认需求与范围 |
| `docs/prototypes/frontend-glossary.pen` | 专属 Pen 原型：19 个 v2 页面/状态，含双语、分组折叠与文本保护；保留基础设计系统与共享组件 |

新增词条时同步补齐集合字段、演示分支和生成描述规则，并验证静态构建、搜索及离线访问。列表只展示静态预览，真实动画在详情中运行，并遵循减少动态效果偏好。

## 图标管理

界面图标统一使用 [Nuxt Icon](https://nuxt.com/modules/icon) 的 `<Icon name="lucide:book-open" />`，从 `#components` 显式导入 `Icon`。不再直接使用 `@lucide/vue`。

`@iconify-json/lucide` 提供本地图标数据，`nuxt.config.ts` 启用源码扫描和 SVG 模式，并通过 `provider: 'none'` 禁止运行时图标请求。新增动态拼接的图标名时，将完整名称补入 `icon.clientBundle.icons`，确保静态部署和 PWA 离线可用。shadcn-vue 新生成的组件也需沿用此约定。

## Vercel 部署

已提供 `vercel.json`：构建命令 `pnpm build`，输出 `.output/public`，启用 clean URLs。GitHub 的 `main` 分支已连接 Vercel 自动部署，正式地址为 [front.guoxk.me](https://front.guoxk.me)。没有运行时业务 API 或 Functions。

iOS 主屏幕安装、各桌面浏览器的原生安装流程需在对应设备验收，移动端视口测试不等同于真机安装测试。
