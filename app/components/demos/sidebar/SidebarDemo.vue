<script setup lang="ts">
import type { SidebarSession } from '../../../lib/sidebar-demo'
import type { DemoParameters } from '../../../types/glossary'
import { ref, shallowRef, useId } from 'vue'
import { Icon } from '#components'
import { useGlossaryLocale } from '../../../composables/use-glossary-locale'
import { defaultParameters } from '../../../lib/glossary'
import { createSidebarSession } from '../../../lib/sidebar-demo'
import { Button } from '../../ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../../ui/dialog'
import { Label } from '../../ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import SidebarSettings from './SidebarSettings.vue'
import SidebarWorkspace from './SidebarWorkspace.vue'

defineProps<{ parameters: DemoParameters }>()
const emit = defineEmits<{ change: [parameters: DemoParameters] }>()
const { text } = useGlossaryLocale()
const id = useId()
// AI modified: both device controls share one model across the inline and fullscreen previews.
const session = ref(createSidebarSession())
const viewport = shallowRef<'auto' | 'desktop' | 'mobile'>('auto')
const isFullscreen = shallowRef(false)
const isToolsOpen = shallowRef(false)
const replayCount = shallowRef(0)
function experience(patch: Partial<SidebarSession>): void {
  session.value = {
    ...session.value,
    ...patch,
  }
}
function replay(): void {
  session.value = createSidebarSession()
  replayCount.value++
}
</script>

<template>
  <!-- AI modified: the session lives above both render locations, preserving navigation and scroll during fullscreen switches. -->
  <div class="sidebar-demo">
    <div class="experience-toolbar">
      <div class="viewport-control">
        <Label :for="`${id}-inline`">{{ text('预览设备') }}</Label><Select v-model="viewport">
          <SelectTrigger :id="`${id}-inline`" :aria-label="text('预览设备')">
            <SelectValue />
          </SelectTrigger><SelectContent>
            <SelectGroup>
              <SelectItem value="auto">
                {{ text('适应窗口') }}
              </SelectItem><SelectItem value="desktop">
                {{ text('桌面') }}
              </SelectItem><SelectItem value="mobile">
                {{ text('手机') }}
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <Button variant="outline" size="sm" :aria-expanded="isToolsOpen" @click="isToolsOpen = !isToolsOpen">
        {{ text('布局工具') }}
      </Button>
      <Dialog v-model:open="isFullscreen">
        <DialogTrigger as-child>
          <Button variant="outline" size="sm">
            <Icon name="lucide:maximize" :size="14" />{{ text('全屏体验') }}
          </Button>
        </DialogTrigger>
        <DialogContent class="sidebar-fullscreen translate-x-0 translate-y-0" :show-close-button="false">
          <header class="fullscreen-heading">
            <div><DialogTitle>{{ text('侧栏交互体验') }}</DialogTitle><DialogDescription>{{ text('布局设置同步保存，菜单与示例操作仅用于体验。') }}</DialogDescription></div><DialogClose as-child>
              <Button variant="outline">
                {{ text('退出全屏') }}
              </Button>
            </DialogClose>
          </header>
          <div class="fullscreen-body">
            <div class="experience-toolbar">
              <div class="viewport-control">
                <Label :for="`${id}-fullscreen`">{{ text('预览设备') }}</Label><Select v-model="viewport">
                  <SelectTrigger :id="`${id}-fullscreen`" :aria-label="text('全屏预览设备')">
                    <SelectValue />
                  </SelectTrigger><SelectContent>
                    <SelectGroup>
                      <SelectItem value="auto">
                        {{ text('适应窗口') }}
                      </SelectItem><SelectItem value="desktop">
                        {{ text('桌面') }}
                      </SelectItem><SelectItem value="mobile">
                        {{ text('手机') }}
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div><Button variant="outline" size="sm" @click="replay">
                {{ text('重播演示') }}
              </Button><Button variant="outline" size="sm" @click="emit('change', defaultParameters('sidebar'))">
                {{ text('恢复默认参数') }}
              </Button>
            </div>
            <SidebarSettings :parameters="parameters" toolbar @change="emit('change', $event)" />
            <SidebarWorkspace v-if="isFullscreen" :key="replayCount" :parameters="parameters" :session="session" :viewport="viewport" @change="emit('change', $event)" @session="experience" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
    <SidebarSettings v-if="isToolsOpen && !isFullscreen" :parameters="parameters" toolbar @change="emit('change', $event)" />
    <SidebarWorkspace v-if="!isFullscreen" :parameters="parameters" :session="session" :viewport="viewport" @change="emit('change', $event)" @session="experience" />
  </div>
</template>

<style scoped>
.sidebar-demo { padding: 18px; min-width: 0; }
.experience-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 14px; }
.viewport-control { display: flex; align-items: center; gap: 8px; font-size: 12px; }
.sidebar-demo > .sidebar-settings, .fullscreen-body > .sidebar-settings { margin-bottom: 16px; padding: 14px; border: 1px solid var(--border); border-radius: 8px; }
:global(.sidebar-fullscreen[data-slot='dialog-content']) { inset: 0; translate: none; transform: none; width: 100vw; max-width: none; height: 100dvh; max-height: none; border-radius: 0; display: flex; flex-direction: column; padding: 0; gap: 0; overflow: hidden; animation: none; }
.fullscreen-heading { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 16px 20px; border-bottom: 1px solid var(--border); }
.fullscreen-body { flex: 1; min-height: 0; overflow: auto; padding: 20px; }
@media (max-width: 540px) { .sidebar-demo { padding: 10px; } .fullscreen-body { padding: 10px; } .fullscreen-heading { padding: 12px; } }
</style>
