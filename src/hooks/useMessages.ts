import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  sender?: {
    id: string;
    full_name: string;
  };
  recipient?: {
    id: string;
    full_name: string;
  };
}

interface Conversation {
  coach_id: string;
  coach_name: string;
  team_name: string | null;
  location: string | null;
  last_message: string;
  last_message_time: string;
  unread_count: number;
}

export function useMessages(coachId: string | undefined, otherCoachId: string | undefined) {
  return useQuery({
    queryKey: ['messages', coachId, otherCoachId],
    queryFn: async () => {
      if (!coachId || !otherCoachId) return [];

      const { data, error } = await supabase
        .from('messages')
        .select('*, sender:coaches!messages_sender_id_fkey(id, full_name), recipient:coaches!messages_recipient_id_fkey(id, full_name)')
        .or(`and(sender_id.eq.${coachId},recipient_id.eq.${otherCoachId}),and(sender_id.eq.${otherCoachId},recipient_id.eq.${coachId})`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data as Message[];
    },
    enabled: !!coachId && !!otherCoachId
  });
}

export function useConversations(coachId: string | undefined) {
  return useQuery({
    queryKey: ['conversations', coachId],
    queryFn: async () => {
      if (!coachId) return [];

      // Get all messages involving this coach
      const { data: messages, error } = await supabase
        .from('messages')
        .select('*, sender:coaches!messages_sender_id_fkey(id, full_name), recipient:coaches!messages_recipient_id_fkey(id, full_name)')
        .or(`sender_id.eq.${coachId},recipient_id.eq.${coachId}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (!messages || messages.length === 0) return [];

      // Group by conversation partner
      const conversationMap = new Map<string, Conversation>();

      for (const msg of messages) {
        const otherCoachId = msg.sender_id === coachId ? msg.recipient_id : msg.sender_id;
        const otherCoach = msg.sender_id === coachId ? msg.recipient : msg.sender;

        if (!conversationMap.has(otherCoachId)) {
          // Get the team for this coach
          const { data: teams } = await supabase
            .from('teams')
            .select('name, city, region')
            .eq('coach_id', otherCoachId)
            .limit(1);

          const team = teams?.[0];

          conversationMap.set(otherCoachId, {
            coach_id: otherCoachId,
            coach_name: otherCoach?.full_name || 'Unknown Coach',
            team_name: team?.name || null,
            location: team?.city || team?.region || null,
            last_message: msg.content,
            last_message_time: msg.created_at,
            unread_count: msg.recipient_id === coachId && !msg.is_read ? 1 : 0
          });
        } else if (msg.recipient_id === coachId && !msg.is_read) {
          // Count unread messages
          const conv = conversationMap.get(otherCoachId)!;
          conv.unread_count++;
        }
      }

      return Array.from(conversationMap.values());
    },
    enabled: !!coachId
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ senderId, recipientId, content }: { senderId: string; recipientId: string; content: string }) => {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: senderId,
          recipient_id: recipientId,
          content
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    }
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ messageIds }: { messageIds: string[] }) => {
      const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .in('id', messageIds);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    }
  });
}

export function useRealtimeMessages(coachId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!coachId) return;

    const channel = supabase
      .channel('messages-realtime')
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'messages',
          filter: `or(sender_id.eq.${coachId},recipient_id.eq.${coachId})`
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['messages'] });
          queryClient.invalidateQueries({ queryKey: ['conversations'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [coachId, queryClient]);
}
