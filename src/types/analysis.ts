export type ModuleTab =
  | 'dai-cuong'
  | 'hoa-an'
  | 'thu-an'
  | 'dien-an'
  | 'minh-luan'
  | 'cam-nang';

export type FingerprintGroup = 'Vân Cung' | 'Vân Móc' | 'Vân Xoáy';

export interface ImageQualityReport {
  isValidFile: boolean;
  isAcceptable: boolean;
  width: number;
  height: number;
  brightness: number; // 0-255
  contrast: number; // std dev 0-128
  sharpness: number; // Laplacian variance score
  issues: string[];
  summary: string;
}

export interface HoaAnCoreDelta {
  cores: Array<{ x: number; y: number; label: string }>;
  deltas: Array<{ x: number; y: number; label: string }>;
}

export interface HoaAnResult {
  id: string;
  module: 'hoa-an';
  createdAt: string;
  sourceType: 'upload' | 'camera' | 'sample';
  imagePreview?: string;
  isAcceptable: boolean;
  rejectionReason?: string;
  qualityNote: string;
  patternGroup: FingerprintGroup;
  subtypeName: string;
  structuralFeatures: {
    ridgeFlow: string;
    coreCount: number;
    deltaCount: number;
    ridgeDensity: string;
    symmetry: string;
  };
  diagramPoints: HoaAnCoreDelta;
  morphologicalExplanation: string;
  culturalInterpretation: {
    disclaimerLabel: string;
    overview: string;
    strengths: string[];
    pointsToNote: string[];
    advice: string;
  };
}

export interface ThuAnManualTraits {
  sinhDao: string;
  triDao: string;
  tamDao: string;
  dinhMenh: string;
  dominantMount: string;
  palmShape: string;
  extraNotes?: string;
}

export interface ThuAnLifeStage {
  stageName: 'Tiền vận' | 'Trung vận' | 'Hậu vận';
  ageRangeNote: string;
  summary: string;
  positive: string;
  limitation: string;
  advice: string;
}

export interface ThuAnResult {
  id: string;
  module: 'thu-an';
  createdAt: string;
  sourceType: 'upload' | 'camera' | 'sample' | 'manual';
  imagePreview?: string;
  isAcceptable: boolean;
  rejectionReason?: string;
  qualityNote: string;
  manualTraitsUsed?: ThuAnManualTraits;
  linesObservation: {
    sinhDao: string;
    triDao: string;
    tamDao: string;
    dinhMenh: string;
  };
  thatGoAnalysis: Array<{
    mountName: string;
    prominence: string;
    meaning: string;
  }>;
  otherFeatures: string[];
  lifeStages: ThuAnLifeStage[];
  overallAdvice: string;
  disclaimerLabel: string;
}

export interface DienAnThreeZones {
  thuongDinh: string;
  trungDinh: string;
  haDinh: string;
  balanceNote: string;
}

export interface DienAnFiveFeatures {
  tai: string;
  may: string;
  mat: string;
  mui: string;
  mieng: string;
}

export interface DienAnResult {
  id: string;
  module: 'dien-an';
  createdAt: string;
  sourceType: 'upload' | 'camera' | 'sample';
  imagePreview?: string;
  isAcceptable: boolean;
  rejectionReason?: string;
  qualityNote: string;
  tamDinh: DienAnThreeZones;
  nguQuan: DienAnFiveFeatures;
  report: {
    overview: string;
    personalityPositive: string[];
    personalityCaution: string[];
    careerAndDevelopment: string;
    fortuneAndAdvice: string;
  };
  disclaimerLabel: string;
}

export type AnyAnalysisResult = HoaAnResult | ThuAnResult | DienAnResult;

export interface SessionContextSnapshot {
  hoaAn: HoaAnResult | null;
  thuAn: ThuAnResult | null;
  dienAn: DienAnResult | null;
  dienAnHistory: DienAnResult[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  isError?: boolean;
}
