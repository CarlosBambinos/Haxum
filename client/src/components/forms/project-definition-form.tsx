import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import InfoTooltip from "@/components/ui/info-tooltip";

interface ProjectDefinitionFormProps {
  data: any;
  onChange: (data: any) => void;
}

export default function ProjectDefinitionForm({ data, onChange }: ProjectDefinitionFormProps) {
  const [formData, setFormData] = useState({
    propertyType: data.propertyType || "",
    propertyPrice: data.propertyPrice || "",
    location: data.location || "",
    surface: data.surface || "",
    description: data.description || "",
  });

  const updateData = (updates: any) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    onChange(newData);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-home text-copper mr-2"></i>
            Caractéristiques du Bien
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="propertyType" className="text-gray-300 flex items-center">
                Type de bien
                <InfoTooltip content="Sélectionnez le type de bien immobilier que vous souhaitez acquérir. Le type influence les conditions de financement et les frais associés." />
              </Label>
              <Select value={formData.propertyType} onValueChange={(value) => updateData({ propertyType: value })}>
                <SelectTrigger className="bg-dark-grey border-gray-600 text-white">
                  <SelectValue placeholder="Choisir le type de bien" />
                </SelectTrigger>
                <SelectContent className="bg-dark-grey border-gray-600">
                  <SelectItem value="appartement">Appartement</SelectItem>
                  <SelectItem value="maison">Maison</SelectItem>
                  <SelectItem value="terrain">Terrain</SelectItem>
                  <SelectItem value="immeuble">Immeuble de rapport</SelectItem>
                  <SelectItem value="local-commercial">Local commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="propertyPrice" className="text-gray-300 flex items-center">
                Prix du bien (€)
                <InfoTooltip content="Prix d'achat souhaité ou estimé du bien immobilier. Ce montant doit être cohérent avec votre capacité d'emprunt et votre apport personnel." />
              </Label>
              <Input
                id="propertyPrice"
                type="number"
                value={formData.propertyPrice}
                onChange={(e) => updateData({ propertyPrice: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="250000"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location" className="text-gray-300 flex items-center">
                Localisation
                <InfoTooltip content="Ville ou quartier ciblé pour votre achat. La localisation influence la valorisation du bien et les conditions bancaires selon la zone géographique." />
              </Label>
              <Input
                id="location"
                type="text"
                value={formData.location}
                onChange={(e) => updateData({ location: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="Paris 15ème, Lyon Part-Dieu..."
              />
            </div>

            <div>
              <Label htmlFor="surface" className="text-gray-300 flex items-center">
                Surface (m²)
                <InfoTooltip content="Surface habitable ou utile du bien. Cette information permet d'évaluer le prix au m² et la cohérence de votre projet avec le marché local." />
              </Label>
              <Input
                id="surface"
                type="number"
                value={formData.surface}
                onChange={(e) => updateData({ surface: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="75"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description" className="text-gray-300 flex items-center">
              Description du projet
              <InfoTooltip content="Décrivez votre projet immobilier : usage prévu (résidence principale, investissement locatif), travaux envisagés, contraintes particulières. Ces informations aident les banques à mieux comprendre votre projet." />
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateData({ description: e.target.value })}
              className="bg-dark-grey border-gray-600 text-white min-h-[100px]"
              placeholder="Acquisition d'une résidence principale, quelques travaux de rafraîchissement prévus..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Budget Analysis */}
      <Card className="bg-dark-grey border-copper">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-chart-line text-copper mr-2"></i>
            Analyse Budgétaire
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-copper mb-1">
                {formData.propertyPrice ? Number(formData.propertyPrice).toLocaleString('fr-FR', {
                  style: 'currency',
                  currency: 'EUR',
                  maximumFractionDigits: 0
                }) : '0 €'}
              </div>
              <div className="text-sm text-gray-300">Prix du bien</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-warning mb-1">
                {formData.propertyPrice && formData.surface ? 
                  Math.round(Number(formData.propertyPrice) / Number(formData.surface)).toLocaleString('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                    maximumFractionDigits: 0
                  }) : '0 €'}
              </div>
              <div className="text-sm text-gray-300">Prix au m²</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-success mb-1">
                {formData.propertyPrice ? 
                  Math.round(Number(formData.propertyPrice) * 0.08).toLocaleString('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                    maximumFractionDigits: 0
                  }) : '0 €'}
              </div>
              <div className="text-sm text-gray-300">Frais estimés</div>
              <div className="text-xs text-gray-400">(8% du prix)</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}