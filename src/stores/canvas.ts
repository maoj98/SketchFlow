import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Shape, Rectangle, Ellipse, Line, Text } from '@/core'
import type { CanvasViewport, ToolType } from '@/types'

export const useCanvasStore = defineStore('canvas', () => {
  const shapes = ref<Shape[]>([])
  const selectedIds = ref<string[]>([])
  const currentTool = ref<ToolType>('select')
  const viewport = ref<CanvasViewport>({ zoom: 1, panX: 400, panY: 300 })

  const selectedShapes = computed(() => {
    return shapes.value.filter(s => selectedIds.value.includes(s.id))
  })

  function addShape(shape: Shape): void {
    shape.zIndex = shapes.value.length
    shapes.value.push(shape)
  }

  function selectShape(id: string, add: boolean = false): void {
    if (add) {
      if (selectedIds.value.includes(id)) {
        selectedIds.value = selectedIds.value.filter(i => i !== id)
      } else {
        selectedIds.value.push(id)
      }
    } else {
      selectedIds.value = [id]
    }
  }

  function selectShapes(shapesList: Shape[]): void {
    selectedIds.value = shapesList.map(s => s.id)
  }

  function clearSelection(): void {
    selectedIds.value = []
  }

  function setTool(tool: ToolType): void {
    currentTool.value = tool
  }

  function setViewport(newViewport: Partial<CanvasViewport>): void {
    viewport.value = { ...viewport.value, ...newViewport }
  }

  function deleteSelected(): void {
    shapes.value = shapes.value.filter(s => !selectedIds.value.includes(s.id))
    selectedIds.value = []
  }

  function updateShape(shape: Shape, updates: Partial<Shape>): void {
    Object.assign(shape, updates)
    shape.updateTransform?.()
    shape.markDirty?.()
  }

  function markAllDirty(): void {
    shapes.value.forEach(s => s.markDirty?.())
  }

  function initializeMockData(): void {
    const rect1 = new Rectangle({
      x: 100,
      y: 100,
      width: 150,
      height: 100,
      fillColor: '#E2E8F0',
      strokeColor: '#64748B',
      strokeWidth: 2,
      name: 'Rectangle 1'
    })

    const rect2 = new Rectangle({
      x: 300,
      y: 150,
      width: 120,
      height: 80,
      borderRadius: 10,
      fillColor: '#DBEAFE',
      strokeColor: '#3B82F6',
      strokeWidth: 2,
      name: 'Rounded Rect'
    })

    const ellipse1 = new Ellipse({
      x: 500,
      y: 120,
      width: 100,
      height: 80,
      fillColor: '#FEE2E2',
      strokeColor: '#EF4444',
      strokeWidth: 2,
      name: 'Ellipse 1'
    })

    const line1 = new Line({
      startPoint: { x: 100, y: 250 },
      endPoint: { x: 300, y: 250 },
      strokeColor: '#10B981',
      strokeWidth: 3,
      name: 'Line 1'
    })

    const text1 = new Text({
      x: 150,
      y: 300,
      width: 300,
      height: 50,
      content: 'Welcome to SketchFlow!',
      fontSize: 24,
      fontWeight: 'bold',
      strokeColor: '#1F2937',
      name: 'Title'
    })

    shapes.value = [rect1, rect2, ellipse1, line1, text1]
  }

  return {
    shapes,
    selectedIds,
    selectedShapes,
    currentTool,
    viewport,
    addShape,
    selectShape,
    selectShapes,
    clearSelection,
    setTool,
    setViewport,
    deleteSelected,
    updateShape,
    markAllDirty,
    initializeMockData
  }
})
