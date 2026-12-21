<script setup lang="ts">
import type { SidebarSession } from '../../../lib/sidebar-demo'
import { computed, useId } from 'vue'
import { useGlossaryLocale } from '../../../composables/use-glossary-locale'
import { sidebarMenus, sidebarProjects } from '../../../lib/sidebar-demo'
import { Button } from '../../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card'
import { Empty, EmptyDescription, EmptyHeader } from '../../ui/empty'
import { Field, FieldLabel } from '../../ui/field'
import { Input } from '../../ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { Switch } from '../../ui/switch'

const props = defineProps<{ session: SidebarSession }>()
const emit = defineEmits<{ session: [patch: Partial<SidebarSession>], navigate: [page: string] }>()
const id = useId()
const { text } = useGlossaryLocale()
const heading = computed(() => sidebarMenus.flatMap(group => [
  { id: group.id, title: group.title },
  ...group.children,
]).find(page => page.id === props.session.page)?.title ?? '工作台')
const projects = computed(() => sidebarProjects.filter(project => (props.session.page !== 'my-projects' || project.owner === 'Lin') && (props.session.page !== 'archived-projects' || project.status === '已归档') && (props.session.projectStatus === 'all' || project.status === props.session.projectStatus) && `${text(project.title)} ${project.owner}`.toLocaleLowerCase().includes(props.session.contentQuery.toLocaleLowerCase())))
const selectedProject = computed(() => sidebarProjects.find(project => project.id === props.session.selectedProject))
const members = computed(() => [
  'Lin · Product',
  'Chen · Engineering',
  'Zhou · Design',
  'Wang · Operations',
  'Liu · Engineering',
  'Xu · Design',
].filter(member => member.toLocaleLowerCase().includes(props.session.contentQuery.toLocaleLowerCase())))
</script>

<template>
  <!-- AI modified: shared controls keep filtering and notification changes in the temporary preview session. -->
  <section class="sample-page">
    <p class="page-eyebrow">
      Acme Workspace / {{ text(heading) }}
    </p>
    <h3 class="page-title">
      {{ text(heading) }}
    </h3>
    <template v-if="session.page === 'overview'">
      <p class="page-intro">
        {{ text('浏览项目进度，查看团队最近的工作。') }}
      </p>
      <div class="overview-stats">
        <Card size="sm">
          <CardContent><small>{{ text('进行中') }}</small><strong>5</strong></CardContent>
        </Card><Card size="sm">
          <CardContent><small>{{ text('团队成员') }}</small><strong>6</strong></CardContent>
        </Card><Card size="sm">
          <CardContent><small>{{ text('已完成') }}</small><strong>2</strong></CardContent>
        </Card>
      </div>
      <div class="section-heading">
        <h4>{{ text('最近项目') }}</h4><Button variant="link" class="text-button" @click="emit('navigate', 'all-projects')">
          {{ text('查看全部项目') }}
        </Button>
      </div>
      <Button v-for="project in sidebarProjects" :key="project.id" variant="ghost" class="project-row" @click="emit('session', { selectedProject: project.id })">
        <span><strong>{{ text(project.title) }}</strong><small>{{ project.owner }} · {{ text(project.status) }}</small></span><span>{{ project.progress }}%</span>
      </Button>
    </template>
    <template v-else-if="session.page.includes('projects')">
      <div class="page-filters">
        <Input type="search" :aria-label="text('搜索示例项目')" :placeholder="text('搜索示例项目')" :model-value="session.contentQuery" @update:model-value="emit('session', { contentQuery: String($event) })" /><Select :model-value="session.projectStatus" @update:model-value="emit('session', { projectStatus: String($event) })">
          <SelectTrigger :aria-label="text('项目状态筛选')">
            <SelectValue />
          </SelectTrigger><SelectContent>
            <SelectGroup>
              <SelectItem value="all">
                {{ text('全部状态') }}
              </SelectItem><SelectItem v-for="status in ['进行中', '已完成', '已归档']" :key="status" :value="status">
                {{ text(status) }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <Button v-for="project in projects" :key="project.id" variant="ghost" class="project-row" @click="emit('session', { selectedProject: project.id })">
        <span><strong>{{ text(project.title) }}</strong><small>{{ project.owner }} · {{ text(project.status) }}</small></span><span>{{ project.progress }}%</span>
      </Button>
      <Empty v-if="!projects.length" class="py-7">
        <EmptyHeader>
          <EmptyDescription>
            {{ text('没有匹配的项目') }}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </template>
    <template v-else-if="session.page === 'members'">
      <Input class="member-search" type="search" :aria-label="text('搜索示例成员')" :placeholder="text('搜索示例成员')" :model-value="session.contentQuery" @update:model-value="emit('session', { contentQuery: String($event) })" />
      <div v-for="member in members" :key="member" class="member-row">
        <span class="member-avatar">{{ member[0] }}</span><strong>{{ member }}</strong><span>{{ text('成员') }}</span>
      </div>
      <Empty v-if="!members.length" class="py-7">
        <EmptyHeader>
          <EmptyDescription>
            {{ text('没有匹配的成员') }}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </template>
    <template v-else-if="session.page === 'roles'">
      <Card v-for="role in ['管理员', '编辑者', '查看者']" :key="role" class="info-card">
        <CardHeader><CardTitle>{{ text(role) }}</CardTitle></CardHeader><CardContent><p>{{ text(role === '管理员' ? '管理工作区及成员权限。' : role === '编辑者' ? '维护项目内容和工作进度。' : '浏览项目与团队信息。') }}</p></CardContent>
      </Card>
    </template>
    <template v-else-if="session.page === 'notifications'">
      <Card class="info-card">
        <CardHeader><CardTitle>{{ text('通知偏好') }}</CardTitle></CardHeader><CardContent>
          <Field orientation="horizontal">
            <Switch :id="`${id}-email`" :model-value="session.emailUpdates" @update:model-value="emit('session', { emailUpdates: $event })" /><FieldLabel :for="`${id}-email`">
              {{ text('接收项目进度邮件') }}
            </FieldLabel>
          </Field><p>{{ text('此开关仅用于体验，不会发送邮件。') }}</p>
        </CardContent>
      </Card>
    </template>
    <template v-else>
      <Card class="info-card">
        <CardHeader><CardTitle>Acme Workspace</CardTitle></CardHeader><CardContent>
          <p>{{ text('示例工作区') }}</p><dl><dt>{{ text('团队成员') }}</dt><dd>6</dd><dt>{{ text('项目管理') }}</dt><dd>8</dd></dl><Button variant="link" class="text-button" @click="emit('navigate', 'notifications')">
            {{ text('设置通知偏好') }}
          </Button>
        </CardContent>
      </Card>
    </template>
    <!-- AI modified: sample detail belongs to the experience session, never to saved layout requirements. -->
    <aside v-if="selectedProject" class="project-detail" role="region" :aria-label="text('示例项目详情')">
      <div class="section-heading">
        <h4>{{ text('示例项目详情') }}</h4><Button variant="link" class="text-button" @click="emit('session', { selectedProject: null })">
          {{ text('关闭详情') }}
        </Button>
      </div><strong>{{ text(selectedProject.title) }}</strong><dl><dt>{{ text('负责人') }}</dt><dd>{{ selectedProject.owner }}</dd><dt>{{ text('状态') }}</dt><dd>{{ text(selectedProject.status) }}</dd><dt>{{ text('完成进度') }}</dt><dd>{{ selectedProject.progress }}%</dd></dl>
    </aside>
    <footer class="page-footer">
      {{ text('示例内容 · 可放心体验') }}
    </footer>
  </section>
</template>

<style scoped>
.sample-page { padding: 24px; font-size: 13px; min-width: 0; }
.page-eyebrow { font-size: 11px; color: var(--muted-foreground); margin-bottom: 16px; }
.page-title { font-size: 22px; font-weight: 650; margin-bottom: 12px; }
.page-intro { color: var(--muted-foreground); margin-bottom: 24px; line-height: 1.7; }
.overview-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 28px; }

.overview-stats small, .project-row small { display: block; color: var(--muted-foreground); margin-bottom: 8px; font-size: 11px; }
.overview-stats strong { font-size: 24px; }
.section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 22px 0 10px; }
h4 { font-weight: 600; }
.project-row { height: auto; white-space: normal; display: flex; width: 100%; align-items: center; justify-content: space-between; text-align: left; padding: 16px 4px; gap: 12px; border-bottom: 1px solid var(--border); cursor: pointer; }
.project-row small { margin: 8px 0 0; }
.page-filters { display: flex; flex-wrap: wrap; gap: 10px; margin: 20px 0; }
.page-filters input, .member-search { flex: 1; min-width: 100px; }
.member-row { display: flex; align-items: center; gap: 12px; padding: 20px 0; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
.member-avatar { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--muted); }
.member-row > span:last-child { margin-left: auto; color: var(--muted-foreground); font-size: 11px; }
.info-card { margin: 18px 0; }
.info-card p { margin-top: 12px; color: var(--muted-foreground); line-height: 1.7; }
dl { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 20px 0; }
dt { color: var(--muted-foreground); }
.project-detail { position: sticky; bottom: 12px; margin-top: 20px; padding: 4px 18px 12px; background: var(--background); border: 1px solid var(--border); border-radius: 10px; box-shadow: 0 8px 32px #0002; }
.page-footer { padding: 28px 0; color: var(--muted-foreground); font-size: 12px; }
@container (max-width: 460px) { .sample-page { padding: 16px; }  }
</style>
