import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthenticatedScreen } from '@/components/authenticated-screen';
import { PrimaryButton } from '@/components/primary-button';
import { SectionCard } from '@/components/section-card';
import { TextField } from '@/components/text-field';
import { createTodo, listTodos, toggleTodo } from '@/features/todos/api';
import { getTripMembers } from '@/features/trips/api';

export default function TodosScreen() {
  const queryClient = useQueryClient();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [assigneeMemberId, setAssigneeMemberId] = useState<string | undefined>();

  const todosQuery = useQuery({
    queryKey: ['todos', tripId],
    queryFn: () => listTodos(tripId),
  });

  const membersQuery = useQuery({
    queryKey: ['trip-members', tripId],
    queryFn: () => getTripMembers(tripId),
  });

  const createTodoMutation = useMutation({
    mutationFn: () =>
      createTodo({
        tripId,
        title: title.trim(),
        notes: notes.trim(),
        dueAt: dueAt.trim(),
        assigneeMemberId,
      }),
    onSuccess: async () => {
      setTitle('');
      setNotes('');
      setDueAt('');
      setAssigneeMemberId(undefined);
      await queryClient.invalidateQueries({ queryKey: ['todos', tripId] });
    },
    onError: (error) => {
      Alert.alert('Không tạo được việc cần làm', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  const toggleTodoMutation = useMutation({
    mutationFn: ({ id, isDone }: { id: string; isDone: boolean }) => toggleTodo(id, isDone),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['todos', tripId] });
    },
    onError: (error) => {
      Alert.alert('Không cập nhật được to-do', error instanceof Error ? error.message : 'Vui lòng thử lại.');
    },
  });

  return (
    <AuthenticatedScreen
      title="To-do"
      subtitle="Keep pre-trip preparation visible, assigned, and easy for everyone to scan."
    >
      <SectionCard
        description="Create one task at a time, then assign it to the teammate who owns it."
        eyebrow="Planning"
        title="Add a new to-do"
        variant="light"
      >
        <TextField label="Công việc" placeholder="Đặt villa" value={title} onChangeText={setTitle} variant="light" />
        <TextField label="Ghi chú" placeholder="Ưu tiên gần trung tâm" value={notes} onChangeText={setNotes} variant="light" />
        <TextField label="Deadline" placeholder="2026-06-01T09:00:00Z" value={dueAt} onChangeText={setDueAt} variant="light" />
        <View style={styles.chipWrap}>
          {membersQuery.data?.map((member) => {
            const selected = assigneeMemberId === member.id;
            return (
              <Pressable
                key={member.id}
                onPress={() => setAssigneeMemberId(selected ? undefined : member.id)}
                style={[styles.chip, selected ? styles.chipSelected : null]}
              >
                <Text style={[styles.chipLabel, selected ? styles.chipLabelSelected : null]}>
                  {member.profile?.full_name || member.profile?.email || member.display_name || 'Unnamed'}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <PrimaryButton
          label="Thêm to-do"
          loading={createTodoMutation.isPending}
          disabled={!title.trim()}
          onPress={() => createTodoMutation.mutate()}
        />
      </SectionCard>

      <SectionCard
        description="Tap a task to mark it done or reopen it."
        eyebrow="Checklist"
        title="Shared tasks"
        variant="light"
      >
        {todosQuery.data?.length ? (
          todosQuery.data.map((todo) => {
            const assignee = membersQuery.data?.find((member) => member.id === todo.assignee_member_id);

            return (
              <Pressable
                key={todo.id}
                onPress={() => toggleTodoMutation.mutate({ id: todo.id, isDone: !todo.is_done })}
                style={[styles.todoCard, todo.is_done ? styles.todoCardDone : null]}
              >
                <Text style={[styles.todoTitle, todo.is_done ? styles.todoTitleDone : null]}>{todo.title}</Text>
                {todo.notes ? <Text style={styles.todoMeta}>{todo.notes}</Text> : null}
                <Text style={styles.todoMeta}>
                  {assignee
                    ? `Phụ trách: ${assignee.profile?.full_name || assignee.profile?.email || assignee.display_name || 'Unnamed'}`
                    : 'Chưa phân công'}
                </Text>
                <Text style={styles.todoMeta}>{todo.due_at || 'Chưa có deadline'}</Text>
              </Pressable>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{todosQuery.isLoading ? 'Đang tải to-do...' : 'No task yet'}</Text>
            <Text style={styles.emptyText}>Việc chuẩn bị đầu tiên sẽ xuất hiện ở đây để cả nhóm cùng theo dõi.</Text>
          </View>
        )}
      </SectionCard>
    </AuthenticatedScreen>
  );
}

const styles = StyleSheet.create({
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#f1f4ed',
    borderColor: '#d8dfd3',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: '#8fb59a',
    borderColor: '#8fb59a',
  },
  chipLabel: {
    color: '#54665a',
    fontSize: 12,
    fontWeight: '600',
  },
  chipLabelSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  todoCard: {
    backgroundColor: '#f8f8f3',
    borderColor: '#dfe5d8',
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  todoCardDone: {
    opacity: 0.62,
  },
  todoTitle: {
    color: '#1f2a24',
    fontSize: 15,
    fontWeight: '700',
  },
  todoTitleDone: {
    textDecorationLine: 'line-through',
  },
  todoMeta: {
    color: '#6f7c74',
    fontSize: 13,
    lineHeight: 20,
  },
  emptyState: {
    backgroundColor: '#eef4ec',
    borderColor: '#d9e2d7',
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    padding: 16,
  },
  emptyTitle: {
    color: '#314037',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyText: {
    color: '#617168',
    fontSize: 14,
    lineHeight: 21,
  },
});