/** Composed patterns: settings, pricing, diff/markdown, planner, terrain. */
export { SettingsRail, SettingsSection } from "./kit.tsx";
export { DiffViewer, Markdown, PricingCards, diffLines } from "./extra.tsx";
export type { DiffLine } from "./extra.tsx";
export { PlanChip, PlanLegend, Planner } from "./Planner.tsx";
export type { PlanBlock, PlanColumn, PlanRow, PlanSummary } from "./Planner.tsx";
export {
  TERRAIN_KIND_HEIGHT,
  TERRAIN_KIND_ICON,
  Terrain,
  buildTerrain,
  hubSize,
  legendOf,
  narrowSize,
  settleTerrain,
} from "./Terrain.tsx";
export type { TerrainKind, TerrainNode, TerrainProps } from "./Terrain.tsx";
export { QrCode, encodeQrMatrix, qrMatrixToPath } from "./QrCode.tsx";
export type { QrCodeProps, QrEcc, QrMatrix } from "./QrCode.tsx";
export { QrScanner } from "./QrScanner.tsx";
export type { QrScannerProps } from "./QrScanner.tsx";
