import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PlayerPostCardProps {
  playerName: string;
  playerPosition: string;
  playerTeam: string;
  isVerified?: boolean;
  postContent: string;
  postImage?: string;
  likes: number;
  comments: number;
  timeAgo: string;
  playerAvatar?: string;
}

const PlayerPostCard = ({
  playerName,
  playerPosition,
  playerTeam,
  isVerified = true,
  postContent,
  postImage,
  likes,
  comments,
  timeAgo,
}: PlayerPostCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  return (
    <div className="gradient-card rounded-xl border border-border overflow-hidden shadow-card animate-slide-in">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center ring-2 ring-primary/30">
            <span className="font-bold text-primary-foreground">
              {playerName.split(" ").map(n => n[0]).join("")}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <h4 className="font-semibold text-foreground">{playerName}</h4>
              {isVerified && (
                <CheckCircle className="h-4 w-4 text-primary fill-primary" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {playerPosition} • {playerTeam}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-5 w-5" />
        </Button>
      </div>

      {/* Image */}
      {postImage && (
        <div className="aspect-video relative overflow-hidden bg-secondary">
          <img
            src={postImage}
            alt="Post content"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        <p className="text-foreground leading-relaxed">{postContent}</p>
        <span className="text-xs text-muted-foreground mt-2 block">{timeAgo}</span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            className={cn(
              "gap-2",
              isLiked && "text-destructive"
            )}
          >
            <Heart className={cn("h-5 w-5", isLiked && "fill-current")} />
            <span className="text-sm">{likeCount.toLocaleString()}</span>
          </Button>
          <Button variant="ghost" size="sm" className="gap-2">
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm">{comments}</span>
          </Button>
          <Button variant="ghost" size="sm">
            <Share2 className="h-5 w-5" />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsSaved(!isSaved)}
          className={cn(isSaved && "text-gold")}
        >
          <Bookmark className={cn("h-5 w-5", isSaved && "fill-current")} />
        </Button>
      </div>
    </div>
  );
};

export default PlayerPostCard;
