import { v4 as uuidv4 } from 'uuid'
import { Transform } from './Transform'
import type { ShapeType, Point, BoundingBox } from '@/types'

export abstract class Shape {
  id: string
  abstract type: ShapeType
  name: string = ''
  
  x: number = 0
  y: number = 0
  width: number = 100
  height: number = 100
  rotation: number = 0
  
  fillColor: string = '#FFFFFF'
  strokeColor: string = '#000000'
  strokeWidth: number = 2
  opacity: number = 1
  
  locked: boolean = false
  visible: boolean = true
  zIndex: number = 0
  
  transform: Transform = new Transform()
  dirty: boolean = true
  
  constructor(props?: Partial<Shape>) {
    this.id = uuidv4()
    if (props) {
      Object.assign(this, props)
    }
    this.updateTransform()
  }
  
  updateTransform(): void {
    const centerX = this.width / 2
    const centerY = this.height / 2
    this.transform = Transform.fromTRS(
      this.x + centerX,
      this.y + centerY,
      this.rotation,
      1,
      1
    )
    this.dirty = true
  }
  
  getBoundingBox(): BoundingBox {
    const corners = [
      { x: 0, y: 0 },
      { x: this.width, y: 0 },
      { x: this.width, y: this.height },
      { x: 0, y: this.height }
    ]
    
    const transformedCorners = corners.map(c => this.transform.applyToPoint({
      x: c.x - this.width / 2,
      y: c.y - this.height / 2
    }))
    
    const xs = transformedCorners.map(c => c.x)
    const ys = transformedCorners.map(c => c.y)
    
    return {
      x: Math.min(...xs),
      y: Math.min(...ys),
      width: Math.max(...xs) - Math.min(...xs),
      height: Math.max(...ys) - Math.min(...ys)
    }
  }
  
  abstract draw(ctx: CanvasRenderingContext2D): void
  
  abstract hitTest(point: Point): boolean
  
  containsPoint(point: Point): boolean {
    if (!this.visible) return false
    const localPoint = this.transform.applyToPointInverse(point)
    const centerX = this.width / 2
    const centerY = this.height / 2
    return this.hitTest({
      x: localPoint.x + centerX,
      y: localPoint.y + centerY
    })
  }
  
  applyTransform(ctx: CanvasRenderingContext2D): void {
    const m = this.transform.matrix
    ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5])
    ctx.globalAlpha = this.opacity
  }
  
  markDirty(): void {
    this.dirty = true
  }
  
  serialize(): any {
    return {
      id: this.id,
      type: this.type,
      name: this.name,
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      rotation: this.rotation,
      fillColor: this.fillColor,
      strokeColor: this.strokeColor,
      strokeWidth: this.strokeWidth,
      opacity: this.opacity,
      locked: this.locked,
      visible: this.visible,
      zIndex: this.zIndex
    }
  }
  
  clone(): Shape {
    const Constructor = this.constructor as any
    return new Constructor(this.serialize())
  }
}
