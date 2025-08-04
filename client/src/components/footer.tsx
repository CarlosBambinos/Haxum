export default function Footer() {
  return (
    <footer className="bg-dark-grey border-t border-medium-grey mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-copper rounded flex items-center justify-center">
              <i className="fas fa-building text-white text-xs"></i>
            </div>
            <span className="text-copper font-semibold">InvestFlow</span>
            <span className="text-gray-400">© 2024</span>
          </div>
          <div className="flex items-center space-x-6 text-sm text-gray-400">
            <a href="#" className="hover:text-copper transition-colors">Support</a>
            <a href="#" className="hover:text-copper transition-colors">Documentation</a>
            <a href="#" className="hover:text-copper transition-colors">Confidentialité</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
