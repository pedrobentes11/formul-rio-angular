export interface FormResponse {
  id: string;
  form_id: string;
  respondent_identifier: string | null; // IP ou identificador anônimo
  answers: Record<string, AnswerValue>;
  submitted_at: string;
}

export type AnswerValue = string | string[] | number | null;

export type FormResponseCreate = Omit<FormResponse, 'id' | 'submitted_at'>;
