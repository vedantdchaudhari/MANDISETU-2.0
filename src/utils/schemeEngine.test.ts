import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSchemeEligibility } from './schemeEngine';
import type { FarmDocument, FarmerProfile, GovernmentScheme } from '../types';

const baseProfile: FarmerProfile = {
  uid: 'f1',
  fullName: 'Rajesh Patil',
  mobile: '9876543210',
  email: 'rajesh@example.com',
  state: 'Maharashtra',
  district: 'Pune',
  taluka: 'Maval',
  village: 'Talegaon Dabhade',
  preferredLanguage: 'mr',
  totalAreaAcres: 4.5,
  ownershipType: 'Owner',
  surveyGatNumber: 'Gat 142',
  sevenTwelveInfo: '7/12 Khata 412',
  eightAInfo: '8A Holding 4.5 Acres',
  irrigationType: 'Drip',
  soilType: 'Medium Black',
  waterSource: 'Borewell',
  currentCrops: ['Onion', 'Pomegranate'],
  previousCrops: ['Soybean'],
  season: 'Rabi',
  cultivationAreaAcres: 4,
  expectedProductionQuintals: 120,
  expectedHarvestDate: '2027-02-20',
  hasTractor: false,
  hasWaterPump: true,
  hasDrip: true,
  hasSprinkler: false,
  hasGreenhouse: false,
  hasPolyhouse: false,
  otherEquipment: '',
  fpoMembership: 'Indrayani FPO',
};

const sampleScheme: GovernmentScheme = {
  id: 'pmksy',
  name: 'PMKSY Per Drop More Crop (MahaDBT)',
  department: 'Dept. of Agriculture, Maharashtra',
  purpose: 'Micro-irrigation subsidy',
  eligibilitySummary: 'Farmers with valid land record and water source',
  potentialBenefits: '45% to 55% indicative subsidy on drip/sprinkler',
  requiredDocuments: ['7/12 Utara', '8A Utara'],
  applicationProcess: 'Apply via MahaDBT Farmer Portal',
  officialLink: 'https://mahadbt.maharashtra.gov.in',
  source: 'MahaDBT Farmer Portal',
  lastVerifiedDate: '2026-11-15',
  rules: {
    maxLandAcres: 12.35,
    requiresDripEligible: true,
    requiredDocCategories: ['7_12_utara', '8a_utara'],
  },
};

test('evaluateSchemeEligibility returns potentially_eligible when profile & docs match', () => {
  const docs: FarmDocument[] = [
    {
      id: 'd1',
      ownerId: 'f1',
      category: '7_12_utara',
      title: '7/12 Extract',
      fileName: '7_12.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 120000,
      uploadStatus: 'uploaded_unverified',
      notes: '',
      uploadedAt: '2026-12-01',
    },
    {
      id: 'd2',
      ownerId: 'f1',
      category: '8a_utara',
      title: '8A Extract',
      fileName: '8a.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 98000,
      uploadStatus: 'uploaded_unverified',
      notes: '',
      uploadedAt: '2026-12-01',
    },
  ];
  const res = evaluateSchemeEligibility(sampleScheme, baseProfile, docs);
  assert.equal(res.status, 'potentially_eligible');
  assert.equal(res.missingRequirements.length, 0);
});

test('evaluateSchemeEligibility returns more_info_required when required document is missing', () => {
  const res = evaluateSchemeEligibility(sampleScheme, baseProfile, []);
  assert.equal(res.status, 'more_info_required');
  assert.ok(res.missingRequirements.length >= 2);
});

test('evaluateSchemeEligibility returns conditions_not_met when land exceeds cap', () => {
  const bigFarm = { ...baseProfile, totalAreaAcres: 20 };
  const res = evaluateSchemeEligibility(sampleScheme, bigFarm, []);
  assert.equal(res.status, 'conditions_not_met');
});
