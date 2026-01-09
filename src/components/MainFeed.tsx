import CreatePost from "./CreatePost";
import Stories from "./Stories";
import PostCard from "./PostCard";

const posts = [
  {
    authorName: "Mr Mbilimbili",
    isVerified: true,
    content: "Goodmorning, mmesalimiwa na mama T😁😁",
    timeAgo: "7 January at 08:37",
    likes: 1234,
    comments: 89,
    shares: 23,
  },
  {
    authorName: "Marcus Rodriguez",
    authorRole: "Striker",
    authorTeam: "FC Thunder",
    isVerified: true,
    content: "What an incredible match today! 2 goals and a win. The team spirit was unreal. Thank you to all the fans who came out to support us! 🔥⚽ #MatchDay #FCThunder",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&h=450&fit=crop",
    timeAgo: "2 hours ago",
    likes: 2456,
    comments: 189,
    shares: 45,
  },
  {
    authorName: "Vickie Merugirl",
    isVerified: true,
    content: "Meru Babes ❤️💄❤️",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&h=600&fit=crop",
    timeAgo: "3d",
    likes: 3521,
    comments: 267,
    shares: 12,
  },
  {
    authorName: "Ahmed Salah",
    authorRole: "Midfielder",
    authorTeam: "United Stars",
    isVerified: true,
    content: "Early morning training session completed. Working hard for the upcoming derby. Let's go! 💪\n\n#TrainingDay #NeverStop",
    timeAgo: "4 hours ago",
    likes: 1823,
    comments: 94,
    shares: 8,
  },
  {
    authorName: "James Okonkwo",
    authorRole: "Defender",
    authorTeam: "Metro FC",
    isVerified: true,
    content: "Honored to receive the Player of the Month award. None of this would be possible without my teammates and coaching staff. More to come! 🏆",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&h=450&fit=crop",
    timeAgo: "6 hours ago",
    likes: 3102,
    comments: 267,
    shares: 56,
  },
];

const MainFeed = () => {
  return (
    <div className="max-w-[590px] mx-auto space-y-4 pb-8">
      {/* Stories */}
      <Stories />
      
      {/* Create Post */}
      <CreatePost />
      
      {/* Posts */}
      <div className="space-y-4">
        {posts.map((post, index) => (
          <PostCard key={index} {...post} />
        ))}
      </div>
    </div>
  );
};

export default MainFeed;
