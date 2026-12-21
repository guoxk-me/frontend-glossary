<script setup lang="ts">
import { Separator } from '../ui/separator'

const props = withDefaults(defineProps<{
  value: number
  min: number
  max: number
  step: number
  label: string
  controls?: string
  axis?: 'x' | 'y'
  pixelsPerUnit?: number
  direction?: number
  unit?: string
}>(), {
  axis: 'x',
  pixelsPerUnit: 1,
  direction: 1,
  unit: 'px',
})
const emit = defineEmits<{ change: [dimension: number] }>()
let drag: { pointerId: number, start: number, initial: number, unitsPerPixel: number } | undefined
function resize(requested: number): void {
  const dimension = Math.min(props.max, Math.max(props.min, Math.round(requested / props.step) * props.step))
  if (dimension !== props.value)
    emit('change', dimension)
}
function startResize(event: PointerEvent): void {
  if (!event.isPrimary || event.button !== 0 || !(event.currentTarget instanceof HTMLElement) || props.pixelsPerUnit <= 0)
    return
  event.preventDefault()
  event.currentTarget.focus({ preventScroll: true })
  // AI modified: capture the starting scale so reflow cannot change the meaning of an ongoing drag.
  drag = {
    pointerId: event.pointerId,
    start: props.axis === 'x'
      ? event.clientX
      : event.clientY,
    initial: props.value,
    unitsPerPixel: props.direction / props.pixelsPerUnit,
  }
  event.currentTarget.setPointerCapture(event.pointerId)
}
function moveResize(event: PointerEvent): void {
  if (drag?.pointerId === event.pointerId) {
    resize(drag.initial + ((props.axis === 'x'
      ? event.clientX
      : event.clientY) - drag.start) * drag.unitsPerPixel)
  }
}
function stopResize(event: PointerEvent): void {
  if (drag?.pointerId !== event.pointerId)
    return
  drag = undefined
  const handle = event.currentTarget
  if (handle instanceof HTMLElement && handle.hasPointerCapture(event.pointerId))
    handle.releasePointerCapture(event.pointerId)
}
function resizeWithKeyboard(event: KeyboardEvent): void {
  const decrease = props.axis === 'x'
    ? 'ArrowLeft'
    : 'ArrowUp'
  const increase = props.axis === 'x'
    ? 'ArrowRight'
    : 'ArrowDown'
  const adjustments: Record<string, number> = {
    [decrease]: props.value - props.step * props.direction,
    [increase]: props.value + props.step * props.direction,
    Home: props.min,
    End: props.max,
  }
  const requested = adjustments[event.key]
  if (requested === undefined)
    return
  event.preventDefault()
  resize(requested)
}
</script>

<template>
  <!-- AI modified: use the shared separator while retaining domain-specific pointer and keyboard resizing. -->
  <Separator :decorative="false" :orientation="axis === 'x' ? 'vertical' : 'horizontal'" class="layout-resize-handle" :class="{ horizontal: axis === 'y' }" tabindex="0" :aria-orientation="axis === 'x' ? 'vertical' : 'horizontal'" :aria-label="label" :aria-controls="controls" :aria-valuemin="min" :aria-valuemax="max" :aria-valuenow="value" :aria-valuetext="`${value} ${unit}`" :title="`${label} · ${value} ${unit}`" @pointerdown="startResize" @pointermove="moveResize" @pointerup="stopResize" @pointercancel="stopResize" @lostpointercapture="stopResize" @keydown="resizeWithKeyboard">
    <span aria-hidden="true" />
  </Separator>
</template>

<style scoped>
.layout-resize-handle { position: relative; flex: 0 0 14px; align-self: stretch; display: flex; justify-content: center; align-items: center; cursor: col-resize; touch-action: none; user-select: none; background: var(--background); z-index: 2; }
.layout-resize-handle span { width: 3px; height: 28px; border-radius: 3px; background: var(--muted-foreground); opacity: .5; }
.layout-resize-handle.horizontal { flex: none; width: 100%; height: 14px; cursor: row-resize; }
.layout-resize-handle.horizontal span { width: 28px; height: 3px; }
.layout-resize-handle:hover span, .layout-resize-handle:focus-visible span { opacity: 1; background: var(--primary); }
.layout-resize-handle:focus-visible { outline: 2px solid var(--ring); outline-offset: -2px; }
@media (pointer: coarse) { .layout-resize-handle { flex-basis: 20px; } .layout-resize-handle.horizontal { height: 20px; } }
</style>
