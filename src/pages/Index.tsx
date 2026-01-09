import Header from "@/components/Header";
import LeftSidebar from "@/components/LeftSidebar";
import RightSidebar from "@/components/RightSidebar";
import MainFeed from "@/components/MainFeed";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Spacer for fixed header */}
      <div className="h-14 md:h-14" />
      {/* Extra spacer for mobile nav */}
      <div className="h-12 md:h-0" />
      
      {/* Main Layout */}
      <div className="flex">
        {/* Left Sidebar */}
        <LeftSidebar />
        
        {/* Main Content */}
        <main className="flex-1 lg:ml-[280px] xl:mr-[280px] px-4 py-4">
          <MainFeed />
        </main>
        
        {/* Right Sidebar */}
        <RightSidebar />
      </div>
    </div>
  );
};

export default Index;
