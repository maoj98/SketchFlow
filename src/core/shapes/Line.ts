import { Shape } from '../Shape'
import type { Point } from '@/types'

export class Line extends Shape {
  type = 'line' as const
  startPoint: Point = { x: 0, y: 0 }
  endPoint: Point = { x: 100, y: 0 }
  hasArrow: boolean = false

  constructor(props?: Partial<Line>) {
    super(props)
    if (props?.startPoint) this.startPoint = props.startPoint
    if (props?.endPoint) this.endPoint = props.endPoint
    if (props?.hasArrow !== undefined) this.hasArrow = props.hasArrow
    this.updateBounds()
    this.name = this.name || 'Line'
  }

  updateBounds(): void {
    this.x = Math.min(this.startPoint.x, this.endPoint.x)
    this.y = Math.min(this.startPoint.y, this.endPoint.y)
    this.width = Math.abs(this.endPoint.x - this.startPoint.x) || 1
    this.height = Math.abs(this.endPoint.y - this.startPoint.y) || 1
    this.updateTransform()
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    this.applyTransform(ctx)
    
    const centerX = this.width / 2
    const centerY = this.height / 2
    const startX = this.startPoint.x - this.x - centerX
    const startY = this.startPoint.y - this.y - centerY
    const endX = this.endPoint.x - this.x - centerX
    const endY = this.endPoint.y - this.y - centerY
    
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.lineTo(endX, endY)
    
    ctx.strokeStyle = this.strokeColor
    ctx.lineWidth = this.strokeWidth
    ctx.lineCap = 'round'
    ctx.stroke()
    
    if (this.hasArrow) {
      const angle = Math.atan2(endY - startY, endX - startX)
      this.drawArrow(ctx, endX, endY, angle)
    }
    
    ctx.restore()
  }

  private drawArrow(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number): void {
    const arrowSize = 10
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-arrowSize, arrowSize / 2)
    ctx.lineTo(-arrowSize, -arrowSize / 2)
    ctx.closePath()
    ctx.fillStyle = this.strokeColor
    ctx.fill()
    ctx.restore()
  }

  override getBoundingBox(): { x: number; y: number; width: number; height: number } {
    return {
      x: Math.min(this.startPoint.x, this.endPoint.x) - 5,
      y: Math.min(this.startPoint.y, this.endPoint.y) - 5,
      width: Math.abs(this.endPoint.x - this.startPoint.x) + 10,
      height: Math.abs(this.endPoint.y - this.startPoint.y) + 10
    }
  }

  override containsPoint(point: Point): boolean {
    if (!this.visible) return false
    return this.hitTest(point)
  }

  hitTest(point: Point): boolean {
    const threshold = 5
    const dist = this.pointToLineDistance(
      point,
      this.startPoint,
      this.endPoint
    )
    return dist <= threshold
  }

  private pointToLineDistance(point: Point, lineStart: Point, lineEnd: Point): number {
    const A = point.x - lineStart.x
    const B = point.y - lineStart.y
    const C = lineEnd.x - lineStart.x
    const D = lineEnd.y - lineStart.y
    
    const dot = A * C + B * D
    const lenSq = C * C + D * D
    let param = -1
    
    if (lenSq !== 0) param = dot / lenSq
    
    let xx, yy
    
    if (param < 0) {
      xx = lineStart.x
      yy = lineStart.y
    } else if (param > 1) {
      xx = lineEnd.x
      yy = lineEnd.y
    } else {
      xx = lineStart.x + param * C
      yy = lineStart.y + param * D
    }
    
    const dx = point.x - xx
    const dy = point.y - yy
    return Math.sqrt(dx * dx + dy * dy)
  }

  override serialize(): any {
    return {
      ...super.serialize(),
      startPoint: this.startPoint,
      endPoint: this.endPoint,
      hasArrow: this.hasArrow
    }
  }
}
