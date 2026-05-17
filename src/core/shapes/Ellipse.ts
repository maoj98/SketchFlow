import { Shape } from '../Shape'
import type { Point } from '@/types'

export class Ellipse extends Shape {
  type = 'ellipse' as const

  constructor(props?: Partial<Ellipse>) {
    super(props)
    this.name = this.name || 'Ellipse'
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    this.applyTransform(ctx)
    
    const rx = this.width / 2
    const ry = this.height / 2
    
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.closePath()
    
    if (this.fillColor) {
      ctx.fillStyle = this.fillColor
      ctx.fill()
    }
    
    if (this.strokeWidth > 0) {
      ctx.strokeStyle = this.strokeColor
      ctx.lineWidth = this.strokeWidth
      ctx.stroke()
    }
    
    ctx.restore()
  }

  hitTest(point: Point): boolean {
    const rx = this.width / 2
    const ry = this.height / 2
    const cx = this.width / 2
    const cy = this.height / 2
    
    const normalizedX = (point.x - cx) / rx
    const normalizedY = (point.y - cy) / ry
    
    return normalizedX * normalizedX + normalizedY * normalizedY <= 1
  }
}
