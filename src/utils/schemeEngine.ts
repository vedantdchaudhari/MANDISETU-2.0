import type { FarmDocument, FarmerProfile, GovernmentScheme } from '../types';

export type EligibilityStatus =
  | 'potentially_eligible'
  | 'more_info_required'
  | 'conditions_not_met';

export interface SchemeEvaluationResult {
  schemeId: string;
  status: EligibilityStatus;
  matchedReasons: string[];
  missingRequirements: string[];
}

export function evaluateSchemeEligibility(
  scheme: GovernmentScheme,
  profile: FarmerProfile,
  documents: FarmDocument[]
): SchemeEvaluationResult {
  const matchedReasons: string[] = [];
  const missingRequirements: string[] = [];
  let conditionFailed = false;

  const land = profile.totalAreaAcres;
  if (land <= 0) {
    missingRequirements.push('Total land area in acres');
  } else {
    if (scheme.rules.maxLandAcres !== undefined && land > scheme.rules.maxLandAcres) {
      conditionFailed = true;
      missingRequirements.push(`Land holding exceeds ${scheme.rules.maxLandAcres} acres limit`);
    } else if (scheme.rules.minLandAcres !== undefined && land < scheme.rules.minLandAcres) {
      conditionFailed = true;
      missingRequirements.push(`Minimum ${scheme.rules.minLandAcres} acres required`);
    } else {
      matchedReasons.push(`Land holding (${land} acres) fits scheme criteria`);
    }
  }

  if (scheme.rules.requiresDripEligible) {
    if (profile.waterSource.trim().length === 0) {
      missingRequirements.push('Water source details for micro-irrigation');
    } else {
      matchedReasons.push(`Water source recorded (${profile.waterSource})`);
    }
  }

  if (scheme.rules.targetCrops && scheme.rules.targetCrops.length > 0) {
    const normalizedCrops = profile.currentCrops.map((c) => c.toLowerCase());
    const hasMatch = scheme.rules.targetCrops.some((target) =>
      normalizedCrops.some((c) => c.includes(target.toLowerCase()))
    );
    if (normalizedCrops.length === 0) {
      missingRequirements.push('Current crop details');
    } else if (hasMatch) {
      matchedReasons.push('Current crop aligns with scheme focus');
    } else {
      conditionFailed = true;
      missingRequirements.push(`Targeted for crops: ${scheme.rules.targetCrops.join(', ')}`);
    }
  }

  if (scheme.rules.requiredDocCategories && scheme.rules.requiredDocCategories.length > 0) {
    const uploadedCats = new Set(documents.map((d) => d.category));
    for (const reqCat of scheme.rules.requiredDocCategories) {
      if (uploadedCats.has(reqCat)) {
        matchedReasons.push(`Document uploaded: ${reqCat.replace('_', '/')}`);
      } else {
        missingRequirements.push(`Upload document: ${reqCat.replace('_', '/')}`);
      }
    }
  }

  let status: EligibilityStatus = 'potentially_eligible';
  if (conditionFailed) {
    status = 'conditions_not_met';
  } else if (missingRequirements.length > 0) {
    status = 'more_info_required';
  }

  return {
    schemeId: scheme.id,
    status,
    matchedReasons,
    missingRequirements,
  };
}
