import { Plus, User } from "lucide-react";

const stories = [
  {
    id: 1,
    name: "Marcus R.",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=200&h=300&fit=crop",
    hasNew: true,
  },
  {
    id: 2,
    name: "Ahmed S.",
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=300&fit=crop",
    hasNew: true,
  },
  {
    id: 3,
    name: "James O.",
    image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&h=300&fit=crop",
    hasNew: false,
  },
  {
    id: 4,
    name: "Carlos M.",
    image: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=200&h=300&fit=crop",
    hasNew: true,
  },
];

const Stories = () => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {/* Create Story */}
      <div className="story-card bg-card border border-border flex-shrink-0">
        <div className="absolute inset-0 bg-secondary">
          <div className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-secondary to-muted flex items-center justify-center">
            <User className="h-12 w-12 text-muted-foreground" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-card flex flex-col items-center justify-center border-t border-border">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center -mt-6 border-4 border-card">
            <Plus className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xs font-semibold text-foreground mt-2">Create story</span>
        </div>
      </div>

      {/* Stories */}
      {stories.map((story) => (
        <div key={story.id} className="story-card flex-shrink-0">
          <img
            src={story.image}
            alt={story.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Avatar */}
          <div className={`absolute top-3 left-3 w-10 h-10 rounded-full border-4 ${story.hasNew ? 'border-primary' : 'border-muted-foreground'} overflow-hidden`}>
            <div className="w-full h-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="text-primary-foreground text-xs font-semibold">
                {story.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
          </div>

          {/* Name */}
          <span className="absolute bottom-3 left-3 right-3 text-xs font-semibold text-white">
            {story.name}
          </span>
        </div>
      ))}
    </div>
  );
};

export default Stories;
