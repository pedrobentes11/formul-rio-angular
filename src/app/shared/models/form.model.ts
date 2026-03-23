export type FieldType =
  | 'short_text'
  | 'long_text'
  | 'multiple_choice'
  | 'checkbox'
  | 'dropdown'
  | 'linear_scale'
  | 'date'
  | 'time';

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  required: boolean;
  order: number;
  options?: string[];         // para multiple_choice, checkbox, dropdown
  scaleMin?: number;          // para linear_scale
  scaleMax?: number;          // para linear_scale
  scaleMinLabel?: string;
  scaleMaxLabel?: string;
  placeholder?: string;
}

export interface Form {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  slug: string;
  fields: FormField[];
  is_active: boolean;
  response_limit: number | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export type FormCreate = Omit<Form, 'id' | 'owner_id' | 'created_at' | 'updated_at'>;
export type FormUpdate = Partial<FormCreate>;
