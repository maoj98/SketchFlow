import type { Point } from '@/types'

export abstract class BaseTool {
  abstract type: string
  protected isDragging: boolean = false
  protected startPoint: Point = { x: 0, y: 0 }
  protected currentPoint: Point = { x: 0, y: 0 }

  onMouseDown(point: Point, event: MouseEvent): void {
    this.isDragging = true
    this.startPoint = point
    this.currentPoint = point
  }

  onMouseMove(point: Point, event: MouseEvent): void {
    this.currentPoint = point
  }

  onMouseUp(point: Point, event: MouseEvent): void {
    this.isDragging = false
  }

  onKeyDown(event: KeyboardEvent): void {
    // 子类实现
  }

  getCursor(): string {
    return 'default'
  }
}
