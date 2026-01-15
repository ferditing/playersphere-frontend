import { useState } from 'react';
import { Send, ArrowLeft, Search, MapPin, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useTeams } from '@/hooks/useTeams';
import { getCountyNames } from '@/data/kenyaLocations';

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
  teamName: string;
  location: string;
  lastMessage: string;
  unread: number;
  avatar: string;
}

const Messages = () => {
  const { coach } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [countyFilter, setCountyFilter] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch all teams for finding coaches to message
  const { data: allTeams } = useTeams({ county: countyFilter || undefined });

  const [messages, setMessages] = useState<Message[]>([
    { id: '1', content: 'Hello! Are you interested in a friendly match next Saturday?', sender: 'other', timestamp: new Date(), senderName: 'Coach Mike' },
    { id: '2', content: 'Yes! That sounds great. What time works for you?', sender: 'me', timestamp: new Date() },
    { id: '3', content: 'How about 2 PM at Central Stadium?', sender: 'other', timestamp: new Date(), senderName: 'Coach Mike' },
  ]);

  // Mock conversations - in real app these would come from database
  const conversations: Conversation[] = [
    { id: '1', name: 'Coach Mike', teamName: 'Eagles FC', location: 'Nairobi', lastMessage: 'How about 2 PM at Central Stadium?', unread: 2, avatar: 'CM' },
    { id: '2', name: 'Coach Sarah', teamName: 'Lions United', location: 'Mombasa', lastMessage: 'Thanks for the match!', unread: 0, avatar: 'CS' },
    { id: '3', name: 'Coach David', teamName: 'Thunder FC', location: 'Kisumu', lastMessage: 'We accept the challenge!', unread: 1, avatar: 'CD' },
  ];

  // Filter conversations by search and county
  const filteredConversations = conversations.filter(conv => {
    const matchesSearch = searchTerm === '' || 
      conv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.teamName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCounty = countyFilter === '' || conv.location === countyFilter;
    return matchesSearch && matchesCounty;
  });

  // Teams to start new conversations with
  const teamsToMessage = allTeams?.filter(team => 
    team.coach_id !== coach?.id && 
    (searchTerm === '' || team.name.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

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
      <div className="h-[calc(100vh-10rem)] bg-card rounded-xl border overflow-hidden flex">
        {/* Conversations List */}
        <div className={`w-full md:w-80 border-r flex flex-col ${selectedConversation ? 'hidden md:flex' : 'flex'}`}>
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
            {/* Existing Conversations */}
            {filteredConversations.length > 0 && (
              <div className="py-2">
                <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Recent</p>
                {filteredConversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`w-full p-3 flex items-center gap-3 hover:bg-muted/50 transition-colors border-b ${
                      selectedConversation === conv.id ? 'bg-primary/5' : ''
                    }`}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {conv.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm truncate">{conv.name}</p>
                        {conv.unread > 0 && (
                          <span className="bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{conv.teamName} • {conv.location}</p>
                      <p className="text-xs text-muted-foreground truncate">{conv.lastMessage}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Teams to start new conversation */}
            {searchTerm && teamsToMessage.length > 0 && (
              <div className="py-2">
                <p className="px-3 py-1 text-xs font-medium text-muted-foreground">Teams</p>
                {teamsToMessage.slice(0, 5).map((team) => (
                  <button
                    key={team.id}
                    onClick={() => {
                      // Start new conversation
                      setSelectedConversation(`team-${team.id}`);
                    }}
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
          </ScrollArea>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${selectedConversation ? 'flex' : 'hidden md:flex'}`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-3 border-b flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden h-8 w-8"
                  onClick={() => setSelectedConversation(null)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {conversations.find(c => c.id === selectedConversation)?.avatar || 'T'}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">
                    {conversations.find(c => c.id === selectedConversation)?.name || 'New Conversation'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {conversations.find(c => c.id === selectedConversation)?.teamName}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                          msg.sender === 'me'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="text-sm">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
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
                  />
                  <Button onClick={handleSendMessage} size="icon" className="h-10 w-10">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground p-4">
              <div className="text-center">
                <p className="text-sm">Select a conversation or search for a team to message</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Messages;
