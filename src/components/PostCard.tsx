import { useState } from "react";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MoreHorizontal, 
  ThumbsUp,
  X,
  Globe,
  BadgeCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PostCardProps {
  authorName: string;
  authorRole?: string;
  authorTeam?: string;
  isVerified?: boolean;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  shares?: number;
  timeAgo: string;
}

const PostCard = ({
  authorName,
  authorRole,
  authorTeam,
  isVerified = false,
  content,
  image,
  likes,
  comments,
  shares = 0,
  timeAgo,
}: PostCardProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(likes);

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-semibold">
              {authorName.split(' ').map(n => n[0]).join('')}
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-foreground text-sm">{authorName}</span>
              {isVerified && (
                <BadgeCheck className="h-4 w-4 text-primary fill-primary" />
              )}
              {authorTeam && (
                <span className="text-muted-foreground text-sm">· Follow</span>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>{timeAgo}</span>
              <span>·</span>
              <Globe className="h-3 w-3" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <X className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="px-3 pb-2">
        <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        {authorRole && (
          <span className="text-xs text-muted-foreground mt-1 block">
            {authorRole} {authorTeam && `• ${authorTeam}`}
          </span>
        )}
      </div>

      {/* Image */}
      {image && (
        <div className="relative">
          <img
            src={image}
            alt="Post content"
            className="w-full object-cover max-h-[500px]"
          />
        </div>
      )}

      {/* Reactions Count */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex items-center gap-1">
          <div className="flex -space-x-1">
            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
              <ThumbsUp className="h-3 w-3 text-primary-foreground" />
            </div>
            <div className="w-5 h-5 rounded-full bg-destructive flex items-center justify-center">
              <Heart className="h-3 w-3 text-destructive-foreground fill-destructive-foreground" />
            </div>
          </div>
          <span className="text-sm text-muted-foreground ml-1">{likeCount.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{comments} comments</span>
          {shares > 0 && <span>{shares} shares</span>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-around px-2 py-1">
        <Button
          variant="ghost"
          onClick={handleLike}
          className={cn(
            "flex-1 gap-2",
            isLiked && "text-primary"
          )}
        >
          <ThumbsUp className={cn("h-5 w-5", isLiked && "fill-current")} />
          <span className="font-semibold text-sm">Like</span>
        </Button>
        <Button variant="ghost" className="flex-1 gap-2">
          <MessageCircle className="h-5 w-5" />
          <span className="font-semibold text-sm">Comment</span>
        </Button>
        <Button variant="ghost" className="flex-1 gap-2">
          <Share2 className="h-5 w-5" />
          <span className="font-semibold text-sm">Share</span>
        </Button>
      </div>
    </div>
  );
};

export default PostCard;
