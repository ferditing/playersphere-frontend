import { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft, Search, MapPin, Filter, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';
import { useTeams } from '@/hooks/useTeams';
import { useConversations, useMessages, useSendMessage, useRealtimeMessages, useMarkAsRead } from '@/hooks/useMessages';
import { getCountyNames } from '@/data/kenyaLocations';
import { format } from 'date-fns';

const Messages = () => {
  const { coach } = useAuth();
  const [selectedCoachId, setSelectedCoachId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [countyFilter, setCountyFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Enable realtime
  useRealtimeMessages(coach?.id);

  // Fetch data
  const { data: conversations, isLoading: loadingConversations } = useConversations(coach?.id);
  const { data: messages, isLoading: loadingMessages } = useMessages(coach?.id, selectedCoachId || undefined);
  const { data: allTeams, isLoading: loadingTeams } = useTeams({ county: countyFilter || undefined });
  
  const sendMessage = useSendMessage();
  const markAsRead = useMarkAsRead();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mark messages as read when conversation is opened
  useEffect(() => {
    if (messages && coach?.id) {
      const unreadIds = messages
        .filter(m => m.recipient_id === coach.id && !m.is_read)
        .map(m => m.id);
      
      if (unreadIds.length > 0) {
        markAsRead.mutate({ messageIds: unreadIds });
      }
    }
  }, [messages, coach?.id]);

  // Get the currently selected conversation
  const selectedConversation = conversations?.find(c => c.coach_id === selectedCoachId);

  // Filter conversations by search
  const filteredConversations = conversations?.filter(conv => {
    const matchesSearch = searchTerm === '' || 
      conv.coach_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (conv.team_name && conv.team_name.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  }) || [];

  // Teams available to start new conversations
  const teamsToMessage = allTeams?.filter(team => 
    team.coach_id !== coach?.id && 
    !conversations?.some(c => c.coach_id === team.coach_id) &&
    (searchTerm === '' || team.name.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !coach?.id || !selectedCoachId) return;
    
    try {
      await sendMessage.mutateAsync({
        senderId: coach.id,
        recipientId: selectedCoachId,
        content: messageInput.trim()
      });
      setMessageInput('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleStartConversation = (coachId: string) => {
    setSelectedCoachId(coachId);
    setSearchTerm('');
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-10rem)] bg-card rounded-xl border overflow-hidden flex">
        {/* Conversations List */}
        <div className={`w-full md:w-80 border-r flex flex-col ${selectedCoachId ? 'hidden md:flex' : 'flex'}`}>
          {/* Search & Filter Header */}
          <div className="p-3 border-b space-y-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search coaches or teams..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
              <Button 
                variant={showFilters ? "secondary" : "ghost"} 
                size="icon" 
                className="h-9 w-9"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
              </Button>
            </div>
            
            {showFilters && (
              <Select value={countyFilter} onValueChange={setCountyFilter}>
                <SelectTrigger className="h-8 text-xs">
                  <MapPin className="h-3 w-3 mr-1" />
                  <SelectValue placeholder="Filter by county" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]">
                  <SelectItem value="">All Counties</SelectItem>
                  {getCountyNames().map(county => (
                    <SelectItem key={county} value={county}>{county}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <ScrollArea className="flex-1">
            {loadingConversations ? (
              <div className="p-4">
                <LoadingSpinner />
              </div>
            ) : (
              <>
                {/* Existing Conversations */}
                {filteredConversations.length > 0 && (
                  <div className="py-2">
                    <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Conversations</p>
                    {filteredConversations.map((conv) => (
                      <button
                        key={conv.coach_id}
                        onClick={() => setSelectedCoachId(conv.coach_id)}
                        className={`w-full p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b ${
                          selectedCoachId === conv.coach_id ? 'bg-primary/5' : ''
                        }`}
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {conv.coach_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium text-sm truncate">{conv.coach_name}</p>
                            {conv.unread_count > 0 && (
                              <span className="bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                {conv.unread_count}
                              </span>
                            )}
                          </div>
                          {conv.team_name && (
                            <p className="text-xs text-muted-foreground truncate">
                              {conv.team_name}{conv.location && ` • ${conv.location}`}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground truncate">{conv.last_message}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* No conversations yet */}
                {filteredConversations.length === 0 && !searchTerm && (
                  <div className="p-4 text-center text-muted-foreground">
                    <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No conversations yet</p>
                    <p className="text-xs">Search for a team to start messaging</p>
                  </div>
                )}

                {/* Teams to start new conversation */}
                {searchTerm && teamsToMessage.length > 0 && (
                  <div className="py-2">
                    <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Start New Conversation</p>
                    {teamsToMessage.slice(0, 5).map((team) => (
                      <button
                        key={team.id}
                        onClick={() => handleStartConversation(team.coach_id)}
                        className="w-full p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                            {team.name.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 text-left min-w-0">
                          <p className="font-medium text-sm truncate">{team.name}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {team.city || team.region || team.country}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {searchTerm && teamsToMessage.length === 0 && filteredConversations.length === 0 && (
                  <div className="p-4 text-center text-muted-foreground">
                    <p className="text-sm">No results found</p>
                  </div>
                )}
              </>
            )}
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${selectedCoachId ? 'flex' : 'hidden md:flex'}`}>
          {selectedCoachId ? (
            <>
              {/* Chat Header */}
              <div className="p-3 border-b flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8"
                  onClick={() => setSelectedCoachId(null)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {selectedConversation?.coach_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'C'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">
                    {selectedConversation?.coach_name || 'Coach'}
                  </p>
                  {selectedConversation?.team_name && (
                    <p className="text-xs text-muted-foreground truncate">
                      {selectedConversation.team_name}
                    </p>
                  )}
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                {loadingMessages ? (
                  <LoadingSpinner />
                ) : messages && messages.length > 0 ? (
                  <div className="space-y-3">
                    {messages.map((msg) => {
                      const isMe = msg.sender_id === coach?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                              isMe
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            }`}
                          >
                            <p className="text-sm">{msg.content}</p>
                            <p className={`text-xs mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                              {format(new Date(msg.created_at), 'HH:mm')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-muted-foreground h-full">
                    <div className="text-center">
                      <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No messages yet</p>
                      <p className="text-xs">Send a message to start the conversation</p>
                    </div>
                  </div>
                )}
              </ScrollArea>

              {/* Message Input */}
              <div className="p-3 border-t">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 h-10"
                    disabled={sendMessage.isPending}
                  />
                  <Button 
                    onClick={handleSendMessage} 
                    size="icon" 
                    className="h-10 w-10"
                    disabled={sendMessage.isPending || !messageInput.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground p-4">
              <div className="text-center">
                <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p className="font-medium">Select a conversation</p>
                <p className="text-sm">or search for a team to message</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Messages;
