import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Save, UserPlus, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { calculateProfileCompletion } from '../../utils/mandiMath';
import { INITIAL_DEMO_FARMER, DEMO_LOCATION_REGIONS } from '../../data/demoData';
import { INDIA_STATES_AND_UTS, getDistrictsForState } from '../../data/indiaLocations';
import type { FarmerProfile, Language } from '../../types';

const EMPTY_FARMER_TEMPLATE: Omit<FarmerProfile, 'uid' | 'id' | 'isDemoProfile'> = {
  fullName: '',
  mobile: '',
  email: '',
  state: 'Maharashtra',
  district: 'Pune',
  taluka: 'Khed',
  village: 'Chakan',
  pinCode: '',
  preferredLanguage: 'mr',
  farmLocationNote: '',
  detailsConfirmed: false,
  totalAreaAcres: 0,
  ownershipType: 'Owner',
  surveyGatNumber: '',
  sevenTwelveInfo: '',
  eightAInfo: '',
  irrigationType: '',
  soilType: '',
  waterSource: '',
  currentCrops: [],
  previousCrops: [],
  season: 'Rabi',
  cultivationAreaAcres: 0,
  expectedProductionQuintals: 0,
  expectedHarvestDate: '',
  hasTractor: false,
  hasWaterPump: false,
  hasDrip: false,
  hasSprinkler: false,
  hasGreenhouse: false,
  hasPolyhouse: false,
  otherEquipment: '',
  fpoMembership: '',
};

export const FarmerProfileOnboarding: React.FC<{ startInRegisterMode?: boolean }> = ({
  startInRegisterMode = false,
}) => {
  const {
    t,
    profile,
    activeFarmerId,
    registeredFarmers,
    isPermanentDemoFarmerActive,
    switchActiveFarmer,
    registerNewFarmer,
    updateProfile,
    setLanguage,
    setActiveSubModule,
  } = useApp();

  const [mode, setMode] = useState<'edit' | 'register'>(startInRegisterMode ? 'register' : 'edit');
  const [form, setForm] = useState<FarmerProfile>(
    startInRegisterMode ? { ...EMPTY_FARMER_TEMPLATE, uid: 'new_farmer' } : profile
  );
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [savedBanner, setSavedBanner] = useState('');

  useEffect(() => {
    if (startInRegisterMode) {
      setMode('register');
      setForm({ ...EMPTY_FARMER_TEMPLATE, uid: 'new_farmer' });
      setStep(1);
    } else if (mode === 'edit') {
      setForm(profile);
    }
  }, [startInRegisterMode, profile, mode]);

  const completion = useMemo(() => calculateProfileCompletion(form), [form]);

  const districts = useMemo(
    () => getDistrictsForState(form.state || 'Maharashtra'),
    [form.state]
  );
  const talukas = useMemo(
    () =>
      Array.from(
        new Set(
          DEMO_LOCATION_REGIONS.filter((r) => r.district === form.district).map((r) => r.taluka)
        )
      ),
    [form.district]
  );

  const handleSwitchToRegister = () => {
    setMode('register');
    setForm({ ...EMPTY_FARMER_TEMPLATE, uid: 'new_farmer' });
    setStep(1);
    setSavedBanner('');
  };

  const handleSwitchToProfile = (farmerId: string) => {
    switchActiveFarmer(farmerId);
    setMode('edit');
    setSavedBanner('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register') {
      if (!form.fullName.trim()) return;
      const created = await registerNewFarmer({
        ...form,
        detailsConfirmed: Boolean(form.detailsConfirmed || form.totalAreaAcres > 0),
      });
      setLanguage(created.preferredLanguage);
      setMode('edit');
      setSavedBanner(
        `Registered new farmer "${created.fullName}" separately! Rajesh Deshmukh's permanent demo profile was NOT modified.`
      );
      setActiveSubModule('profile');
    } else {
      const res = await updateProfile(form);
      setLanguage(form.preferredLanguage);
      setSavedBanner(
        res.savedAsNew
          ? 'Rajesh Deshmukh permanent demo is protected. Your edits were saved as a separate farmer profile!'
          : 'Farmer profile saved and synced to your workspace.'
      );
    }
    setTimeout(() => setSavedBanner(''), 5000);
  };

  const toggleCrop = (crop: string) => {
    setForm((prev) => {
      const exists = prev.currentCrops.includes(crop);
      return {
        ...prev,
        currentCrops: exists ? prev.currentCrops.filter((c) => c !== crop) : [...prev.currentCrops, crop],
      };
    });
  };

  const sections = [
    { id: 1 as const, label: '01. Personal & Location' },
    { id: 2 as const, label: '02. Land, Soil & Water' },
    { id: 3 as const, label: '03. Crop Details' },
    { id: 4 as const, label: '04. Equipment & Facilities' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {mode === 'register' ? t.ecosystem.recentFarmerReg : t.nav.profile}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {mode === 'register'
              ? 'Fresh farmer registration & onboarding workflow. Stored independently without overwriting the permanent Rajesh Deshmukh demo.'
              : 'Keep your digital farming identity updated for personalized market, seasonal, soil, and scheme recommendations.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {mode !== 'register' && (
            <button
              type="button"
              onClick={handleSwitchToRegister}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold hover:bg-[#B45309] cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t.ecosystem.recentFarmerReg}</span>
            </button>
          )}
          <div className="min-w-[170px] space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>{t.dashboard.profileCompletion}</span>
              <span className="text-[#15803D] dark:text-emerald-400 tabular-nums">{completion.percentage}%</span>
            </div>
            <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#15803D] dark:bg-emerald-500 transition-all duration-300"
                style={{ width: `${completion.percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Authorized Profile Switcher (Preserving Rajesh Deshmukh) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
            <Users className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
            <span>{t.ecosystem.profileSwitcher}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#166534] dark:text-emerald-300 bg-[#DCFCE7] dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t.ecosystem.demoProfilePermanent}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSwitchToProfile(INITIAL_DEMO_FARMER.uid)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
              mode === 'edit' && activeFarmerId === INITIAL_DEMO_FARMER.uid
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            राजेश देशमुख (Permanent Demo)
          </button>

          {registeredFarmers.map((rf) => {
            const rfId = rf.id || rf.uid;
            const active = mode === 'edit' && activeFarmerId === rfId;
            return (
              <button
                key={rfId}
                type="button"
                onClick={() => handleSwitchToProfile(rfId)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#15803D] border-[#15803D] text-white'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                {rf.fullName} ({rf.village})
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleSwitchToRegister}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
              mode === 'register'
                ? 'bg-[#D97706] border-[#D97706] text-white'
                : 'bg-[#FEF3C7]/60 dark:bg-amber-950/40 border-[#D97706]/30 text-[#92400E] dark:text-amber-300'
            }`}
          >
            + {t.ecosystem.recentFarmerReg}
          </button>
        </div>
      </div>

      {isPermanentDemoFarmerActive && mode === 'edit' && (
        <div className="bg-[#FEF3C7]/70 dark:bg-amber-950/40 border border-[#D97706]/30 rounded-xl p-3.5 text-xs text-[#92400E] dark:text-amber-300">
          <strong>Rajesh Deshmukh Presentation Lock:</strong> Viewing his exact permanent demonstration record (4.5 acres, Talegaon Dabhade, Onion/Pomegranate). Saving changes here will automatically create a separate profile copy so Rajesh Deshmukh&apos;s demo stays intact.
        </div>
      )}

      {savedBanner && (
        <div className="flex items-center gap-2 bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#15803D]/30 text-[#166534] dark:text-emerald-300 rounded-xl p-3.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Onboarding Section Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              step === s.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6"
      >
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fp-name" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Full Name *
              </label>
              <input
                id="fp-name"
                type="text"
                required
                placeholder="e.g. Sunita Patil"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fp-mobile" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Mobile Number *
              </label>
              <input
                id="fp-mobile"
                type="tel"
                required
                placeholder="10-digit mobile"
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fp-email" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Email (optional — alerts require separate consent)
              </label>
              <input
                id="fp-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fp-lang" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Preferred Language
              </label>
              <select
                id="fp-lang"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value as Language })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              >
                <option value="mr">मराठी (Marathi)</option>
                <option value="hi">हिंदी (Hindi)</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label htmlFor="fp-state" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                State / UT *
              </label>
              <select
                id="fp-state"
                value={form.state}
                onChange={(e) => {
                  const nextState = e.target.value;
                  const stateDist = getDistrictsForState(nextState);
                  setForm({ ...form, state: nextState, district: stateDist[0] || nextState });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              >
                {INDIA_STATES_AND_UTS.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fp-district" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                District *
              </label>
              <select
                id="fp-district"
                value={districts.includes(form.district) ? form.district : districts[0] || ''}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="fp-taluka" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Taluka *
              </label>
              <input
                id="fp-taluka"
                list="taluka-suggestions"
                type="text"
                required
                value={form.taluka}
                onChange={(e) => setForm({ ...form, taluka: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
              <datalist id="taluka-suggestions">
                {talukas.map((tk) => (
                  <option key={tk} value={tk} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="fp-village" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Village / PIN Code *
              </label>
              <div className="flex gap-2">
                <input
                  id="fp-village"
                  type="text"
                  required
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                />
                <input
                  aria-label="PIN Code"
                  type="text"
                  maxLength={6}
                  placeholder="PIN"
                  value={form.pinCode || ''}
                  onChange={(e) => setForm({ ...form, pinCode: e.target.value })}
                  className="w-24 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fp-area" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Total Land Area (Acres)
              </label>
              <input
                id="fp-area"
                type="number"
                step={0.1}
                min={0}
                value={form.totalAreaAcres}
                onChange={(e) => setForm({ ...form, totalAreaAcres: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="fp-owner" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Ownership Type
              </label>
              <select
                id="fp-owner"
                value={form.ownershipType}
                onChange={(e) => setForm({ ...form, ownershipType: e.target.value as FarmerProfile['ownershipType'] })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              >
                <option value="Owner">Sole Owner (स्वतःची जमीन)</option>
                <option value="Joint">Joint Khata (सामाईक)</option>
                <option value="Leased">Leased / Contract (करारावर)</option>
              </select>
            </div>
            <div>
              <label htmlFor="fp-gat" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Survey / Gat Number
              </label>
              <input
                id="fp-gat"
                type="text"
                value={form.surveyGatNumber}
                onChange={(e) => setForm({ ...form, surveyGatNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fp-soil" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Soil Type
              </label>
              <input
                id="fp-soil"
                type="text"
                value={form.soilType}
                onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fp-irr" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Irrigation Facilities
              </label>
              <input
                id="fp-irr"
                type="text"
                value={form.irrigationType}
                onChange={(e) => setForm({ ...form, irrigationType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div>
              <label htmlFor="fp-water" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Water Sources
              </label>
              <input
                id="fp-water"
                type="text"
                value={form.waterSource}
                onChange={(e) => setForm({ ...form, waterSource: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="fp-712" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                7/12 Utara Information
              </label>
              <textarea
                id="fp-712"
                rows={2}
                value={form.sevenTwelveInfo}
                onChange={(e) => setForm({ ...form, sevenTwelveInfo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="fp-8a" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                8A Utara Information
              </label>
              <textarea
                id="fp-8a"
                rows={2}
                value={form.eightAInfo}
                onChange={(e) => setForm({ ...form, eightAInfo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Current Crops</span>
              <div className="flex flex-wrap gap-2">
                {['Onion', 'Tomato', 'Soybean', 'Wheat', 'Pomegranate', 'Sugarcane', 'Cotton'].map((c) => {
                  const active = form.currentCrops.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCrop(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#DCFCE7] dark:bg-emerald-950 border-[#15803D] text-[#166534] dark:text-emerald-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fp-prev" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Previous Crops (comma separated)
                </label>
                <input
                  id="fp-prev"
                  type="text"
                  value={form.previousCrops.join(', ')}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      previousCrops: e.target.value
                        .split(',')
                        .map((x) => x.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                />
              </div>
              <div>
                <label htmlFor="fp-season" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Crop Season
                </label>
                <select
                  id="fp-season"
                  value={form.season}
                  onChange={(e) => setForm({ ...form, season: e.target.value as FarmerProfile['season'] })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                >
                  <option value="Rabi">Rabi</option>
                  <option value="Kharif">Kharif</option>
                  <option value="Zaid">Zaid (Summer)</option>
                  <option value="Annual">Annual / Orchard</option>
                </select>
              </div>
              <div>
                <label htmlFor="fp-cult" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Cultivation Area (Acres)
                </label>
                <input
                  id="fp-cult"
                  type="number"
                  step={0.1}
                  min={0}
                  value={form.cultivationAreaAcres}
                  onChange={(e) => setForm({ ...form, cultivationAreaAcres: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="fp-prod" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Expected Production (Quintals)
                </label>
                <input
                  id="fp-prod"
                  type="number"
                  min={0}
                  value={form.expectedProductionQuintals}
                  onChange={(e) => setForm({ ...form, expectedProductionQuintals: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="fp-hdate" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Expected Harvest Date
                </label>
                <input
                  id="fp-hdate"
                  type="date"
                  value={form.expectedHarvestDate}
                  onChange={(e) => setForm({ ...form, expectedHarvestDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
              Available Farming Facilities
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { key: 'hasTractor', label: 'Tractor' },
                { key: 'hasWaterPump', label: 'Water Pump' },
                { key: 'hasDrip', label: 'Drip Irrigation' },
                { key: 'hasSprinkler', label: 'Sprinkler' },
                { key: 'hasGreenhouse', label: 'Greenhouse' },
                { key: 'hasPolyhouse', label: 'Polyhouse' },
              ].map((fac) => (
                <label
                  key={fac.key}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(form[fac.key as keyof FarmerProfile])}
                    onChange={(e) => setForm({ ...form, [fac.key]: e.target.checked })}
                    className="rounded border-slate-300 text-[#15803D]"
                  />
                  <span>{fac.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fp-equip" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Other Agricultural Equipment
                </label>
                <input
                  id="fp-equip"
                  type="text"
                  value={form.otherEquipment}
                  onChange={(e) => setForm({ ...form, otherEquipment: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                />
              </div>
              <div>
                <label htmlFor="fp-fpo" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  FPO Membership
                </label>
                <input
                  id="fp-fpo"
                  type="text"
                  value={form.fpoMembership}
                  onChange={(e) => setForm({ ...form, fpoMembership: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {completion.missingFields.length > 0
              ? `Missing: ${completion.missingFields.join(', ')}`
              : 'All core profile sections completed.'}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-bold hover:bg-[#166534] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>
              {mode === 'register'
                ? 'Save New Farmer Profile'
                : isPermanentDemoFarmerActive
                  ? 'Save as Separate Custom Copy'
                  : t.common.save}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
