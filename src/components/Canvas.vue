<template>
  <div class="canvas-container" ref="containerRef">
    <canvas ref="canvasRef" class="canvas" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { Renderer, Selection, SelectTool, RectTool, EllipseTool, LineTool, TextTool, ConnectorTool } from '@/core'
import { useCanvasStore } from '@/stores/canvas'

const canvasStore = useCanvasStore()

const containerRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let renderer: Renderer | null = null
let selection: Selection | null = null
let currentToolInstance: any = null

function createTools() {
  if (!selection) return

  const selectTool = new SelectTool(
    canvasStore.shapes,
    selection,
    (shapes) => {
      canvasStore.selectShapes(shapes)
    }
  )

  const onShapeCreated = (shape: any) => {
    canvasStore.addShape(shape)
    canvasStore.selectShape(shape.id)
    canvasStore.setTool('select')
  }

  const rectTool = new RectTool(onShapeCreated)
  const ellipseTool = new EllipseTool(onShapeCreated)
  const lineTool = new LineTool(onShapeCreated)
  const textTool = new TextTool(onShapeCreated)
  const connectorTool = new ConnectorTool(canvasStore.shapes, onShapeCreated)

  return { selectTool, rectTool, ellipseTool, lineTool, textTool, connectorTool }
}

function getCurrentTool() {
  const tools = createTools()
  if (!tools) return null

  switch (canvasStore.currentTool) {
    case 'rect':
      return tools.rectTool
    case 'ellipse':
      return tools.ellipseTool
    case 'line':
      return tools.lineTool
    case 'text':
      return tools.textTool
    case 'connector':
      return tools.connectorTool
    default:
      return tools.selectTool
  }
}

function handleMouseDown(event: MouseEvent) {
  if (!canvasRef.value || !renderer) return

  const rect = canvasRef.value.getBoundingClientRect()
  const screenX = event.clientX - rect.left
  const screenY = event.clientY - rect.top
  const worldPos = renderer.screenToWorld(screenX, screenY)

  currentToolInstance = getCurrentTool()
  if (currentToolInstance) {
    currentToolInstance.onMouseDown(worldPos, event)
  }
}

function handleMouseMove(event: MouseEvent) {
  if (!canvasRef.value || !renderer) return

  const rect = canvasRef.value.getBoundingClientRect()
  const screenX = event.clientX - rect.left
  const screenY = event.clientY - rect.top
  const worldPos = renderer.screenToWorld(screenX, screenY)

  if (currentToolInstance) {
    currentToolInstance.onMouseMove(worldPos, event)
    renderer.markDirty()
  }
}

function handleMouseUp(event: MouseEvent) {
  if (!canvasRef.value || !renderer) return

  const rect = canvasRef.value.getBoundingClientRect()
  const screenX = event.clientX - rect.left
  const screenY = event.clientY - rect.top
  const worldPos = renderer.screenToWorld(screenX, screenY)

  if (currentToolInstance) {
    currentToolInstance.onMouseUp(worldPos, event)
  }
  renderer.markDirty()
}

function handleWheel(event: WheelEvent) {
  event.preventDefault()
  if (!renderer) return

  const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1
  const newZoom = Math.max(0.1, Math.min(5, canvasStore.viewport.zoom * zoomFactor))

  const rect = canvasRef.value!.getBoundingClientRect()
  const mouseX = event.clientX - rect.left
  const mouseY = event.clientY - rect.top

  const worldX = (mouseX - canvasStore.viewport.panX) / canvasStore.viewport.zoom
  const worldY = (mouseY - canvasStore.viewport.panY) / canvasStore.viewport.zoom

  const newPanX = mouseX - worldX * newZoom
  const newPanY = mouseY - worldY * newZoom

  canvasStore.setViewport({ zoom: newZoom, panX: newPanX, panY: newPanY })
}

function handleKeyDown(event: KeyboardEvent) {
  switch (event.key.toLowerCase()) {
    case 'v':
      canvasStore.setTool('select')
      break
    case 'r':
      canvasStore.setTool('rect')
      break
    case 'o':
      canvasStore.setTool('ellipse')
      break
    case 'l':
      canvasStore.setTool('line')
      break
    case 't':
      canvasStore.setTool('text')
      break
    case 'c':
      canvasStore.setTool('connector')
      break
    case 'delete':
    case 'backspace':
      canvasStore.deleteSelected()
      break
  }
}

function renderSelection() {
  if (!selection || !renderer) return

  selection.setShapes(canvasStore.selectedShapes)

  const ctx = canvasRef.value!.getContext('2d')
  if (!ctx) return

  ctx.save()
  ctx.translate(canvasStore.viewport.panX, canvasStore.viewport.panY)
  ctx.scale(canvasStore.viewport.zoom, canvasStore.viewport.zoom)

  selection.draw(ctx)

  if (canvasStore.currentTool === 'select' && currentToolInstance?.drawSelectionRect) {
    currentToolInstance.drawSelectionRect(ctx)
  }

  if (canvasStore.currentTool === 'connector' && currentToolInstance?.drawPreview) {
    currentToolInstance.drawPreview(ctx)
  }

  ctx.restore()
}

function init() {
  if (!canvasRef.value || !containerRef.value) return

  selection = new Selection()
  renderer = new Renderer(canvasRef.value)

  canvasRef.value.width = containerRef.value.clientWidth
  canvasRef.value.height = containerRef.value.clientHeight

  renderer.setShapes(canvasStore.shapes)
  renderer.setViewport(canvasStore.viewport)
  renderer.start()

  const originalRender = (renderer as any).render.bind(renderer)
  ;(renderer as any).render = function() {
    ;(window as any)._sketchShapes = canvasStore.shapes
    originalRender()
    renderSelection()
  }

  canvasRef.value.addEventListener('mousedown', handleMouseDown)
  canvasRef.value.addEventListener('mousemove', handleMouseMove)
  canvasRef.value.addEventListener('mouseup', handleMouseUp)
  canvasRef.value.addEventListener('mouseleave', handleMouseUp)
  canvasRef.value.addEventListener('wheel', handleWheel, { passive: false })
  window.addEventListener('keydown', handleKeyDown)
}

function cleanup() {
  if (renderer) {
    renderer.stop()
  }

  if (canvasRef.value) {
    canvasRef.value.removeEventListener('mousedown', handleMouseDown)
    canvasRef.value.removeEventListener('mousemove', handleMouseMove)
    canvasRef.value.removeEventListener('mouseup', handleMouseUp)
    canvasRef.value.removeEventListener('mouseleave', handleMouseUp)
    canvasRef.value.removeEventListener('wheel', handleWheel)
  }
  window.removeEventListener('keydown', handleKeyDown)
}

watch(() => canvasStore.viewport, () => {
  if (renderer) {
    renderer.setViewport(canvasStore.viewport)
    renderer.markDirty()
  }
}, { deep: true })

watch(() => canvasStore.shapes, () => {
  if (renderer) {
    renderer.setShapes(canvasStore.shapes)
    renderer.markDirty()
  }
}, { deep: true })

watch(() => canvasStore.selectedIds, () => {
  if (renderer) {
    renderer.markDirty()
  }
}, { deep: true })

watch(() => canvasStore.currentTool, () => {
  currentToolInstance = null
  if (renderer) {
    renderer.markDirty()
  }
})

onMounted(() => {
  init()
  canvasStore.initializeMockData()
})

onUnmounted(() => {
  cleanup()
})
</script>

<style lang="scss" scoped>
.canvas-container {
  flex: 1;
  position: relative;
  overflow: hidden;
}

.canvas {
  display: block;
  cursor: default;
}
</style>
