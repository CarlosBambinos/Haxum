import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-primary-black text-white">
      {/* Header */}
      <header className="bg-dark-grey border-b border-medium-grey">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-copper rounded-lg flex items-center justify-center">
                <i className="fas fa-building text-white text-sm"></i>
              </div>
              <span className="text-xl font-semibold text-white">InvestFlow</span>
            </div>
            <Button 
              onClick={() => window.location.href = "/api/login"}
              className="bg-copper hover:bg-light-copper text-white"
            >
              Se connecter
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Votre Pipeline d'Investissement
            <span className="block text-copper">Immobilier Simplifié</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Guidez votre investissement immobilier étape par étape avec notre plateforme complète. 
            De l'analyse de capacité d'emprunt jusqu'à la signature finale.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="bg-copper hover:bg-light-copper text-white px-8 py-4 text-lg"
          >
            Commencer votre projet
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-20">
          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-copper rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-calculator text-white text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Calcul de Capacité</h3>
              <p className="text-gray-300">
                Déterminez précisément votre budget d'investissement avec nos calculateurs avancés.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-copper rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-tasks text-white text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Pipeline Structuré</h3>
              <p className="text-gray-300">
                Suivez un processus éprouvé en 11 étapes pour réussir votre investissement.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-copper rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-chart-line text-white text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Analyse de Rentabilité</h3>
              <p className="text-gray-300">
                Évaluez la rentabilité de vos investissements avec des outils professionnels.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-copper rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-university text-white text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Suivi Bancaire</h3>
              <p className="text-gray-300">
                Gérez vos démarches avec plusieurs banques et comparez les offres.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-copper rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-file-alt text-white text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Gestion Documents</h3>
              <p className="text-gray-300">
                Centralisez tous vos documents et générez automatiquement les rapports.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-copper rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-handshake text-white text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Aide à la Négociation</h3>
              <p className="text-gray-300">
                Obtenez des données de marché et des conseils pour négocier au meilleur prix.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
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
    </div>
  );
}
