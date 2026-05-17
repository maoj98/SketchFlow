import { Shape } from './Shape'
import type { CanvasViewport } from '@/types'

export class Renderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private animationId: number | null = null
  private shapes: Shape[] = []
  private viewport: CanvasViewport = { zoom: 1, panX: 0, panY: 0 }
  private dirty: boolean = true

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Failed to get canvas context')
    this.ctx = ctx
    this.resize()
  }

  resize(): void {
    const dpr = window.devicePixelRatio || 1
    this.canvas.width = this.canvas.clientWidth * dpr
    this.canvas.height = this.canvas.clientHeight * dpr
    this.ctx.scale(dpr, dpr)
    this.dirty = true
  }

  setShapes(shapes: Shape[]): void {
    this.shapes = shapes
    this.dirty = true
  }

  setViewport(viewport: CanvasViewport): void {
    this.viewport = viewport
    this.dirty = true
  }

  markDirty(): void {
    this.dirty = true
  }

  start(): void {
    if (this.animationId) return
    this.renderLoop()
  }

  stop(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }

  private renderLoop(): void {
    if (this.dirty || this.shapes.some(s => s.dirty)) {
      this.render()
      this.dirty = false
      this.shapes.forEach(s => s.dirty = false)
    }
    this.animationId = requestAnimationFrame(() => this.renderLoop())
  }

  private render(): void {
    const ctx = this.ctx
    const width = this.canvas.clientWidth
    const height = this.canvas.clientHeight

    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#F8F9FA'
    ctx.fillRect(0, 0, width, height)
    ctx.restore()

    ctx.save()
    ctx.translate(this.viewport.panX, this.viewport.panY)
    ctx.scale(this.viewport.zoom, this.viewport.zoom)

    this.drawGrid(ctx)

    const sortedShapes = [...this.shapes].sort((a, b) => a.zIndex - b.zIndex)
    sortedShapes.forEach(shape => {
      if (shape.visible) {
        shape.draw(ctx)
      }
    })

    ctx.restore()
  }

  private drawGrid(ctx: CanvasRenderingContext2D): void {
    const gridSize = 50
    const startX = Math.floor(-this.viewport.panX / this.viewport.zoom / gridSize) * gridSize
    const startY = Math.floor(-this.viewport.panY / this.viewport.zoom / gridSize) * gridSize
    const endX = startX + (this.canvas.clientWidth / this.viewport.zoom) + gridSize * 2
    const endY = startY + (this.canvas.clientHeight / this.viewport.zoom) + gridSize * 2

    ctx.strokeStyle = '#E9ECEF'
    ctx.lineWidth = 1 / this.viewport.zoom

    ctx.beginPath()
    for (let x = startX; x <= endX; x += gridSize) {
      ctx.moveTo(x, startY)
      ctx.lineTo(x, endY)
    }
    for (let y = startY; y <= endY; y += gridSize) {
      ctx.moveTo(startX, y)
      ctx.lineTo(endX, y)
    }
    ctx.stroke()
  }

  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    return {
      x: (screenX - this.viewport.panX) / this.viewport.zoom,
      y: (screenY - this.viewport.panY) / this.viewport.zoom
    }
  }

  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    return {
      x: worldX * this.viewport.zoom + this.viewport.panX,
      y: worldY * this.viewport.zoom + this.viewport.panY
    }
  }
}
