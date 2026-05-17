import { Shape } from '../Shape'
import type { Point, TextAlignType } from '@/types'

export class Text extends Shape {
  type = 'text' as const
  content: string = 'Text'
  fontSize: number = 16
  fontFamily: string = 'Inter, sans-serif'
  textAlign: TextAlignType = 'left'
  lineHeight: number = 1.5
  fontWeight: string = 'normal'

  constructor(props?: Partial<Text>) {
    super(props)
    if (props?.content) this.content = props.content
    if (props?.fontSize !== undefined) this.fontSize = props.fontSize
    if (props?.fontFamily) this.fontFamily = props.fontFamily
    if (props?.textAlign) this.textAlign = props.textAlign
    if (props?.lineHeight !== undefined) this.lineHeight = props.lineHeight
    if (props?.fontWeight) this.fontWeight = props.fontWeight
    this.name = this.name || 'Text'
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    this.applyTransform(ctx)
    
    const centerX = -this.width / 2
    const centerY = -this.height / 2
    
    ctx.font = `${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`
    ctx.fillStyle = this.strokeColor
    ctx.textBaseline = 'top'
    
    const lines = this.wrapText(ctx)
    const lineHeightPx = this.fontSize * this.lineHeight
    const totalHeight = lines.length * lineHeightPx
    
    let y = centerY + (this.height - totalHeight) / 2
    
    lines.forEach(line => {
      let x = centerX
      if (this.textAlign === 'center') {
        const metrics = ctx.measureText(line)
        x += (this.width - metrics.width) / 2
      } else if (this.textAlign === 'right') {
        const metrics = ctx.measureText(line)
        x += this.width - metrics.width
      }
      ctx.fillText(line, x, y)
      y += lineHeightPx
    })
    
    ctx.restore()
  }

  private wrapText(ctx: CanvasRenderingContext2D): string[] {
    const words = this.content.split(' ')
    const lines: string[] = []
    let currentLine = words[0] || ''
    
    for (let i = 1; i < words.length; i++) {
      const word = words[i]
      const testLine = currentLine ? currentLine + ' ' + word : word
      const metrics = ctx.measureText(testLine)
      
      if (metrics.width > this.width && currentLine) {
        lines.push(currentLine)
        currentLine = word
      } else {
        currentLine = testLine
      }
    }
    
    if (currentLine) {
      lines.push(currentLine)
    }
    
    return lines.length ? lines : ['']
  }

  hitTest(point: Point): boolean {
    return point.x >= 0 && point.x <= this.width && 
           point.y >= 0 && point.y <= this.height
  }

  override serialize(): any {
    return {
      ...super.serialize(),
      content: this.content,
      fontSize: this.fontSize,
      fontFamily: this.fontFamily,
      textAlign: this.textAlign,
      lineHeight: this.lineHeight,
      fontWeight: this.fontWeight
    }
  }
}
