export type QuestionType = 'PG' | 'PGK' | 'BS' | 'URAIAN';

export type GradeLevel = 'X' | 'XI' | 'XII';

export interface StimulusTableRow {
  cells: string[];
}

export interface StimulusTable {
  headers: string[];
  rows: Array<string[] | StimulusTableRow>;
  caption?: string;
}

export interface QuestionOption {
  key: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  text: string;
}

export interface BSStatement {
  no: number;
  text: string;
}

export interface RubricItem {
  aspect: string;
  criteria: string;
  maxScore: number;
}

export interface CBTQuestion {
  id: string;
  number: number; // 1..40
  sectionLabel: string; // 'A. Pilihan Ganda' | 'B. Pilihan Ganda Kompleks' | 'C. Benar atau Salah' | 'D. Uraian'
  sectionNumber: number; // 1..27, 1..5, 1..5, 1..3
  type: QuestionType;
  cognitiveLevel: string; // 'C5' | 'C6' | 'HOTS'
  stimulusLabel?: string; // e.g., 'Stimulus (narasi ilustrasi)'
  stimulusText?: string;
  stimulusTable?: StimulusTable;
  prompt: string;
  options?: QuestionOption[]; // Used by PG, PGK, and optionally Uraian (mcq_analysis)
  statements?: BSStatement[]; // Used by BS
  rubric?: RubricItem[]; // Used by Uraian
  maxScore: number;
  sourceRef?: string;
}

export interface AnswerKeyEntry {
  questionId: string;
  type: QuestionType;
  correctOption?: string; // For PG and Uraian mcq_analysis
  correctOptions?: string[]; // For PGK
  correctStatements?: Array<'Benar' | 'Salah'>; // For BS
  sampleAnswer?: string; // For Uraian
  explanation: string;
  maxScore: number;
}

export interface ExamMetadata {
  id: string;
  title: string;
  subject: string;
  grade: GradeLevel;
  phase: string;
  academicYear: string;
  semester: string;
  description: string;
  durationMinutes: number;
  token: string;
  tokenHash?: string;
  requireToken: boolean;
  status: 'draft' | 'published' | 'closed';
  showResultToStudent: boolean;
  showDiscussionToStudent?: boolean;
  essayMode: 'written' | 'mcq_analysis';
  shuffleQuestions: boolean;
  totalQuestions: number;
  maxRawScore: number;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExamPaperDoc {
  examId: string;
  questions: CBTQuestion[];
  updatedBy: string;
  updatedAt?: unknown;
}

export interface AnswerKeyBundleDoc {
  examId: string;
  keys: Record<string, AnswerKeyEntry>;
  updatedBy: string;
  updatedAt?: unknown;
}

export type StudentAnswerValue =
  | string // PG or Uraian written / mcq_analysis
  | string[] // PGK selected options
  | Record<string, 'Benar' | 'Salah'>; // BS statement index ("0", "1", ...) -> 'Benar' | 'Salah'

export interface SubmissionDoc {
  id: string;
  examId: string;
  examOwnerUid: string;
  examTitle: string;
  examGrade: GradeLevel;
  studentUid: string;
  studentName: string;
  studentNisn: string;
  studentKelas: string;
  status: 'in_progress' | 'submitted' | 'graded';
  answers: Record<string, StudentAnswerValue>;
  flaggedQuestions: string[];
  currentIndex: number;
  violationCount: number;
  endTimeMs: number;
  objectiveScore: number;
  objectiveMax: number;
  essayScores: Record<string, number>;
  essayFeedback: Record<string, string>;
  essayMax: number;
  totalScore: number;
  percentageScore: number;
  gradedBy: string;
  startedAt?: unknown;
  submittedAt?: unknown;
  gradedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  nisn: string;
  kelas: 'X' | 'XI' | 'XII' | 'Guru';
  rombel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}
