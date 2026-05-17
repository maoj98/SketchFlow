import { Shape } from '../Shape'
import type { Point } from '@/types'

export class Connector extends Shape {
  type = 'connector' as const
  startShapeId: string | null = null
  endShapeId: string | null = null
  startAnchor: string = 'center'
  endAnchor: string = 'center'
  strokeWidth: number = 2
  private _startPoint: Point = { x: 0, y: 0 }
  private _endPoint: Point = { x: 0, y: 0 }

  constructor(props?: Partial<Connector>) {
    super(props)
    if (props?.startShapeId) this.startShapeId = props.startShapeId
    if (props?.endShapeId) this.endShapeId = props.endShapeId
    if (props?.startAnchor) this.startAnchor = props.startAnchor
    if (props?.endAnchor) this.endAnchor = props.endAnchor
    if (props?.strokeWidth !== undefined) this.strokeWidth = props.strokeWidth
    this.name = this.name || 'Connector'
  }

  private getAnchorPoint(shape: Shape, anchor: string): Point {
    const bounds = shape.getBoundingBox()
    const centerX = bounds.x + bounds.width / 2
    const centerY = bounds.y + bounds.height / 2

    switch (anchor) {
      case 'top':
        return { x: centerX, y: bounds.y }
      case 'bottom':
        return { x: centerX, y: bounds.y + bounds.height }
      case 'left':
        return { x: bounds.x, y: centerY }
      case 'right':
        return { x: bounds.x + bounds.width, y: centerY }
      default:
        return { x: centerX, y: centerY }
    }
  }

  updatePosition(shapes: Shape[]): void {
    const startShape = shapes.find(s => s.id === this.startShapeId)
    const endShape = shapes.find(s => s.id === this.endShapeId)

    if (startShape && endShape) {
      this._startPoint = this.getAnchorPoint(startShape, this.startAnchor)
      this._endPoint = this.getAnchorPoint(endShape, this.endAnchor)
    }
  }

  override getBoundingBox(): { x: number; y: number; width: number; height: number } {
    return {
      x: Math.min(this._startPoint.x, this._endPoint.x) - 10,
      y: Math.min(this._startPoint.y, this._endPoint.y) - 10,
      width: Math.abs(this._endPoint.x - this._startPoint.x) + 20,
      height: Math.abs(this._endPoint.y - this._startPoint.y) + 20
    }
  }

  override containsPoint(point: Point): boolean {
    if (!this.visible) return false
    return this.hitTest(point)
  }

  hitTest(point: Point): boolean {
    const threshold = 8
    const midX = (this._startPoint.x + this._endPoint.x) / 2
    const midY = (this._startPoint.y + this._endPoint.y) / 2

    const steps = 30
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const curveX = this._startPoint.x * Math.pow(1 - t, 3) +
                     3 * midX * Math.pow(1 - t, 2) * t +
                     3 * midX * (1 - t) * Math.pow(t, 2) +
                     this._endPoint.x * Math.pow(t, 3)
      const curveY = this._startPoint.y * Math.pow(1 - t, 3) +
                     3 * this._startPoint.y * Math.pow(1 - t, 2) * t +
                     3 * midY * (1 - t) * Math.pow(t, 2) +
                     this._endPoint.y * Math.pow(t, 3)

      const dist = Math.sqrt((point.x - curveX) ** 2 + (point.y - curveY) ** 2)
      if (dist < threshold) {
        return true
      }
    }
    return false
  }

  draw(ctx: CanvasRenderingContext2D): void {
    if (!this.startShapeId || !this.endShapeId) return

    const allShapes = (window as any)._sketchShapes || []
    this.updatePosition(allShapes)

    ctx.save()
    ctx.globalAlpha = this.opacity
    ctx.strokeStyle = this.strokeColor
    ctx.lineWidth = this.strokeWidth
    ctx.lineCap = 'round'

    const midX = (this._startPoint.x + this._endPoint.x) / 2
    const midY = (this._startPoint.y + this._endPoint.y) / 2

    ctx.beginPath()
    ctx.moveTo(this._startPoint.x, this._startPoint.y)
    ctx.bezierCurveTo(
      midX, this._startPoint.y,
      midX, this._endPoint.y,
      this._endPoint.x, this._endPoint.y
    )
    ctx.stroke()

    const arrowSize = 8
    const angle = Math.atan2(this._endPoint.y - midY, this._endPoint.x - midX)
    ctx.fillStyle = this.strokeColor
    ctx.beginPath()
    ctx.moveTo(this._endPoint.x, this._endPoint.y)
    ctx.lineTo(
      this._endPoint.x - arrowSize * Math.cos(angle - Math.PI / 6),
      this._endPoint.y - arrowSize * Math.sin(angle - Math.PI / 6)
    )
    ctx.lineTo(
      this._endPoint.x - arrowSize * Math.cos(angle + Math.PI / 6),
      this._endPoint.y - arrowSize * Math.sin(angle + Math.PI / 6)
    )
    ctx.closePath()
    ctx.fill()

    ctx.restore()
  }

  override serialize(): any {
    return {
      ...super.serialize(),
      startShapeId: this.startShapeId,
      endShapeId: this.endShapeId,
      startAnchor: this.startAnchor,
      endAnchor: this.endAnchor,
      strokeWidth: this.strokeWidth
    }
  }
}
