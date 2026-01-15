-- Create messages table for coach-to-coach messaging
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Users can read messages they sent or received
CREATE POLICY "Users can read their messages" ON public.messages
  FOR SELECT USING (
    sender_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
    OR
    recipient_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

-- Users can send messages (insert)
CREATE POLICY "Users can send messages" ON public.messages
  FOR INSERT WITH CHECK (
    sender_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

-- Users can mark messages as read (update)
CREATE POLICY "Users can mark messages as read" ON public.messages
  FOR UPDATE USING (
    recipient_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

-- Indexes for performance
CREATE INDEX idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX idx_messages_recipient_id ON public.messages(recipient_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;