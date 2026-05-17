import { Shape } from '../Shape'
import type { Point } from '@/types'

export class Rectangle extends Shape {
  type = 'rectangle' as const
  borderRadius: number = 0

  constructor(props?: Partial<Rectangle>) {
    super(props)
    if (props?.borderRadius !== undefined) {
      this.borderRadius = props.borderRadius
    }
    this.name = this.name || 'Rectangle'
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    this.applyTransform(ctx)
    
    const centerX = -this.width / 2
    const centerY = -this.height / 2
    
    if (this.borderRadius > 0) {
      const r = Math.min(this.borderRadius, this.width / 2, this.height / 2)
      ctx.beginPath()
      ctx.moveTo(centerX + r, centerY)
      ctx.arcTo(centerX + this.width, centerY, centerX + this.width, centerY + this.height, r)
      ctx.arcTo(centerX + this.width, centerY + this.height, centerX, centerY + this.height, r)
      ctx.arcTo(centerX, centerY + this.height, centerX, centerY, r)
      ctx.arcTo(centerX, centerY, centerX + this.width, centerY, r)
      ctx.closePath()
    } else {
      ctx.beginPath()
      ctx.rect(centerX, centerY, this.width, this.height)
    }
    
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
    return point.x >= 0 && point.x <= this.width && 
           point.y >= 0 && point.y <= this.height
  }

  override serialize(): any {
    return {
      ...super.serialize(),
      borderRadius: this.borderRadius
    }
  }
}
