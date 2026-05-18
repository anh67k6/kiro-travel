import { getSupabase } from '@/lib/supabase/client';

export async function listTodos(tripId: string) {
  const { data, error } = await getSupabase()
    .from('todos')
    .select('*')
    .eq('trip_id', tripId)
    .order('is_done', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
}

export async function createTodo(input: {
  tripId: string;
  title: string;
  notes?: string;
  assigneeMemberId?: string;
  dueAt?: string;
}) {
  const { error } = await getSupabase().from('todos').insert({
    trip_id: input.tripId,
    title: input.title,
    notes: input.notes || null,
    assignee_member_id: input.assigneeMemberId || null,
    due_at: input.dueAt || null,
  });

  if (error) {
    throw error;
  }
}

export async function toggleTodo(id: string, isDone: boolean) {
  const { error } = await getSupabase()
    .from('todos')
    .update({ is_done: isDone })
    .eq('id', id);

  if (error) {
    throw error;
  }
}
