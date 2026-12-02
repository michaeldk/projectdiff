import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import type { Hunk } from '@/types/diff'

import DiffHunk from './DiffHunk.vue'

function hunk(lines: Hunk['lines']): Hunk {
  return {
    old_start: 1,
    old_count: 2,
    new_start: 1,
    new_count: 4,
    section: '',
    lines,
  }
}

describe('DiffHunk', () => {
  it('uses one checkbox for each contiguous block of added lines', async () => {
    const addedLines = [
      { id: 'add-1', kind: 'add' as const, old_no: null, new_no: 1, text: 'one' },
      { id: 'add-2', kind: 'add' as const, old_no: null, new_no: 2, text: 'two' },
    ]
    const wrapper = mount(DiffHunk, {
      props: {
        hunk: hunk([
          { id: 'ctx', kind: 'ctx', old_no: 1, new_no: 1, text: 'context' },
          ...addedLines,
          { id: 'del', kind: 'del', old_no: 2, new_no: null, text: 'removed' },
          { id: 'add-3', kind: 'add', old_no: null, new_no: 3, text: 'three' },
        ]),
        checkState: 'unchecked',
        isSelected: () => false,
      },
    })

    const checkboxes = wrapper.findAll('input[type="checkbox"]')
    expect(checkboxes).toHaveLength(4)

    await checkboxes[1]!.setValue(true)
    expect(wrapper.emitted('toggleBlock')?.[0]?.[0]).toEqual(addedLines)
  })
})
