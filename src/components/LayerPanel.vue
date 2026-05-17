<template>
  <div class="layer-panel">
    <div class="layer-panel__header">
      <h3 class="layer-panel__title">Layers</h3>
    </div>

    <div class="layer-panel__list scrollbar-thin">
      <div
        v-for="shape in sortedShapes"
        :key="shape.id"
        class="layer-item"
        :class="{ 'layer-item--selected': isSelected(shape.id) }"
        @click="selectLayer(shape.id, $event)"
      >
        <div class="layer-item__icon">
          <component :is="getShapeIcon(shape.type)" :size="16" />
        </div>
        <span class="layer-item__name">{{ shape.name || shape.type }}</span>
        <button class="layer-item__visibility" @click.stop>
          <Eye :size="14" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Square, Circle, Minus, Type, Eye, GitBranch } from 'lucide-vue-next'
import { useCanvasStore } from '@/stores/canvas'

const canvasStore = useCanvasStore()

const sortedShapes = computed(() => {
  return [...canvasStore.shapes].sort((a, b) => b.zIndex - a.zIndex)
})

function getShapeIcon(type: string) {
  const icons: Record<string, any> = {
    rectangle: Square,
    ellipse: Circle,
    line: Minus,
    text: Type,
    connector: GitBranch
  }
  return icons[type] || Square
}

function isSelected(id: string): boolean {
  return canvasStore.selectedIds.includes(id)
}

function selectLayer(id: string, event: MouseEvent) {
  canvasStore.selectShape(id, event.shiftKey)
}
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.layer-panel {
  width: $panel-width;
  height: 100%;
  background: $surface-color;
  border-left: 1px solid $border-color;
  display: flex;
  flex-direction: column;
}

.layer-panel__header {
  padding: 12px 16px;
  border-bottom: 1px solid $border-color;
}

.layer-panel__title {
  font-size: 14px;
  font-weight: 600;
  color: $text-primary;
}

.layer-panel__list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.layer-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: $radius-md;
  cursor: pointer;
  transition: all $transition-fast;

  &:hover {
    background: $bg-color;
  }

  &--selected {
    background: rgba($primary-color, 0.1);
    color: $primary-color;
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
  }

  &__name {
    flex: 1;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__visibility {
    color: $text-muted;
    padding: 4px;
    border-radius: 4px;
    transition: all $transition-fast;

    &:hover {
      background: rgba($primary-color, 0.1);
      color: $primary-color;
    }
  }
}
</style>
