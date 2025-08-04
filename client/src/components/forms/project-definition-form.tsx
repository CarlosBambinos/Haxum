import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

interface ProjectDefinitionFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function ProjectDefinitionForm({ data, onChange }: ProjectDefinitionFormProps) {
  const [formData, setFormData] = useState({
    investmentReason: data.investmentReason || "",
    propertyType: data.propertyType || "",
    minSurface: data.minSurface || "",
    maxSurface: data.maxSurface || "",
    rooms: data.rooms || "",
    location: data.location || "",
    maxBudget: data.maxBudget || "",
    propertyCondition: data.propertyCondition || "",
    criteria: data.criteria || [],
    loanType: data.loanType || "",
    loanDuration: data.loanDuration || "",
    withDelay: data.withDelay || false,
    insurance: data.insurance || "",
    ...data,
  });

  const updateData = (updates: any) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    onChange(newData);
  };

  const toggleCriteria = (criterion: string) => {
    const criteria = formData.criteria || [];
    const updated = criteria.includes(criterion)
      ? criteria.filter((c: string) => c !== criterion)
      : [...criteria, criterion];
    updateData({ criteria: updated });
  };

  const criteriaOptions = [
    "Parking/Garage",
    "Terrasse/Balcon",
    "Cave/Cellier",
    "Ascenseur",
    "Étage élevé",
    "Rez-de-chaussée",
    "Proche transports",
    "Proche commerces",
    "Quartier calme",
    "Vue dégagée",
  ];

  return (
    <div className="space-y-6">
      {/* Investment Reason */}
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-bullseye text-copper mr-2"></i>
            Raison de l'Achat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select 
            value={formData.investmentReason} 
            onValueChange={(value) => updateData({ investmentReason: value })}
          >
            <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
              <SelectValue placeholder="Sélectionnez votre objectif" />
            </SelectTrigger>
            <SelectContent className="bg-dark-grey border-gray-600">
              <SelectItem value="rental-furnished">Investissement locatif meublé</SelectItem>
              <SelectItem value="rental-unfurnished">Investissement locatif nu</SelectItem>
              <SelectItem value="primary-residence">Résidence principale</SelectItem>
              <SelectItem value="secondary-residence">Résidence secondaire</SelectItem>
              <SelectItem value="tax-reduction">Défiscalisation (Pinel, etc.)</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Property Criteria */}
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-home text-copper mr-2"></i>
            Critères du Bien
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="propertyType" className="text-gray-300">
                Type de bien
              </Label>
              <Select 
                value={formData.propertyType} 
                onValueChange={(value) => updateData({ propertyType: value })}
              >
                <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
                  <SelectValue placeholder="Appartement ou maison" />
                </SelectTrigger>
                <SelectContent className="bg-dark-grey border-gray-600">
                  <SelectItem value="apartment">Appartement</SelectItem>
                  <SelectItem value="house">Maison</SelectItem>
                  <SelectItem value="studio">Studio</SelectItem>
                  <SelectItem value="loft">Loft</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="rooms" className="text-gray-300">
                Nombre de pièces
              </Label>
              <Select 
                value={formData.rooms} 
                onValueChange={(value) => updateData({ rooms: value })}
              >
                <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
                  <SelectValue placeholder="1, 2, 3..." />
                </SelectTrigger>
                <SelectContent className="bg-dark-grey border-gray-600">
                  <SelectItem value="1">1 pièce</SelectItem>
                  <SelectItem value="2">2 pièces</SelectItem>
                  <SelectItem value="3">3 pièces</SelectItem>
                  <SelectItem value="4">4 pièces</SelectItem>
                  <SelectItem value="5+">5 pièces et +</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minSurface" className="text-gray-300">
                Surface minimale (m²)
              </Label>
              <Input
                id="minSurface"
                type="number"
                value={formData.minSurface}
                onChange={(e) => updateData({ minSurface: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="50"
              />
            </div>
            
            <div>
              <Label htmlFor="maxSurface" className="text-gray-300">
                Surface maximale (m²)
              </Label>
              <Input
                id="maxSurface"
                type="number"
                value={formData.maxSurface}
                onChange={(e) => updateData({ maxSurface: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="80"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="location" className="text-gray-300">
              Localisation souhaitée
            </Label>
            <Input
              id="location"
              type="text"
              value={formData.location}
              onChange={(e) => updateData({ location: e.target.value })}
              className="bg-dark-grey border-gray-600 text-white"
              placeholder="Lyon 6ème, Paris 11ème..."
            />
          </div>

          <div>
            <Label htmlFor="maxBudget" className="text-gray-300">
              Budget maximum (€)
            </Label>
            <Input
              id="maxBudget"
              type="number"
              value={formData.maxBudget}
              onChange={(e) => updateData({ maxBudget: e.target.value })}
              className="bg-dark-grey border-gray-600 text-white"
              placeholder="300000"
            />
          </div>

          <div>
            <Label htmlFor="propertyCondition" className="text-gray-300">
              État du bien
            </Label>
            <Select 
              value={formData.propertyCondition} 
              onValueChange={(value) => updateData({ propertyCondition: value })}
            >
              <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
                <SelectValue placeholder="Neuf, à rénover..." />
              </SelectTrigger>
              <SelectContent className="bg-dark-grey border-gray-600">
                <SelectItem value="new">Neuf</SelectItem>
                <SelectItem value="recent">Récent (moins de 10 ans)</SelectItem>
                <SelectItem value="good">Bon état</SelectItem>
                <SelectItem value="renovation">À rénover</SelectItem>
                <SelectItem value="major-work">Gros travaux</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-gray-300 block mb-3">
              Critères spécifiques
            </Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {criteriaOptions.map((criterion) => (
                <div key={criterion} className="flex items-center space-x-2">
                  <Checkbox
                    id={criterion}
                    checked={(formData.criteria || []).includes(criterion)}
                    onCheckedChange={() => toggleCriteria(criterion)}
                    className="border-gray-600 data-[state=checked]:bg-copper data-[state=checked]:border-copper"
                  />
                  <Label htmlFor={criterion} className="text-sm text-gray-300">
                    {criterion}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Banking Strategy */}
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-university text-copper mr-2"></i>
            Stratégie Bancaire
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="loanType" className="text-gray-300">
                Type de prêt
              </Label>
              <Select 
                value={formData.loanType} 
                onValueChange={(value) => updateData({ loanType: value })}
              >
                <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
                  <SelectValue placeholder="Amortissable, in fine..." />
                </SelectTrigger>
                <SelectContent className="bg-dark-grey border-gray-600">
                  <SelectItem value="amortizable">Prêt amortissable</SelectItem>
                  <SelectItem value="in-fine">Prêt in fine</SelectItem>
                  <SelectItem value="mixed">Prêt mixte</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="loanDuration" className="text-gray-300">
                Durée souhaitée (années)
              </Label>
              <Input
                id="loanDuration"
                type="number"
                value={formData.loanDuration}
                onChange={(e) => updateData({ loanDuration: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="25"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="withDelay"
              checked={formData.withDelay}
              onCheckedChange={(checked) => updateData({ withDelay: checked })}
              className="border-gray-600 data-[state=checked]:bg-copper data-[state=checked]:border-copper"
            />
            <Label htmlFor="withDelay" className="text-gray-300">
              Avec différé de remboursement
            </Label>
          </div>

          <div>
            <Label htmlFor="insurance" className="text-gray-300">
              Assurance emprunteur préférée
            </Label>
            <Select 
              value={formData.insurance} 
              onValueChange={(value) => updateData({ insurance: value })}
            >
              <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
                <SelectValue placeholder="Banque, externe..." />
              </SelectTrigger>
              <SelectContent className="bg-dark-grey border-gray-600">
                <SelectItem value="bank">Assurance de la banque</SelectItem>
                <SelectItem value="external">Assurance externe</SelectItem>
                <SelectItem value="compare">Comparer les deux</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="bg-dark-grey border-copper">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-clipboard-check text-copper mr-2"></i>
            Résumé du Projet
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Objectif:</span>
              <span className="ml-2 text-white">{formData.investmentReason || "Non défini"}</span>
            </div>
            <div>
              <span className="text-gray-400">Type:</span>
              <span className="ml-2 text-white">{formData.propertyType || "Non défini"}</span>
            </div>
            <div>
              <span className="text-gray-400">Surface:</span>
              <span className="ml-2 text-white">
                {formData.minSurface && formData.maxSurface 
                  ? `${formData.minSurface}-${formData.maxSurface}m²`
                  : "Non définie"
                }
              </span>
            </div>
            <div>
              <span className="text-gray-400">Localisation:</span>
              <span className="ml-2 text-white">{formData.location || "Non définie"}</span>
            </div>
            <div>
              <span className="text-gray-400">Budget max:</span>
              <span className="ml-2 text-copper font-mono">
                {formData.maxBudget 
                  ? `${parseInt(formData.maxBudget).toLocaleString('fr-FR')}€`
                  : "Non défini"
                }
              </span>
            </div>
            <div>
              <span className="text-gray-400">Financement:</span>
              <span className="ml-2 text-white">
                {formData.loanType || "Non défini"}
                {formData.loanDuration && ` sur ${formData.loanDuration} ans`}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
