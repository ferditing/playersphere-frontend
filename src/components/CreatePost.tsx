import { User, Image, Video, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";

const CreatePost = () => {
  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
          <User className="h-5 w-5 text-muted-foreground" />
        </div>
        <button className="flex-1 bg-secondary hover:bg-muted text-left rounded-full px-4 py-2.5 text-muted-foreground text-sm transition-colors">
          What's on your mind?
        </button>
      </div>
      
      <div className="border-t border-border mt-3 pt-3">
        <div className="flex items-center justify-around">
          <Button variant="ghost" className="flex-1 gap-2 text-muted-foreground hover:bg-secondary">
            <Video className="h-5 w-5 text-destructive" />
            <span className="hidden sm:inline text-sm font-medium">Live video</span>
          </Button>
          <Button variant="ghost" className="flex-1 gap-2 text-muted-foreground hover:bg-secondary">
            <Image className="h-5 w-5 text-accent" />
            <span className="hidden sm:inline text-sm font-medium">Photo/video</span>
          </Button>
          <Button variant="ghost" className="flex-1 gap-2 text-muted-foreground hover:bg-secondary">
            <Smile className="h-5 w-5 text-yellow-500" />
            <span className="hidden sm:inline text-sm font-medium">Feeling</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
