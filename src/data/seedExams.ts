import { doc, getDoc, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';
import { buildPublicExamData } from '../lib/examToken';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { serializeQuestionsForFirestore } from '../lib/firestoreQuestions';
import type { AnswerKeyEntry, CBTQuestion, GradeLevel } from '../types/cbt';
import { SEJARAH_X_KEYS, SEJARAH_X_META, SEJARAH_X_QUESTIONS } from './sejarahX';
import { SEJARAH_XI_KEYS, SEJARAH_XI_META, SEJARAH_XI_QUESTIONS } from './sejarahXI';
import { SEJARAH_XII_KEYS, SEJARAH_XII_META, SEJARAH_XII_QUESTIONS } from './sejarahXII';

export interface BuiltInExamSeed {
  meta: {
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
    requireToken: boolean;
    status: 'draft' | 'published' | 'closed';
    showResultToStudent: boolean;
    showDiscussionToStudent: boolean;
    essayMode: 'written' | 'mcq_analysis';
    shuffleQuestions: boolean;
    totalQuestions: number;
    maxRawScore: number;
  };
  questions: CBTQuestion[];
  keys: Record<string, AnswerKeyEntry>;
}

export const BUILT_IN_EXAMS: BuiltInExamSeed[] = [
  { meta: SEJARAH_X_META, questions: SEJARAH_X_QUESTIONS, keys: SEJARAH_X_KEYS },
  { meta: SEJARAH_XI_META, questions: SEJARAH_XI_QUESTIONS, keys: SEJARAH_XI_KEYS },
  { meta: SEJARAH_XII_META, questions: SEJARAH_XII_QUESTIONS, keys: SEJARAH_XII_KEYS },
];

export async function seedBuiltInExamsToFirestore(adminUid: string): Promise<void> {
  for (const bundle of BUILT_IN_EXAMS) {
    const examRef = doc(db, 'exams', bundle.meta.id);
    const publicExamRef = doc(db, 'publicExams', bundle.meta.id);
    const paperRef = doc(db, 'examPapers', bundle.meta.id);
    const keyRef = doc(db, 'answerKeys', bundle.meta.id);

    let effectiveCreatedBy = adminUid;

    try {
      const existingExam = await getDoc(examRef);
      const existingData = existingExam.exists() ? existingExam.data() : undefined;
      effectiveCreatedBy =
        (typeof existingData?.createdBy === 'string' && existingData.createdBy) || adminUid;
      const existingCreatedAt = existingData?.createdAt ?? serverTimestamp();

      await setDoc(examRef, {
        ...bundle.meta,
        createdBy: effectiveCreatedBy,
        createdAt: existingCreatedAt,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `exams/${bundle.meta.id}`);
    }

    try {
      const publicPayload = buildPublicExamData({
        ...bundle.meta,
        createdBy: effectiveCreatedBy,
      });
      const existingPublic = await getDoc(publicExamRef);
      const existingPubData = existingPublic.exists() ? existingPublic.data() : undefined;
      const existingPubCreatedAt = existingPubData?.createdAt ?? serverTimestamp();

      await setDoc(publicExamRef, {
        ...publicPayload,
        createdAt: existingPubCreatedAt,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `publicExams/${bundle.meta.id}`);
    }

    try {
      // Commit paper & answerKeys after exam exists so firestore.rules exists(/exams/{id}) passes
      const batch = writeBatch(db);
      batch.set(paperRef, {
        examId: bundle.meta.id,
        questions: serializeQuestionsForFirestore(bundle.questions),
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });

      batch.set(keyRef, {
        examId: bundle.meta.id,
        keys: bundle.keys,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `examPapers/${bundle.meta.id}`);
    }
  }
}
