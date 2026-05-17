export type ShapeType = 
  | 'rectangle' 
  | 'ellipse' 
  | 'line' 
  | 'text' 
  | 'path' 
  | 'image' 
  | 'connector' 
  | 'frame'
  | 'group'

export type ToolType = 
  | 'select' 
  | 'rect' 
  | 'ellipse' 
  | 'line' 
  | 'pen' 
  | 'text' 
  | 'image' 
  | 'connector' 
  | 'eraser' 
  | 'hand'

export type ConnectorType = 'straight' | 'elbow' | 'curve'
export type ObjectFitType = 'fill' | 'contain' | 'cover'
export type TextAlignType = 'left' | 'center' | 'right'

export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface ColorStop {
  color: string
  position: number
}

export interface ShapeStyle {
  fillColor: string
  strokeColor: string
  strokeWidth: number
  opacity: number
}

export interface TransformData {
  x: number
  y: number
  width: number
  height: number
  rotation: number
}

export interface BoundingBox {
  x: number
  y: number
  width: number
  height: number
}

export interface HandlePosition {
  type: 'corner' | 'edge' | 'rotate'
  position: Point
  cursor: string
  name: string
}

export interface Command {
  type: string
  execute(): void
  undo(): void
  merge?(nextCommand: Command): boolean
}

export interface CanvasViewport {
  zoom: number
  panX: number
  panY: number
}

export interface DesignFile {
  id: string
  name: string
  thumbnail?: string
  shapes: any[]
  viewport: CanvasViewport
  createdAt: number
  updatedAt: number
}
