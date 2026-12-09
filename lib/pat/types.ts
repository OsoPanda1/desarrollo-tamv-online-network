export type PatModality = "image" | "audio" | "document" | "graph" | "signal" | "other";
export type PatMapKind = "rotation" | "ridge" | "anchored";
export type PatLifecycle = "catalogued" | "contracted" | "adapter_implemented" | "contract_tested" | "verified";

export interface Matrix { readonly rows: number; readonly cols: number; readonly data: Float64Array; }
export interface AlignmentMap {
 readonly id: string; readonly kind: PatMapKind; readonly sourceDim: number; readonly targetDim: number;
 readonly matrix: Matrix; readonly lambda?: number; readonly status: PatLifecycle; readonly pairsSha256: string;
 readonly encoderId: string; readonly anchorId: string;
}
export interface PatHypothesis { readonly text: string; readonly sourceId: string; readonly score: number; readonly provenance?: Readonly<Record<string, unknown>>; }
export interface PatReaderAnswer { readonly text: string; readonly hypotheses: readonly PatHypothesis[]; readonly epistemicStatus: "hypothesis" | "supported" | "verified"; readonly mapId: string; readonly gateVerdict: "ALLOW" | "DENY"; readonly reason?: string; }
export interface CosineHit { readonly index: number; readonly score: number; }
