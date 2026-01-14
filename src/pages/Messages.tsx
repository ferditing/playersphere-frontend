import { useState } from 'react';
import { Send, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import DashboardLayout from '@/components/layout/DashboardLayout';

interface Message {
  id: string;
  content: string;
  sender: 'me' | 'other';
  timestamp: Date;
  senderName?: string;
}

interface Conversation {
  id: string;
  name: string;
  lastMessage: string;
  unread: number;
  avatar: string;
}

const Messages = () => {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', content: 'Hello! Are you interested in a friendly match next Saturday?', sender: 'other', timestamp: new Date(), senderName: 'Coach Mike' },
    { id: '2', content: 'Yes! That sounds great. What time works for you?', sender: 'me', timestamp: new Date() },
    { id: '3', content: 'How about 2 PM at Central Stadium?', sender: 'other', timestamp: new Date(), senderName: 'Coach Mike' },
  ]);

  const conversations: Conversation[] = [
    { id: '1', name: 'Coach Mike - Eagles FC', lastMessage: 'How about 2 PM at Central Stadium?', unread: 2, avatar: 'CM' },
    { id: '2', name: 'Coach Sarah - Lions United', lastMessage: 'Thanks for the match!', unread: 0, avatar: 'CS' },
    { id: '3', name: 'Coach David - Thunder FC', lastMessage: 'We accept the challenge!', unread: 1, avatar: 'CD' },
  ];

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    const newMessage: Message = {
      id: Date.now().toString(),
      content: messageInput,
      sender: 'me',
      timestamp: new Date(),
    };
    
    setMessages([...messages, newMessage]);
    setMessageInput('');
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-12rem)] bg-card rounded-xl border overflow-hidden flex">
        {/* Conversations List */}
        <div className={`w-full md:w-80 border-r flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b">
            <h2 className="font-display text-xl font-bold">Messages</h2>
          </div>
          <ScrollArea className="flex-1">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedConversation(conv.id)}
                className={`w-full p-4 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b ${
                  selectedConversation === conv.id ? 'bg-primary/5' : ''
                }`}
              >
                <Avatar>
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {conv.avatar}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left">
                  <p className="font-medium text-sm">{conv.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                </div>
                {conv.unread > 0 && (
                  <span className="bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {conv.unread}
                  </span>
                )}
              </button>
            ))}
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${selectedConversation ? 'flex' : 'hidden md:flex'}`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={() => setSelectedConversation(null)}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <Avatar>
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {conversations.find(c => c.id === selectedConversation)?.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">
                    {conversations.find(c => c.id === selectedConversation)?.name}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          msg.sender === 'me'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        {msg.sender === 'other' && (
                          <p className="text-xs font-medium mb-1 opacity-70">{msg.senderName}</p>
                        )}
                        <p className="text-sm">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Message Input */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage} size="icon">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <p>Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Messages;
