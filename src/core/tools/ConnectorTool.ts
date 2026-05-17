import { BaseTool } from './BaseTool'
import { Shape } from '../Shape'
import { Connector } from '../shapes/Connector'
import type { Point } from '@/types'

export class ConnectorTool extends BaseTool {
  type = 'connector'
  private shapes: Shape[]
  private startShape: Shape | null = null
  private startPoint: Point | null = null
  private tempEndPoint: Point | null = null
  private onShapeCreated: (shape: Shape) => void

  constructor(shapes: Shape[], onShapeCreated: (shape: Shape) => void) {
    super()
    this.shapes = shapes
    this.onShapeCreated = onShapeCreated
  }

  private findShapeAtPoint(point: Point): Shape | null {
    for (let i = this.shapes.length - 1; i >= 0; i--) {
      const shape = this.shapes[i]
      if (shape.type !== 'connector' && shape.containsPoint(point)) {
        return shape
      }
    }
    return null
  }

  private getNearestAnchor(shape: Shape, point: Point): string {
    const bounds = shape.getBoundingBox()
    const centerX = bounds.x + bounds.width / 2
    const centerY = bounds.y + bounds.height / 2

    const anchors = [
      { name: 'center', x: centerX, y: centerY },
      { name: 'top', x: centerX, y: bounds.y },
      { name: 'bottom', x: centerX, y: bounds.y + bounds.height },
      { name: 'left', x: bounds.x, y: centerY },
      { name: 'right', x: bounds.x + bounds.width, y: centerY }
    ]

    let nearest = anchors[0]
    let minDist = Infinity

    for (const anchor of anchors) {
      const dist = Math.sqrt((anchor.x - point.x) ** 2 + (anchor.y - point.y) ** 2)
      if (dist < minDist) {
        minDist = dist
        nearest = anchor
      }
    }

    return nearest.name
  }

  override onMouseDown(point: Point, event: MouseEvent): void {
    super.onMouseDown(point, event)

    if (!this.startShape) {
      this.startShape = this.findShapeAtPoint(point)
      if (this.startShape) {
        this.startPoint = point
      }
    }
  }

  override onMouseMove(point: Point, event: MouseEvent): void {
    super.onMouseMove(point, event)

    if (this.startShape) {
      this.tempEndPoint = point
    }
  }

  override onMouseUp(point: Point, event: MouseEvent): void {
    super.onMouseUp(point, event)

    if (this.startShape) {
      const endShape = this.findShapeAtPoint(point)

      if (endShape && endShape.id !== this.startShape.id) {
        const startAnchor = this.getNearestAnchor(this.startShape, this.startPoint!)
        const endAnchor = this.getNearestAnchor(endShape, point)

        const connector = new Connector({
          startShapeId: this.startShape.id,
          endShapeId: endShape.id,
          startAnchor,
          endAnchor,
          strokeColor: '#6366F1',
          strokeWidth: 2
        })

        this.onShapeCreated(connector)
      }

      this.startShape = null
      this.startPoint = null
      this.tempEndPoint = null
    }
  }

  drawPreview(ctx: CanvasRenderingContext2D): void {
    if (!this.startShape || !this.startPoint || !this.tempEndPoint) return

    ctx.save()
    ctx.strokeStyle = '#6366F1'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    ctx.lineCap = 'round'

    const midX = (this.startPoint.x + this.tempEndPoint.x) / 2
    const midY = (this.startPoint.y + this.tempEndPoint.y) / 2

    ctx.beginPath()
    ctx.moveTo(this.startPoint.x, this.startPoint.y)
    ctx.bezierCurveTo(
      midX, this.startPoint.y,
      midX, this.tempEndPoint.y,
      this.tempEndPoint.x, this.tempEndPoint.y
    )
    ctx.stroke()

    ctx.restore()
  }

  getCursor(): string {
    return 'crosshair'
  }
}
