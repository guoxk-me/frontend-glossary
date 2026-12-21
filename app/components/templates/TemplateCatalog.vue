<script setup lang="ts">
import { computed } from 'vue'
import { Icon, NuxtLink } from '#components'
import { useGlossaryLocale } from '../../composables/use-glossary-locale'
import { useTemplates } from '../../composables/use-templates'
import { useLibraryStore } from '../../stores/library'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '../ui/empty'
import TemplateFullscreenPreview from './TemplateFullscreenPreview.vue'
import TemplatePreview from './TemplatePreview.vue'

const { text, isEnglish, localePath } = useGlossaryLocale()
const { templates } = useTemplates()
const library = useLibraryStore()
// AI modified: this list only restores saved cases; browsing starts in dictionary terms.
const available = computed(() => templates.value.filter(entry => library.templateFavorites.includes(entry.slug)))
</script>

<template>
  <section class="template-catalog">
    <header>
      <h1>{{ text('收藏的布局案例') }}</h1>
      <p class="page-lead">
        {{ text('收藏的完整案例，下次可继续调整区域或加入方案。') }}
      </p>
    </header>
    <div class="template-results-heading">
      <h2>{{ text('完整布局案例') }}</h2><span>{{ available.length }} {{ text('个案例') }}</span>
    </div>
    <!-- AI modified: case cards reuse library chrome while preserving the preview and selection flow. -->
    <Card v-for="template in available" :key="template.slug" class="template-card gap-0 py-0">
      <NuxtLink :to="localePath(`/layouts/${template.slug}`)" :aria-label="isEnglish ? template.english : template.title" class="template-card-preview">
        <TemplatePreview :src="template.pages[0]!.thumbnail" :title="isEnglish ? template.english : template.title" />
      </NuxtLink>
      <div class="template-card-copy">
        <CardHeader class="p-0">
          <div class="flex flex-wrap gap-2">
            <Badge variant="secondary">
              {{ text(template.origin === 'original' ? '原创' : '外部参考') }}
            </Badge><Badge variant="secondary">
              {{ text(template.kind === 'page' ? '单页案例' : '整站案例') }}
            </Badge>
          </div>
          <CardTitle><NuxtLink :to="localePath(`/layouts/${template.slug}`)">{{ isEnglish ? template.english : template.title }}</NuxtLink></CardTitle>
          <CardDescription v-if="!isEnglish">
            {{ template.english }}
          </CardDescription>
        </CardHeader><CardContent class="p-0">
          <p class="text-sm leading-6 text-muted-foreground">
            {{ template.description[isEnglish ? 'en' : 'zh'] }}
          </p>
          <p class="text-xs text-muted-foreground">
            {{ text(template.pages.some(page => page.demo) ? '可交互预览' : '静态预览') }} · {{ template.pages.length }} {{ text('个页面') }}
          </p>
        </CardContent><CardFooter class="flex flex-wrap gap-2 px-0">
          <!-- AI modified: let visitors try available demos before entering the selection flow. -->
          <TemplateFullscreenPreview v-if="template.pages[0]!.demo" :src="template.pages[0]!.preview" :title="isEnglish ? template.english : template.title" :demo="template.pages[0]!.demo" />
          <Button as-child>
            <NuxtLink :to="localePath(`/layouts/${template.slug}`)"><Icon name="lucide:arrow-right" />{{ text('使用这个案例') }}</NuxtLink>
          </Button>
          <Button variant="outline" size="icon" :disabled="!library.isReady" :aria-label="text(library.templateFavorites.includes(template.slug) ? '取消收藏案例' : '收藏案例')" :aria-pressed="library.templateFavorites.includes(template.slug)" @click="library.toggleTemplateFavorite(template.slug)">
            <!-- AI modified: remount after favorite state changes so its bundled icon is initialized. -->
            <Icon :key="library.templateFavorites.includes(template.slug) ? 'saved' : 'unsaved'" :name="library.templateFavorites.includes(template.slug) ? 'lucide:bookmark-check' : 'lucide:bookmark'" />
          </Button>
        </CardFooter>
      </div>
    </Card>
    <Empty v-if="!available.length" class="border min-h-64">
      <EmptyHeader><EmptyTitle>{{ text('还没有收藏案例') }}</EmptyTitle><EmptyDescription>{{ text('从布局词条查看完整案例，收藏后可以在这里找到。') }}</EmptyDescription></EmptyHeader>
      <Button as-child variant="outline">
        <NuxtLink :to="{ path: localePath('/'), query: { category: 'layout' } }">{{ text('浏览布局词条') }}</NuxtLink>
      </Button>
    </Empty>
  </section>
</template>

<style scoped>
.template-catalog { display: flex; flex-direction: column; gap: 24px; }
.template-results-heading { display: flex; justify-content: space-between; font-size: 13px; }
.template-results-heading span { color: var(--muted-foreground); }
.template-card { display: grid; grid-template-columns: minmax(0,1.45fr) minmax(280px,1fr); overflow: hidden; }
.template-card-preview { display: flex; align-items: center; padding: 20px; background: var(--muted); min-width: 0; }
.template-card-copy { display: flex; flex-direction: column; align-items: start; gap: 16px; padding: 26px; }
.template-card-copy h2 { font-size: 21px; font-weight: 600; }
@media(max-width:1100px) { .template-card { grid-template-columns: 1fr; }.template-card-preview { padding: 16px; } }
@media(max-width:540px) { .template-card-copy { padding: 20px; } }
@media(max-width:540px) { .template-catalog :deep([data-slot="button"]) { min-height: 44px; } }
</style>
