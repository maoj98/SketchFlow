import { BaseTool } from './BaseTool'
import { Shape } from '../Shape'
import { Selection } from '../Selection'
import type { Point } from '@/types'

export class SelectTool extends BaseTool {
  type = 'select'
  private shapes: Shape[]
  private selection: Selection
  private isSelecting: boolean = false
  private selectionStart: Point = { x: 0, y: 0 }
  private selectionEnd: Point = { x: 0, y: 0 }
  private onSelectionChange: (shapes: Shape[]) => void
  private dragStartPositions: Map<string, { x: number; y: number }> = new Map()

  constructor(shapes: Shape[], selection: Selection, onSelectionChange: (shapes: Shape[]) => void) {
    super()
    this.shapes = shapes
    this.selection = selection
    this.onSelectionChange = onSelectionChange
  }

  private syncToStore(): void {
    this.onSelectionChange(this.selection.shapes)
  }

  override onMouseDown(point: Point, event: MouseEvent): void {
    super.onMouseDown(point, event)

    const handle = this.selection.hitHandle(point)
    if (handle) {
      this.selection.startDrag(point, handle.name)
      return
    }

    const clickedShape = this.hitShape(point)
    if (clickedShape) {
      if (event.shiftKey) {
        if (this.selection.shapes.includes(clickedShape)) {
          this.selection.removeShape(clickedShape)
        } else {
          this.selection.addShape(clickedShape)
        }
      } else if (!this.selection.shapes.includes(clickedShape)) {
        this.selection.setShapes([clickedShape])
      }
      this.syncToStore()
      
      this.dragStartPositions.clear()
      this.selection.shapes.forEach(s => {
        this.dragStartPositions.set(s.id, { x: s.x, y: s.y })
      })
      
      this.selection.startDrag(point)
    } else if (!event.shiftKey) {
      this.isSelecting = true
      this.selectionStart = point
      this.selectionEnd = point
      this.selection.clear()
      this.syncToStore()
    }
  }

  override onMouseMove(point: Point, event: MouseEvent): void {
    super.onMouseMove(point, event)

    if (this.selection.shapes.length > 0 && !this.isSelecting) {
      this.selection.drag(point)
      this.selection.shapes.forEach(s => s.markDirty?.())
    } else if (this.isSelecting) {
      this.selectionEnd = point
    }
  }

  override onMouseUp(point: Point, event: MouseEvent): void {
    super.onMouseUp(point, event)

    if (this.isSelecting) {
      const rect = this.getSelectionRect()
      const selected = this.shapes.filter(shape => {
        const bounds = shape.getBoundingBox()
        return this.rectsIntersect(rect, bounds)
      })
      this.selection.setShapes(selected)
      this.syncToStore()
      this.isSelecting = false
    }

    this.selection.endDrag()
  }

  private hitShape(point: Point): Shape | null {
    for (let i = this.shapes.length - 1; i >= 0; i--) {
      if (this.shapes[i].containsPoint(point)) {
        return this.shapes[i]
      }
    }
    return null
  }

  private getSelectionRect(): { x: number; y: number; width: number; height: number } {
    return {
      x: Math.min(this.selectionStart.x, this.selectionEnd.x),
      y: Math.min(this.selectionStart.y, this.selectionEnd.y),
      width: Math.abs(this.selectionEnd.x - this.selectionStart.x),
      height: Math.abs(this.selectionEnd.y - this.selectionStart.y)
    }
  }

  private rectsIntersect(
    r1: { x: number; y: number; width: number; height: number },
    r2: { x: number; y: number; width: number; height: number }
  ): boolean {
    return r1.x < r2.x + r2.width &&
           r1.x + r1.width > r2.x &&
           r1.y < r2.y + r2.height &&
           r1.y + r1.height > r2.y
  }

  override getCursor(): string {
    if (this.selection.shapes.length > 0) {
      const handle = this.selection.hitHandle(this.currentPoint || this.startPoint)
      if (handle) return handle.cursor
      return 'move'
    }
    return 'default'
  }

  drawSelectionRect(ctx: CanvasRenderingContext2D): void {
    if (!this.isSelecting) return

    const rect = this.getSelectionRect()
    ctx.save()
    ctx.strokeStyle = '#6366F1'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.strokeRect(rect.x, rect.y, rect.width, rect.height)
    ctx.fillStyle = 'rgba(99, 102, 241, 0.1)'
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height)
    ctx.restore()
  }
}
