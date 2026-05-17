import { Shape } from './Shape'
import type { Point, HandlePosition } from '@/types'

export class Selection {
  shapes: Shape[] = []
  private activeHandle: string | null = null
  private startPoint: Point = { x: 0, y: 0 }
  private startBounds: { x: number; y: number; width: number; height: number } | null = null
  private startAngles: Map<string, number> = new Map()
  private startDragAngle: number = 0

  get handles(): HandlePosition[] {
    if (this.shapes.length === 0) return []
    
    const bounds = this.getBoundingBox()
    const centerX = bounds.x + bounds.width / 2
    const centerY = bounds.y + bounds.height / 2
    
    return [
      { type: 'corner', position: { x: bounds.x, y: bounds.y }, cursor: 'nw-resize', name: 'top-left' },
      { type: 'corner', position: { x: bounds.x + bounds.width, y: bounds.y }, cursor: 'ne-resize', name: 'top-right' },
      { type: 'corner', position: { x: bounds.x, y: bounds.y + bounds.height }, cursor: 'sw-resize', name: 'bottom-left' },
      { type: 'corner', position: { x: bounds.x + bounds.width, y: bounds.y + bounds.height }, cursor: 'se-resize', name: 'bottom-right' },
      { type: 'edge', position: { x: centerX, y: bounds.y }, cursor: 'n-resize', name: 'top' },
      { type: 'edge', position: { x: centerX, y: bounds.y + bounds.height }, cursor: 's-resize', name: 'bottom' },
      { type: 'edge', position: { x: bounds.x, y: centerY }, cursor: 'w-resize', name: 'left' },
      { type: 'edge', position: { x: bounds.x + bounds.width, y: centerY }, cursor: 'e-resize', name: 'right' },
      { type: 'rotate', position: { x: centerX, y: bounds.y - 30 }, cursor: 'grab', name: 'rotate' }
    ]
  }

  getBoundingBox(): { x: number; y: number; width: number; height: number } {
    if (this.shapes.length === 0) return { x: 0, y: 0, width: 0, height: 0 }
    
    const bounds = this.shapes.map(s => s.getBoundingBox())
    const xs = bounds.map(b => [b.x, b.x + b.width]).flat()
    const ys = bounds.map(b => [b.y, b.y + b.height]).flat()
    
    return {
      x: Math.min(...xs),
      y: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys)
    }
  }

  setShapes(shapes: Shape[]): void {
    this.shapes = shapes
  }

  addShape(shape: Shape): void {
    if (!this.shapes.includes(shape)) {
      this.shapes.push(shape)
    }
  }

  removeShape(shape: Shape): void {
    const index = this.shapes.indexOf(shape)
    if (index > -1) {
      this.shapes.splice(index, 1)
    }
  }

  clear(): void {
    this.shapes = []
  }

  hitHandle(point: Point): HandlePosition | null {
    const handleSize = 10
    for (const handle of this.handles) {
      const dx = Math.abs(point.x - handle.position.x)
      const dy = Math.abs(point.y - handle.position.y)
      if (dx <= handleSize && dy <= handleSize) {
        return handle
      }
    }
    return null
  }

  startDrag(point: Point, handleName: string | null = null): void {
    this.activeHandle = handleName
    this.startPoint = point
    this.startBounds = this.getBoundingBox()
    
    if (handleName === 'rotate') {
      const centerX = this.startBounds.x + this.startBounds.width / 2
      const centerY = this.startBounds.y + this.startBounds.height / 2
      this.startDragAngle = Math.atan2(point.y - centerY, point.x - centerX)
      this.startAngles.clear()
      this.shapes.forEach(shape => {
        this.startAngles.set(shape.id, shape.rotation)
      })
    }
  }

  drag(point: Point): void {
    if (!this.startBounds) return
    
    const deltaX = point.x - this.startPoint.x
    const deltaY = point.y - this.startPoint.y
    
    if (!this.activeHandle) {
      this.shapes.forEach(shape => {
        shape.x += deltaX
        shape.y += deltaY
        
        if (shape.type === 'line') {
          const line = shape as any
          if (line.startPoint && line.endPoint) {
            line.startPoint.x += deltaX
            line.startPoint.y += deltaY
            line.endPoint.x += deltaX
            line.endPoint.y += deltaY
          }
        }
        
        shape.updateTransform()
        shape.markDirty?.()
      })
    } else if (this.activeHandle === 'rotate') {
      const centerX = this.startBounds.x + this.startBounds.width / 2
      const centerY = this.startBounds.y + this.startBounds.height / 2
      const currentAngle = Math.atan2(point.y - centerY, point.x - centerX)
      const deltaAngle = currentAngle - this.startDragAngle
      this.shapes.forEach(shape => {
        const startAngle = this.startAngles.get(shape.id) || 0
        shape.rotation = startAngle + deltaAngle
        shape.updateTransform()
        shape.markDirty?.()
      })
    } else {
      this.resize(deltaX, deltaY)
    }
    
    this.startPoint = point
  }

  private resize(deltaX: number, deltaY: number): void {
    const bounds = this.startBounds!
    let newX = bounds.x
    let newY = bounds.y
    let newWidth = bounds.width
    let newHeight = bounds.height

    switch (this.activeHandle) {
      case 'top-left':
        newX += deltaX
        newY += deltaY
        newWidth -= deltaX
        newHeight -= deltaY
        break
      case 'top-right':
        newY += deltaY
        newWidth += deltaX
        newHeight -= deltaY
        break
      case 'bottom-left':
        newX += deltaX
        newWidth -= deltaX
        newHeight += deltaY
        break
      case 'bottom-right':
        newWidth += deltaX
        newHeight += deltaY
        break
      case 'top':
        newY += deltaY
        newHeight -= deltaY
        break
      case 'bottom':
        newHeight += deltaY
        break
      case 'left':
        newX += deltaX
        newWidth -= deltaX
        break
      case 'right':
        newWidth += deltaX
        break
    }

    if (newWidth < 10) {
      newX = bounds.x + bounds.width - 10
      newWidth = 10
    }
    if (newHeight < 10) {
      newY = bounds.y + bounds.height - 10
      newHeight = 10
    }

    const scaleX = newWidth / bounds.width
    const scaleY = newHeight / bounds.height

    this.shapes.forEach(shape => {
      const relX = (shape.x - bounds.x) / bounds.width
      const relY = (shape.y - bounds.y) / bounds.height
      const relWidth = shape.width / bounds.width
      const relHeight = shape.height / bounds.height

      shape.x = newX + relX * newWidth
      shape.y = newY + relY * newHeight
      shape.width = relWidth * newWidth
      shape.height = relHeight * newHeight

      if (shape.type === 'line') {
        const line = shape as any
        if (line.startPoint && line.endPoint) {
          const oldStartX = line.startPoint.x - bounds.x
          const oldStartY = line.startPoint.y - bounds.y
          const oldEndX = line.endPoint.x - bounds.x
          const oldEndY = line.endPoint.y - bounds.y
          line.startPoint.x = newX + oldStartX * scaleX
          line.startPoint.y = newY + oldStartY * scaleY
          line.endPoint.x = newX + oldEndX * scaleX
          line.endPoint.y = newY + oldEndY * scaleY
        }
      }

      shape.updateTransform()
      shape.markDirty?.()
    })
  }

  endDrag(): void {
    this.activeHandle = null
    this.startBounds = null
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (this.shapes.length === 0) return

    const bounds = this.getBoundingBox()
    
    ctx.save()
    ctx.strokeStyle = '#6366F1'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.strokeRect(bounds.x, bounds.y, bounds.width, bounds.height)
    ctx.restore()

    this.handles.forEach(handle => {
      ctx.save()
      ctx.fillStyle = '#FFFFFF'
      ctx.strokeStyle = '#6366F1'
      ctx.lineWidth = 2
      ctx.setLineDash([])
      
      if (handle.type === 'rotate') {
        ctx.beginPath()
        ctx.arc(handle.position.x, handle.position.y, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        
        const bounds = this.getBoundingBox()
        const centerX = bounds.x + bounds.width / 2
        const centerY = bounds.y
        
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(handle.position.x, handle.position.y)
        ctx.stroke()
      } else {
        ctx.fillRect(handle.position.x - 5, handle.position.y - 5, 10, 10)
        ctx.strokeRect(handle.position.x - 5, handle.position.y - 5, 10, 10)
      }
      
      ctx.restore()
    })
  }
}
