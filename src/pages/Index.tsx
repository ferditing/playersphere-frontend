import Header from "@/components/Header";
import LiveScoresTicker from "@/components/LiveScoresTicker";
import HeroSection from "@/components/HeroSection";
import MainFeed from "@/components/MainFeed";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Spacer for fixed header */}
      <div className="h-16" />
      
      {/* Live Scores Ticker */}
      <LiveScoresTicker />
      
      {/* Hero Section */}
      <HeroSection />
      
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Feed - 2/3 width */}
          <div className="lg:col-span-2">
            <MainFeed />
          </div>
          
          {/* Sidebar - 1/3 width */}
          <div className="hidden lg:block">
            <Sidebar />
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
