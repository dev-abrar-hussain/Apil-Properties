export type Step =
  | "project-details"
  | "room-selection"
  | "style-grade"
  | "ai-generation"
  | "design-result"
  | "estimate-summary"
  | "catalog-furniture"
  | "catalog-materials"
  | "estimate-proposal"
  | "contact"
  | "tracking";

export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  grade: string;
  style?: string;
  qty?: number;
}

export interface WizardState {
  projectType: string;
  location: string;
  sizeSqft: number;
  projectName: string;
  selectedRooms: string[];
  style: string;
  grade: string;
  selectedFurniture: CatalogItem[];
  selectedMaterials: CatalogItem[];
  aiImageIndex: number;
  contactInfo: {
    fullName: string;
    phone: string;
    email: string;
    timeframe: string;
    message: string;
  };
}

export interface StepProps {
  formData: WizardState;
  onChange: (update: Partial<WizardState>) => void;
  onNext: () => void;
  onBack: () => void;
}

export function calculateCosts(formData: WizardState) {
  const sqft = formData.sizeSqft || 1200;
  
  // Base rates per sqft depending on Grade
  let rateSqft = 750; // Grade B default
  if (formData.grade === "grade-c") rateSqft = 400;
  if (formData.grade === "grade-a") rateSqft = 1200;
  
  const baseCost = sqft * rateSqft;
  
  // Base breakdown
  const baseFurniture = baseCost * 0.41;
  const baseMaterials = baseCost * 0.26;
  const baseLabor = baseCost * 0.17;
  const baseMEP = baseCost * 0.12;
  const baseOther = baseCost * 0.04;

  // Add catalog selections
  const selectedFurnitureCost = formData.selectedFurniture.reduce(
    (sum, item) => sum + item.price * (item.qty || 1),
    0
  );
  
  // Material selections:
  // Flooring covers the sizeSqft
  // Walls cover a fraction of the sqft (e.g. sqft * 0.3)
  const selectedMaterialsCost = formData.selectedMaterials.reduce(
    (sum, item) => {
      if (item.category.toLowerCase() === "flooring") {
        return sum + item.price * sqft;
      }
      if (item.category.toLowerCase() === "walls" || item.category.toLowerCase() === "wall panels") {
        return sum + item.price * (sqft * 0.3);
      }
      return sum + item.price * (item.qty || 1);
    },
    0
  );

  const totalFurniture = baseFurniture + selectedFurnitureCost;
  const totalMaterials = baseMaterials + selectedMaterialsCost;
  const totalLabor = baseLabor + (selectedMaterialsCost * 0.2) + (selectedFurnitureCost * 0.05);
  const totalMEP = baseMEP;
  const totalOther = baseOther;

  const total = totalFurniture + totalMaterials + totalLabor + totalMEP + totalOther;

  return {
    furniture: Math.round(totalFurniture),
    materials: Math.round(totalMaterials),
    labor: Math.round(totalLabor),
    mep: Math.round(totalMEP),
    other: Math.round(totalOther),
    total: Math.round(total),
  };
}
