import { Injectable, inject } from '@angular/core';
import { supabase } from '../supabase.client';
import type { Form, FormCreate, FormUpdate } from '../../shared/models/form.model';
import type { FormResponse, FormResponseCreate } from '../../shared/models/response.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class FormService {
  private readonly auth = inject(AuthService);
  // ─── Criador ────────────────────────────────────────────────────────────────

  async getMyForms(ownerId: string): Promise<Form[]> {
    const { data, error } = await supabase
      .from('forms')
      .select('*')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data as Form[];
  }

  async getFormById(id: string): Promise<Form> {
    const { data, error } = await supabase
      .from('forms')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Form;
  }

  async createForm(form: Omit<FormCreate, 'owner_id'>): Promise<Form> {
    const owner_id = this.auth.user()?.id;
    if (!owner_id) throw new Error('Usuário não autenticado');
    const { data, error } = await supabase
      .from('forms')
      .insert({ ...form, owner_id })
      .select()
      .single();
    if (error) throw error;
    return data as Form;
  }

  async updateForm(id: string, form: FormUpdate): Promise<Form> {
    const { data, error } = await supabase
      .from('forms')
      .update({ ...form, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Form;
  }

  async deleteForm(id: string): Promise<void> {
    const { error } = await supabase.from('forms').delete().eq('id', id);
    if (error) throw error;
  }

  // ─── Respondente ─────────────────────────────────────────────────────────────

  async getFormBySlug(slug: string): Promise<Form> {
    const { data, error } = await supabase
      .from('forms')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();
    if (error) throw error;
    return data as Form;
  }

  async submitResponse(response: FormResponseCreate): Promise<void> {
    const { error } = await supabase.from('form_responses').insert(response);
    if (error) throw error;
  }

  // ─── Respostas (criador) ─────────────────────────────────────────────────────

  async getResponses(formId: string): Promise<FormResponse[]> {
    const { data, error } = await supabase
      .from('form_responses')
      .select('*')
      .eq('form_id', formId)
      .order('submitted_at', { ascending: false });
    if (error) throw error;
    return data as FormResponse[];
  }

  async getResponsesFiltered(
    formId: string,
    filters: { fieldId?: string; value?: string; dateFrom?: string; dateTo?: string }
  ): Promise<FormResponse[]> {
    let query = supabase
      .from('form_responses')
      .select('*')
      .eq('form_id', formId)
      .order('submitted_at', { ascending: false });

    if (filters.dateFrom) {
      query = query.gte('submitted_at', filters.dateFrom);
    }
    if (filters.dateTo) {
      query = query.lte('submitted_at', filters.dateTo);
    }

    const { data, error } = await query;
    if (error) throw error;

    let responses = data as FormResponse[];

    // Filtro por valor de campo (feito no cliente pois é JSON)
    if (filters.fieldId && filters.value) {
      const needle = filters.value.toLowerCase();
      responses = responses.filter((r) => {
        const answer = r.answers[filters.fieldId!];
        if (answer === null || answer === undefined) return false;
        return String(answer).toLowerCase().includes(needle);
      });
    }

    return responses;
  }
}
