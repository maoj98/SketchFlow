<template>
  <div class="toolbar">
    <div class="toolbar__group">
      <button
        v-for="tool in tools"
        :key="tool.id"
        class="toolbar__btn"
        :class="{ 'toolbar__btn--active': currentTool === tool.id }"
        @click="setTool(tool.id)"
        :title="`${tool.name} (${tool.shortcut})`"
      >
        <component :is="tool.icon" :size="20" />
      </button>
    </div>

    <div class="toolbar__divider" />

    <div class="toolbar__group">
      <button class="toolbar__btn" title="Delete (Del)" @click="deleteSelected">
        <Trash2 :size="20" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  MousePointer2,
  Square,
  Circle,
  Minus,
  Type,
  Trash2,
  GitBranch
} from 'lucide-vue-next'
import { useCanvasStore } from '@/stores/canvas'

const canvasStore = useCanvasStore()

const currentTool = computed(() => canvasStore.currentTool)

const tools = [
  { id: 'select', name: 'Select', icon: MousePointer2, shortcut: 'V' },
  { id: 'rect', name: 'Rectangle', icon: Square, shortcut: 'R' },
  { id: 'ellipse', name: 'Ellipse', icon: Circle, shortcut: 'O' },
  { id: 'line', name: 'Line', icon: Minus, shortcut: 'L' },
  { id: 'text', name: 'Text', icon: Type, shortcut: 'T' },
  { id: 'connector', name: 'Connector', icon: GitBranch, shortcut: 'C' }
]

function setTool(toolId: string) {
  canvasStore.setTool(toolId as any)
}

function deleteSelected() {
  canvasStore.deleteSelected()
}
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.toolbar {
  width: $toolbar-width;
  height: 100%;
  background: $surface-color;
  border-right: 1px solid $border-color;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.toolbar__group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px;
}

.toolbar__divider {
  height: 1px;
  background: $border-color;
  margin: 4px 0;
}

.toolbar__btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-md;
  color: $text-secondary;
  transition: all $transition-fast;

  &:hover {
    background: $bg-color;
    color: $text-primary;
  }

  &--active {
    background: $primary-color;
    color: white;

    &:hover {
      background: $primary-dark;
      color: white;
    }
  }
}
</style>
