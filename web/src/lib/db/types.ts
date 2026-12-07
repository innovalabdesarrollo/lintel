export type Project = {
  id: string;
  name: string;
  clientName: string;
  description: string;
  status: string;
  createdAt: string;
};

export type RfpFile = {
  id: string;
  projectId: string;
  fileName: string;
  fileType: string;
  storagePath: string;
  sizeBytes: number;
  processingStatus: "pending" | "extracted" | "failed";
  extractedText: string;
  extractionMethod: string;
  uploadedAt: string;
};

export type AnalysisStatus = "pending" | "processing" | "completed" | "failed";

export type Analysis = {
  id: string;
  projectId: string;
  status: AnalysisStatus;
  summary: string;
  errorMessage: string;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
};

export type ResultStatus = "encontrado" | "no_encontrado" | "ambiguo";

export type AnalysisResult = {
  id: string;
  analysisId: string;
  specId: string;
  specName: string;
  categorySlug: string;
  categoryName: string;
  isArchitectural: boolean;
  status: ResultStatus;
  value: string;
  unit: string;
  evidence: string;
  sourceFileId: string | null;
  sourceFileName: string;
  sourceRef: string;
  confidence: number | null;
  observation: string;
};

export type AdditionalFinding = {
  id: string;
  analysisId: string;
  description: string;
  value: string;
  sourceFileId: string | null;
  sourceFileName: string;
  sourceRef: string;
};

export type DbShape = {
  projects: Project[];
  files: RfpFile[];
  analyses: Analysis[];
  results: AnalysisResult[];
  additional: AdditionalFinding[];
};
