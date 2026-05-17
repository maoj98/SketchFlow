<template>
  <div class="property-bar">
    <div class="property-bar__left">
      <div class="logo">
        <Box :size="24" />
        <span class="logo__text">SketchFlow</span>
      </div>
    </div>

    <div class="property-bar__center">
      <template v-if="selectedShape">
        <div class="property-group">
          <label class="property-label">X</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedShape.x)"
            @change="updateProperty('x', $event)"
          />
        </div>
        <div class="property-group">
          <label class="property-label">Y</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedShape.y)"
            @change="updateProperty('y', $event)"
          />
        </div>
        <div class="property-group">
          <label class="property-label">W</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedShape.width)"
            @change="updateProperty('width', $event)"
          />
        </div>
        <div class="property-group">
          <label class="property-label">H</label>
          <input
            type="number"
            class="property-input"
            :value="Math.round(selectedShape.height)"
            @change="updateProperty('height', $event)"
          />
        </div>

        <div class="property-divider" />

        <div class="property-group">
          <label class="property-label">Fill</label>
          <input
            type="color"
            class="property-color"
            :value="selectedShape.fillColor || '#FFFFFF'"
            @change="updateProperty('fillColor', $event)"
          />
        </div>
        <div class="property-group">
          <label class="property-label">Stroke</label>
          <input
            type="color"
            class="property-color"
            :value="selectedShape.strokeColor || '#000000'"
            @change="updateProperty('strokeColor', $event)"
          />
        </div>
        <div class="property-group">
          <label class="property-label">Width</label>
          <input
            type="number"
            class="property-input property-input--small"
            :value="selectedShape.strokeWidth"
            min="0"
            max="20"
            @change="updateProperty('strokeWidth', $event)"
          />
        </div>
      </template>
      <template v-else>
        <span class="property-bar__placeholder">Select a shape to edit properties</span>
      </template>
    </div>

    <div class="property-bar__right">
      <div class="zoom-control">
        <button class="zoom-btn" @click="zoomOut">
          <Minus :size="16" />
        </button>
        <span class="zoom-value">{{ Math.round(viewport.zoom * 100) }}%</span>
        <button class="zoom-btn" @click="zoomIn">
          <Plus :size="16" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Box, Plus, Minus } from 'lucide-vue-next'
import { useCanvasStore } from '@/stores/canvas'

const canvasStore = useCanvasStore()

const selectedShape = computed(() => {
  return canvasStore.selectedShapes[0] || null
})

const viewport = computed(() => canvasStore.viewport)

function updateProperty(prop: string, event: Event) {
  if (!selectedShape.value) return
  const target = event.target as HTMLInputElement
  let value: any = target.value
  
  if (['x', 'y', 'width', 'height', 'strokeWidth'].includes(prop)) {
    value = parseFloat(value)
  }
  
  canvasStore.updateShape(selectedShape.value, { [prop]: value })
}

function zoomIn() {
  canvasStore.setViewport({ zoom: Math.min(canvasStore.viewport.zoom * 1.2, 5) })
}

function zoomOut() {
  canvasStore.setViewport({ zoom: Math.max(canvasStore.viewport.zoom / 1.2, 0.1) })
}
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.property-bar {
  height: $topbar-height;
  background: $surface-color;
  border-bottom: 1px solid $border-color;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 16px;
}

.property-bar__left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  color: $primary-color;

  &__text {
    font-weight: 700;
    font-size: 16px;
  }
}

.property-bar__center {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
}

.property-bar__placeholder {
  color: $text-muted;
  font-size: 13px;
}

.property-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.property-label {
  font-size: 12px;
  color: $text-secondary;
  font-weight: 500;
}

.property-input {
  width: 60px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid $border-color;
  border-radius: $radius-sm;
  font-size: 13px;
  transition: all $transition-fast;

  &:focus {
    border-color: $primary-color;
    box-shadow: 0 0 0 2px rgba($primary-color, 0.1);
  }

  &--small {
    width: 48px;
  }
}

.property-color {
  width: 32px;
  height: 28px;
  padding: 2px;
  border: 1px solid $border-color;
  border-radius: $radius-sm;
  cursor: pointer;
  background: none;

  &::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  &::-webkit-color-swatch {
    border-radius: 2px;
    border: none;
  }
}

.property-divider {
  width: 1px;
  height: 24px;
  background: $border-color;
}

.property-bar__right {
  display: flex;
  align-items: center;
}

.zoom-control {
  display: flex;
  align-items: center;
  gap: 8px;
  background: $bg-color;
  border-radius: $radius-md;
  padding: 4px;
}

.zoom-btn {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $radius-sm;
  color: $text-secondary;
  transition: all $transition-fast;

  &:hover {
    background: $surface-color;
    color: $text-primary;
  }
}

.zoom-value {
  font-size: 13px;
  font-weight: 500;
  min-width: 48px;
  text-align: center;
}
</style>
