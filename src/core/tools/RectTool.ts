import { BaseTool } from './BaseTool'
import { Rectangle } from '../shapes/Rectangle'
import type { Point } from '@/types'

export class RectTool extends BaseTool {
  type = 'rect'
  private shapes: Rectangle[] = []
  private onShapeCreated: (shape: Rectangle) => void

  constructor(onShapeCreated: (shape: Rectangle) => void) {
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

    const width = Math.abs(point.x - this.startPoint.x)
    const height = Math.abs(point.y - this.startPoint.y)

    if (width < 5 && height < 5) return

    const shape = new Rectangle({
      x: Math.min(this.startPoint.x, point.x),
      y: Math.min(this.startPoint.y, point.y),
      width,
      height,
      fillColor: '#FFFFFF',
      strokeColor: '#000000',
      strokeWidth: 2
    })

    this.onShapeCreated(shape)
  }

  override getCursor(): string {
    return 'crosshair'
  }
}
