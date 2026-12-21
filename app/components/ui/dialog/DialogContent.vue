<script setup lang="ts">
import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'

import { reactiveOmit } from '@vueuse/core'
import { cn } from 'cn'
import {
  DialogClose,
  DialogContent,
  DialogPortal,
  useForwardPropsEmits,
} from 'reka-ui'
import { Icon } from '#components'
import { Button } from '@/components/ui/button'
import { useGlossaryLocale } from '../../../composables/use-glossary-locale'
import DialogOverlay from './DialogOverlay.vue'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<DialogContentProps & { class?: HTMLAttributes['class'], showCloseButton?: boolean, contained?: boolean, side?: 'left' | 'right' }>(), {
  showCloseButton: true,
})

const emits = defineEmits<DialogContentEmits>()

// AI modified: close controls follow the same interface language as their dialog.
const { text } = useGlossaryLocale()

const delegatedProps = reactiveOmit(props, 'class', 'showCloseButton', 'contained', 'side')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <!-- AI modified: contained previews reuse modal focus handling without teleporting outside their sample frame. -->
  <DialogPortal :disabled="contained">
    <DialogOverlay :class="contained ? 'absolute' : undefined" />
    <DialogContent
      data-slot="dialog-content"
      v-bind="{ ...$attrs, ...forwarded }"
      :class="cn(contained ? 'bg-popover text-popover-foreground absolute inset-y-0 z-50 outline-none' : 'bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:zoom-out-95 data-open:zoom-in-95 ring-foreground/10 grid max-w-[calc(100%-2rem)] gap-4 rounded-xl p-4 text-sm ring-1 duration-100 sm:max-w-sm fixed top-1/2 left-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 outline-none', contained && (side === 'right' ? 'right-0' : 'left-0'), props.class)"
    >
      <slot />

      <DialogClose
        v-if="showCloseButton"
        data-slot="dialog-close"
        as-child
      >
        <Button variant="ghost" class="absolute top-2 right-2" size="icon-sm">
          <Icon name="lucide:x" />
          <span class="sr-only">{{ text('关闭') }}</span>
        </Button>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
