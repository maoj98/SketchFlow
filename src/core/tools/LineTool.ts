import { BaseTool } from './BaseTool'
import { Line } from '../shapes/Line'
import type { Point } from '@/types'

export class LineTool extends BaseTool {
  type = 'line'
  private onShapeCreated: (shape: Line) => void

  constructor(onShapeCreated: (shape: Line) => void) {
    super()
    this.onShapeCreated = onShapeCreated
  }

  override onMouseDown(point: Point, event: MouseEvent): void {
    super.onMouseDown(point, event)
  }

  override onMouseMove(point: Point, event: MouseEvent): void {
    super.onMouseMove(point, event)
  }

  override onMouseUp(point: Point, event: MouseEvent): void {
    super.onMouseUp(point, event)

    const dx = Math.abs(point.x - this.startPoint.x)
    const dy = Math.abs(point.y - this.startPoint.y)

    if (dx < 5 && dy < 5) return

    const shape = new Line({
      startPoint: this.startPoint,
      endPoint: point,
      strokeColor: '#000000',
      strokeWidth: 2
    })

    this.onShapeCreated(shape)
  }

  override getCursor(): string {
    return 'crosshair'
  }
}
