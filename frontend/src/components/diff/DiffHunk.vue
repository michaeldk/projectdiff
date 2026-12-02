<script setup lang="ts">
import { computed } from 'vue'

import UiCheckbox from '@/components/ui/UiCheckbox.vue'
import type { CheckState } from '@/composables/useSelection'
import type { Hunk, Line } from '@/types/diff'
import { selectableLineIds } from '@/types/diff'

import DiffLine from './DiffLine.vue'

const props = defineProps<{
  hunk: Hunk
  checkState: CheckState
  isSelected: (id: string) => boolean
}>()

const emit = defineEmits<{
  toggleHunk: []
  toggleLine: [line: Line]
  toggleBlock: [lines: Line[]]
}>()

const canToggle = computed(() => selectableLineIds(props.hunk).length > 0)
const checked = computed(() => props.checkState === 'checked')
const indeterminate = computed(() => props.checkState === 'indeterminate')
const additionBlocks = computed(() => {
  const blocks = new Map<string, { lines: Line[]; first: boolean }>()
  let currentBlock: Line[] = []

  function saveBlock(): void {
    for (const [index, line] of currentBlock.entries()) {
      blocks.set(line.id, { lines: currentBlock, first: index === 0 })
    }
    currentBlock = []
  }

  for (const line of props.hunk.lines) {
    if (line.kind === 'add') currentBlock.push(line)
    else saveBlock()
  }
  saveBlock()

  return blocks
})

const header = computed(() => {
  const base = `@@ -${props.hunk.old_start},${props.hunk.old_count} +${props.hunk.new_start},${props.hunk.new_count} @@`
  return props.hunk.section ? `${base} ${props.hunk.section}` : base
})

function onHunkCheck(value: boolean): void {
  void value
  emit('toggleHunk')
}

function isLineSelected(line: Line): boolean {
  const block = additionBlocks.value.get(line.id)
  return block ? block.lines.every(({ id }) => props.isSelected(id)) : props.isSelected(line.id)
}

function isLineIndeterminate(line: Line): boolean {
  const block = additionBlocks.value.get(line.id)
  if (!block) return false
  const selectedCount = block.lines.filter(({ id }) => props.isSelected(id)).length
  return selectedCount > 0 && selectedCount < block.lines.length
}

function showLineCheckbox(line: Line): boolean {
  const block = additionBlocks.value.get(line.id)
  return !block || block.first
}

function onLineToggle(line: Line): void {
  const block = additionBlocks.value.get(line.id)
  if (block) emit('toggleBlock', block.lines)
  else emit('toggleLine', line)
}
</script>

<template>
  <div class="flex flex-col">
    <div class="diff-hunk-header flex items-center gap-2">
      <UiCheckbox
        v-if="canToggle"
        :model-value="checked"
        :indeterminate="indeterminate"
        @update:model-value="onHunkCheck"
      />
      <span>{{ header }}</span>
    </div>
    <DiffLine
      v-for="line in hunk.lines"
      :key="line.id"
      :line="line"
      :selected="isLineSelected(line)"
      :indeterminate="isLineIndeterminate(line)"
      :show-checkbox="showLineCheckbox(line)"
      @toggle="onLineToggle(line)"
    />
  </div>
</template>
