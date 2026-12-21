import { flushPromises } from '@vue/test-utils'
import { expect } from 'vitest'

// AI modified: choose through visible library controls, including options teleported into dialogs.
export async function chooseOption(triggerSelector: string, label: string): Promise<void> {
  const trigger = document.querySelector<HTMLElement>(triggerSelector)
  expect(trigger, `Missing select trigger: ${triggerSelector}`).not.toBeNull()
  trigger!.focus()
  trigger!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await flushPromises()
  const option = [
    ...document.querySelectorAll<HTMLElement>('[role="option"]'),
  ]
    .find(option => option.textContent?.trim() === label)
  expect(option, `Missing option: ${label}`).toBeDefined()
  option!.focus()
  option!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  await flushPromises()
}
