import { Search, MoreHorizontal, Video, Edit, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const sponsoredItems = [
  {
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=200&h=200&fit=crop",
    title: "Pro Football Training",
    description: "Level up your game",
    link: "protraining.com"
  },
  {
    image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&h=200&fit=crop", 
    title: "Football Gear Store",
    description: "Premium equipment",
    link: "gearstore.com"
  }
];

const contacts = [
  { name: "Marcus Rodriguez", online: true },
  { name: "Ahmed Salah", online: true },
  { name: "James Okonkwo", online: false },
  { name: "Carlos Mendes", online: true },
  { name: "David Osei", online: false },
  { name: "Emmanuel Nkosi", online: true },
  { name: "Luis Garcia", online: false },
  { name: "Peter Schmidt", online: true },
];

const RightSidebar = () => {
  return (
    <aside className="hidden xl:block w-[280px] fixed right-0 top-14 bottom-0 overflow-y-auto p-4">
      {/* Sponsored */}
      <div className="mb-4">
        <h3 className="text-muted-foreground font-semibold text-sm mb-3">Sponsored</h3>
        <div className="space-y-3">
          {sponsoredItems.map((item, index) => (
            <div key={index} className="flex gap-3 cursor-pointer hover:bg-secondary rounded-lg p-2 -mx-2">
              <img
                src={item.image}
                alt={item.title}
                className="w-32 h-32 rounded-lg object-cover"
              />
              <div className="flex-1">
                <h4 className="font-medium text-foreground text-sm">{item.title}</h4>
                <p className="text-xs text-muted-foreground">{item.description}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.link}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border my-4" />

      {/* Contacts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-muted-foreground font-semibold text-sm">Contacts</h3>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Video className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Search className="h-4 w-4 text-muted-foreground" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </div>
        <div className="space-y-1">
          {contacts.map((contact, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary cursor-pointer"
            >
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <span className="text-primary-foreground text-xs font-semibold">
                    {contact.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                {contact.online && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-accent border-2 border-card" />
                )}
              </div>
              <span className="font-medium text-foreground text-sm">{contact.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Popup Placeholder */}
      <div className="fixed bottom-4 right-4">
        <Button size="icon" className="w-12 h-12 rounded-full bg-primary shadow-lg">
          <Edit className="h-5 w-5" />
        </Button>
      </div>
    </aside>
  );
};

export default RightSidebar;
