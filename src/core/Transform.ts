import type { Point } from '@/types'

export class Transform {
  private _matrix: Float32Array

  constructor() {
    this._matrix = new Float32Array([1, 0, 0, 1, 0, 0])
  }

  get matrix(): Float32Array {
    return this._matrix.slice()
  }

  set matrix(m: Float32Array) {
    this._matrix = m.slice()
  }

  identity(): this {
    this._matrix = new Float32Array([1, 0, 0, 1, 0, 0])
    return this
  }

  translate(x: number, y: number): this {
    this._matrix[4] += this._matrix[0] * x + this._matrix[2] * y
    this._matrix[5] += this._matrix[1] * x + this._matrix[3] * y
    return this
  }

  scale(sx: number, sy: number): this {
    this._matrix[0] *= sx
    this._matrix[1] *= sx
    this._matrix[2] *= sy
    this._matrix[3] *= sy
    return this
  }

  rotate(angle: number): this {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const m0 = this._matrix[0]
    const m1 = this._matrix[1]
    const m2 = this._matrix[2]
    const m3 = this._matrix[3]
    this._matrix[0] = m0 * cos + m2 * sin
    this._matrix[1] = m1 * cos + m3 * sin
    this._matrix[2] = m0 * -sin + m2 * cos
    this._matrix[3] = m1 * -sin + m3 * cos
    return this
  }

  multiply(other: Transform): this {
    const a0 = this._matrix[0]
    const a1 = this._matrix[1]
    const a2 = this._matrix[2]
    const a3 = this._matrix[3]
    const a4 = this._matrix[4]
    const a5 = this._matrix[5]
    const b0 = other._matrix[0]
    const b1 = other._matrix[1]
    const b2 = other._matrix[2]
    const b3 = other._matrix[3]
    const b4 = other._matrix[4]
    const b5 = other._matrix[5]
    this._matrix[0] = a0 * b0 + a2 * b1
    this._matrix[1] = a1 * b0 + a3 * b1
    this._matrix[2] = a0 * b2 + a2 * b3
    this._matrix[3] = a1 * b2 + a3 * b3
    this._matrix[4] = a0 * b4 + a2 * b5 + a4
    this._matrix[5] = a1 * b4 + a3 * b5 + a5
    return this
  }

  inverse(): Transform {
    const m = this._matrix
    const det = m[0] * m[3] - m[1] * m[2]
    const inv = new Transform()
    inv._matrix[0] = m[3] / det
    inv._matrix[1] = -m[1] / det
    inv._matrix[2] = -m[2] / det
    inv._matrix[3] = m[0] / det
    inv._matrix[4] = (m[2] * m[5] - m[3] * m[4]) / det
    inv._matrix[5] = (m[1] * m[4] - m[0] * m[5]) / det
    return inv
  }

  applyToPoint(point: Point): Point {
    return {
      x: this._matrix[0] * point.x + this._matrix[2] * point.y + this._matrix[4],
      y: this._matrix[1] * point.x + this._matrix[3] * point.y + this._matrix[5]
    }
  }

  applyToPointInverse(point: Point): Point {
    return this.inverse().applyToPoint(point)
  }

  clone(): Transform {
    const t = new Transform()
    t._matrix = this._matrix.slice()
    return t
  }

  static fromTRS(x: number, y: number, rotation: number, scaleX: number, scaleY: number): Transform {
    return new Transform()
      .translate(x, y)
      .rotate(rotation)
      .scale(scaleX, scaleY)
  }
}
