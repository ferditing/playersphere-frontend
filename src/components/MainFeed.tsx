import { Flame, Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import PlayerPostCard from "./PlayerPostCard";
import LiveMatchCard from "./LiveMatchCard";

const playerPosts = [
  {
    playerName: "Marcus Rodriguez",
    playerPosition: "Striker",
    playerTeam: "FC Thunder",
    postContent: "What an incredible match today! 2 goals and a win. The team spirit was unreal. Thank you to all the fans who came out to support us! 🔥⚽ #MatchDay #FCThunder",
    postImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=450&fit=crop",
    likes: 2456,
    comments: 189,
    timeAgo: "2 hours ago",
  },
  {
    playerName: "Ahmed Salah",
    playerPosition: "Midfielder",
    playerTeam: "United Stars",
    postContent: "Early morning training session completed. Working hard for the upcoming derby. Let's go! 💪",
    likes: 1823,
    comments: 94,
    timeAgo: "4 hours ago",
  },
  {
    playerName: "James Okonkwo",
    playerPosition: "Defender",
    playerTeam: "Metro FC",
    postContent: "Honored to receive the Player of the Month award. None of this would be possible without my teammates and coaching staff. More to come! 🏆",
    postImage: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&h=450&fit=crop",
    likes: 3102,
    comments: 267,
    timeAgo: "6 hours ago",
  },
];

const liveMatches = [
  {
    homeTeam: "FC Thunder",
    awayTeam: "City Wolves",
    homeScore: 2,
    awayScore: 1,
    minute: 67,
    venue: "Thunder Arena",
    viewers: 2341,
    events: [
      { minute: 23, type: "goal" as const, player: "M. Rodriguez", team: "home" as const },
      { minute: 45, type: "yellow" as const, player: "J. Smith", team: "away" as const },
      { minute: 56, type: "goal" as const, player: "M. Rodriguez", team: "home" as const },
      { minute: 62, type: "goal" as const, player: "K. Davis", team: "away" as const },
    ],
  },
  {
    homeTeam: "United Stars",
    awayTeam: "Metro FC",
    homeScore: 0,
    awayScore: 0,
    minute: 23,
    venue: "Stars Stadium",
    viewers: 1567,
    events: [],
  },
];

const MainFeed = () => {
  return (
    <div className="space-y-6">
      {/* Feed Tabs */}
      <div className="flex items-center gap-2 p-1 rounded-lg bg-secondary/50 w-fit">
        <Button variant="hero" size="sm" className="rounded-md">
          <Flame className="h-4 w-4 mr-1" />
          For You
        </Button>
        <Button variant="ghost" size="sm" className="rounded-md">
          <Clock className="h-4 w-4 mr-1" />
          Latest
        </Button>
        <Button variant="ghost" size="sm" className="rounded-md">
          <TrendingUp className="h-4 w-4 mr-1" />
          Trending
        </Button>
      </div>

      {/* Live Matches Section */}
      <div>
        <h2 className="font-display text-2xl text-foreground mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-live animate-pulse" />
          Live Now
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {liveMatches.map((match, index) => (
            <LiveMatchCard key={index} {...match} />
          ))}
        </div>
      </div>

      {/* Player Posts */}
      <div>
        <h2 className="font-display text-2xl text-foreground mb-4">Player Updates</h2>
        <div className="space-y-4">
          {playerPosts.map((post, index) => (
            <PlayerPostCard key={index} {...post} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MainFeed;
