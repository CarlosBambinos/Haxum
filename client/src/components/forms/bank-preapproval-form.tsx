import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import InfoTooltip from "@/components/ui/info-tooltip";
import type { Bank } from "@shared/schema";

interface BankPreapprovalFormProps {
  data: any;
  onChange: (data: any) => void;
  projectId?: string;
}

export default function BankPreapprovalForm({ data, onChange, projectId }: BankPreapprovalFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddBankOpen, setIsAddBankOpen] = useState(false);
  const [newBank, setNewBank] = useState({
    bankName: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
    status: "pending",
    notes: "",
    contactDate: "",
  });

  // Fetch banks for this project
  const { data: banks = [], isLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "banks"],
    enabled: !!projectId,
    retry: false,
  });

  const banksArray = Array.isArray(banks) ? banks : [];

  // Add bank mutation
  const addBankMutation = useMutation({
    mutationFn: async (bankData: any) => {
      await apiRequest("POST", `/api/projects/${projectId}/banks`, bankData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "banks"] });
      setIsAddBankOpen(false);
      setNewBank({
        bankName: "",
        contactPerson: "",
        contactEmail: "",
        contactPhone: "",
        status: "pending",
        notes: "",
        contactDate: "",
      });
      toast({
        title: "Banque ajoutée",
        description: "La banque a été ajoutée avec succès à votre projet.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la banque.",
        variant: "destructive",
      });
    },
  });

  const handleAddBank = () => {
    if (!newBank.bankName.trim()) {
      toast({
        title: "Erreur",
        description: "Le nom de la banque est obligatoire.",
        variant: "destructive",
      });
      return;
    }

    addBankMutation.mutate(newBank);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "text-success";
      case "rejected": return "text-error";
      case "pending": return "text-warning";
      case "contacted": return "text-copper";
      default: return "text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return "fas fa-check-circle";
      case "rejected": return "fas fa-times-circle";
      case "pending": return "fas fa-clock";
      case "contacted": return "fas fa-phone";
      default: return "fas fa-question-circle";
    }
  };

  return (
    <div className="space-y-6">
      {/* Banks List */}
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center">
              <i className="fas fa-university text-copper mr-2"></i>
              Dossiers Bancaires
            </CardTitle>
            <Dialog open={isAddBankOpen} onOpenChange={setIsAddBankOpen}>
              <DialogTrigger asChild>
                <Button className="bg-copper hover:bg-light-copper text-white">
                  <i className="fas fa-plus mr-2"></i>
                  Ajouter une banque
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-medium-grey border-gray-600 text-white">
                <DialogHeader>
                  <DialogTitle className="text-white">Ajouter une nouvelle banque</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="bankName" className="text-gray-300 flex items-center">
                      Nom de la banque
                      <InfoTooltip content="Nom de l'établissement bancaire contacté pour votre projet immobilier." />
                    </Label>
                    <Input
                      id="bankName"
                      value={newBank.bankName}
                      onChange={(e) => setNewBank({ ...newBank, bankName: e.target.value })}
                      className="bg-dark-grey border-gray-600 text-white"
                      placeholder="BNP Paribas, Crédit Agricole..."
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactPerson" className="text-gray-300 flex items-center">
                        Conseiller bancaire
                        <InfoTooltip content="Nom du conseiller bancaire qui suit votre dossier immobilier." />
                      </Label>
                      <Input
                        id="contactPerson"
                        value={newBank.contactPerson}
                        onChange={(e) => setNewBank({ ...newBank, contactPerson: e.target.value })}
                        className="bg-dark-grey border-gray-600 text-white"
                        placeholder="Jean Dupont"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="contactEmail" className="text-gray-300 flex items-center">
                        Email
                        <InfoTooltip content="Adresse email du conseiller pour le suivi de votre dossier." />
                      </Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={newBank.contactEmail}
                        onChange={(e) => setNewBank({ ...newBank, contactEmail: e.target.value })}
                        className="bg-dark-grey border-gray-600 text-white"
                        placeholder="conseiller@banque.fr"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactPhone" className="text-gray-300 flex items-center">
                        Téléphone
                        <InfoTooltip content="Numéro de téléphone direct du conseiller bancaire." />
                      </Label>
                      <Input
                        id="contactPhone"
                        value={newBank.contactPhone}
                        onChange={(e) => setNewBank({ ...newBank, contactPhone: e.target.value })}
                        className="bg-dark-grey border-gray-600 text-white"
                        placeholder="01 23 45 67 89"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="contactDate" className="text-gray-300 flex items-center">
                        Date de contact
                        <InfoTooltip content="Date du premier contact ou du rendez-vous avec la banque." />
                      </Label>
                      <Input
                        id="contactDate"
                        type="date"
                        value={newBank.contactDate}
                        onChange={(e) => setNewBank({ ...newBank, contactDate: e.target.value })}
                        className="bg-dark-grey border-gray-600 text-white"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="notes" className="text-gray-300 flex items-center">
                      Notes
                      <InfoTooltip content="Notes personnelles sur les échanges avec la banque, conditions proposées, documents demandés, etc." />
                    </Label>
                    <Textarea
                      id="notes"
                      value={newBank.notes}
                      onChange={(e) => setNewBank({ ...newBank, notes: e.target.value })}
                      className="bg-dark-grey border-gray-600 text-white"
                      placeholder="Conditions proposées, documents requis..."
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsAddBankOpen(false)}
                      className="border-gray-600 text-gray-300"
                    >
                      Annuler
                    </Button>
                    <Button
                      onClick={handleAddBank}
                      disabled={addBankMutation.isPending}
                      className="bg-copper hover:bg-light-copper text-white"
                    >
                      {addBankMutation.isPending ? "Ajout..." : "Ajouter"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <i className="fas fa-spinner fa-spin text-copper text-xl mb-2"></i>
              <p className="text-gray-300">Chargement des banques...</p>
            </div>
          ) : banksArray.length === 0 ? (
            <div className="text-center py-8">
              <i className="fas fa-university text-gray-400 text-3xl mb-4"></i>
              <p className="text-gray-300 mb-2">Aucune banque contactée</p>
              <p className="text-gray-400 text-sm">Ajoutez vos contacts bancaires pour suivre vos démarches</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {banksArray.map((bank: Bank) => (
                <Card key={bank.id} className="bg-dark-grey border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-medium text-white">{bank.name}</h4>
                      <span className={`text-sm ${getStatusColor(bank.status)}`}>
                        <i className={`${getStatusIcon(bank.status)} mr-1`}></i>
                        {bank.status === "pending" && "En attente"}
                        {bank.status === "contacted" && "Contacté"}
                        {bank.status === "approved" && "Approuvé"}
                        {bank.status === "rejected" && "Refusé"}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-300 mb-1">
                      <i className="fas fa-calendar mr-2"></i>
                      {bank.contactDate ? new Date(bank.contactDate).toLocaleDateString('fr-FR') : 'Date non renseignée'}
                    </div>
                    
                    {bank.notes && (
                      <div className="text-xs text-gray-400 bg-medium-grey p-2 rounded">
                        {bank.notes}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Progress Summary */}
      <Card className="bg-dark-grey border-copper">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-chart-pie text-copper mr-2"></i>
            Suivi des Démarches
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {banksArray.length}
              </div>
              <div className="text-sm text-gray-300">Banques contactées</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-warning mb-1">
                {banksArray.filter((bank: Bank) => bank.status === "pending").length}
              </div>
              <div className="text-sm text-gray-300">En attente</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-success mb-1">
                {banksArray.filter((bank: Bank) => bank.status === "approved").length}
              </div>
              <div className="text-sm text-gray-300">Approuvés</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-error mb-1">
                {banksArray.filter((bank: Bank) => bank.status === "rejected").length}
              </div>
              <div className="text-sm text-gray-300">Refusés</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}