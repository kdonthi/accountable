// JSON wire format. Coordinates and lengths are integer millimetres.
type XY = [number, number]
type XYZ = [number, number, number]
type ViewKind = "plan" | "cutaway" | "schedule" | "exterior" | "elevation" | "section"
  | "structure" | "supply" | "drainage" | "isometric" | "lighting" | "single-line"
  | "air-iso" | "airflow" | "safety" | "site" | "planting" | "sheet"
type Drawing = "floor-plan" | "item-schedule"

type Room = { id: string; parentRoom?: string; use: string; at: XY; level: "L1" }
type View = { id: ViewKind; kind: ViewKind; level: "L1" }
type Material = { id: string; name: string; grade: string | null; specRef?: string }
type Connection = {
  system: "cold" | "hot" | "waste" | "vent" | "power" | "control" | "supplyAir" | "returnAir" | "exhaust"
  relation: "supplies" | "drainsTo" | "ventsTo" | "controls"
  to: string
  route: string[]
}
type Item = {
  id: string
  type: string
  parentRoom?: string
  level: "L1"
  at?: XY
  path?: XYZ[]
  connections?: Connection[]
  elevationBasis?: "assumed-zero" | "user-sketch"
  rotationDeg: number
  width?: number
  depth?: number
  height?: number
  heightAbove?: number
  host?: string
  materials?: Record<string, string>
}
type House = {
  id: string
  revision: number
  units: "mm"
  origin: "SW interior, +X east, +Y north, +Z up"
  levels: { L1: 0 }
  catalog: "Demo@1"
  rooms: Room[]
  views: View[]
  items: Item[]
  materials: Material[]
}

export type AgentBInput = {
  schema: "agent-b/input/1"
  name: string
  house: House
  siteNotes: Partial<Record<"lot" | "placement" | "zoning" | "use", string>>
  basis: "unverified-example"
  requirements: "monterey@1.0"
  requested: Drawing[]
}

type Evidence = {
  mark: string // SVG element ID, also printed as a tag or schedule row key
  inputs: string[] // JSON Pointers into the frozen request
  derivation?: string
}
type Sheet = {
  id: string
  drawing: Drawing
  view: ViewKind
  page: number // 1-based PDF index
  svg: string // relative path
  evidence: Evidence[]
}
type Gap = {
  requirement?: string
  drawing?: Drawing
  inputs: string[]
  missing: string
  owner: "designer" | "professional" | "generator"
}
type Manifest = {
  schema: "agent-b/output/1"
  inputSha256: string // exact bytes of input.json
  generatorVersion: string
  templateVersion: string
  requirements: "monterey@1.0"
  gaps: Gap[]
}
export type AgentBOutput = Manifest & (
  | { status: "blocked"; pdf: null; sheets: [] }
  | { status: "partial" | "draft"; pdf: "draft.pdf"; sheets: [Sheet, ...Sheet[]] }
)
