import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="bg-dark-grey border-b border-medium-grey sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-copper rounded-lg flex items-center justify-center">
                <i className="fas fa-building text-white text-sm"></i>
              </div>
              <span className="text-xl font-semibold text-white">InvestFlow</span>
            </div>
            <nav className="hidden md:flex space-x-6">
              <a href="/" className="text-copper hover:text-light-copper transition-colors">Dashboard</a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors">Mes Projets</a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors">Documents</a>
            </nav>
          </div>
          
          {/* User Profile */}
          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-300 hover:text-white transition-colors">
              <i className="fas fa-bell"></i>
              <span className="sr-only">Notifications</span>
            </button>
            <div className="flex items-center space-x-2">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-copper flex items-center justify-center">
                  <i className="fas fa-user text-white text-sm"></i>
                </div>
              )}
              <span className="text-sm font-medium text-white hidden sm:block">
                {user?.firstName || user?.email || "Utilisateur"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.href = "/api/logout"}
                className="text-gray-300 hover:text-white"
              >
                <i className="fas fa-sign-out-alt"></i>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
