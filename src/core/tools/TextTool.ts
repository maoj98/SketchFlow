import { BaseTool } from './BaseTool'
import { Text } from '../shapes/Text'
import type { Point } from '@/types'

export class TextTool extends BaseTool {
  type = 'text'
  private onShapeCreated: (shape: Text) => void

  constructor(onShapeCreated: (shape: Text) => void) {
    super()
    this.onShapeCreated = onShapeCreated
  }

  override onMouseDown(point: Point, event: MouseEvent): void {
    super.onMouseDown(point, event)
  }

  override onMouseUp(point: Point, event: MouseEvent): void {
    super.onMouseUp(point, event)

    const shape = new Text({
      x: point.x,
      y: point.y,
      width: 200,
      height: 50,
      content: 'Double click to edit',
      fillColor: 'transparent',
      strokeColor: '#000000',
      strokeWidth: 0
    })

    this.onShapeCreated(shape)
  }

  override getCursor(): string {
    return 'text'
  }
}
