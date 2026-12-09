import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Navigation,
  CloudRain,
  Thermometer,
  Droplets,
  Sprout,
  Store,
  Truck,
  Wrench,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Globe2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_LOCATION_REGIONS } from '../../data/demoData';
import {
  INDIA_STATES_AND_UTS,
  getDistrictsForState,
  getDistrictMeta,
} from '../../data/indiaLocations';
import { resolveLocationIntelligence } from '../../utils/ecosystemEngines';
import type { LocationScope } from '../../types';

export const LocationIntelligenceView: React.FC = () => {
  const {
    t,
    profile,
    isPermanentDemoFarmerActive,
    updateProfile,
    gpsLocation,
    setGpsLocation,
    refreshWeather,
    setActiveSubModule,
    produceListings,
    allIndiaBuyers,
  } = useApp();

  const [stateVal, setStateVal] = useState(profile.state || 'Maharashtra');
  const [districtVal, setDistrictVal] = useState(profile.district || 'Pune');
  const [talukaVal, setTalukaVal] = useState(profile.taluka || 'Maval');
  const [villageVal, setVillageVal] = useState(profile.village || 'Talegaon Dabhade');
  const [pinCode, setPinCode] = useState(profile.pinCode || '410506');
  const [farmLandmark, setFarmLandmark] = useState(profile.farmLocationNote || '');
  const [discoveryScope, setDiscoveryScope] = useState<LocationScope>('across_india');

  // Explicit farmer confirmation state (never inferred from GPS)
  const [confirmedArea, setConfirmedArea] = useState<number>(profile.totalAreaAcres || 0);
  const [confirmedWater, setConfirmedWater] = useState(profile.waterSource || '');
  const [confirmedIrrigation, setConfirmedIrrigation] = useState(profile.irrigationType || '');
  const [confirmedSoil, setConfirmedSoil] = useState(profile.soilType || '');
  const [detailsConfirmed, setDetailsConfirmed] = useState<boolean>(Boolean(profile.detailsConfirmed));

  const [gpsStatus, setGpsStatus] = useState('');
  const [saveFeedback, setSaveFeedback] = useState('');

  const stateSeed = useMemo(
    () => INDIA_STATES_AND_UTS.find((s) => s.state === stateVal) || INDIA_STATES_AND_UTS[0],
    [stateVal]
  );

  const districts = useMemo(() => getDistrictsForState(stateVal), [stateVal]);

  const talukas = useMemo(() => {
    const demoTalukas = DEMO_LOCATION_REGIONS.filter(
      (r) => r.state === stateVal && r.district === districtVal
    ).map((r) => r.taluka);
    const meta = getDistrictMeta(stateVal, districtVal);
    return Array.from(new Set([...(meta?.talukas || []), ...demoTalukas]));
  }, [stateVal, districtVal]);

  const villages = useMemo(() => {
    const demoVillages = DEMO_LOCATION_REGIONS.filter(
      (r) => r.state === stateVal && r.district === districtVal && r.taluka === talukaVal
    ).map((r) => r.village);
    const meta = getDistrictMeta(stateVal, districtVal);
    return Array.from(new Set([...(meta?.villages || []), ...demoVillages]));
  }, [stateVal, districtVal, talukaVal]);

  const regionIntel = useMemo(
    () => resolveLocationIntelligence(stateVal, districtVal, talukaVal, villageVal),
    [stateVal, districtVal, talukaVal, villageVal]
  );

  const handleStateChange = (nextState: string) => {
    setStateVal(nextState);
    const foundState = INDIA_STATES_AND_UTS.find((s) => s.state === nextState);
    if (foundState) {
      const firstDist = foundState.districts[0];
      const dName = firstDist?.name || nextState;
      const tName = firstDist?.talukas[0] || dName;
      const vName = firstDist?.villages[0] || tName;
      setDistrictVal(dName);
      setTalukaVal(tName);
      setVillageVal(vName);
      setPinCode(`${foundState.pinPrefix}0001`);
      refreshWeather(foundState.lat, foundState.lon, `${vName}, ${nextState}`);
    }
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrictVal(nextDistrict);
    const meta = getDistrictMeta(stateVal, nextDistrict);
    const firstMatch = DEMO_LOCATION_REGIONS.find((r) => r.state === stateVal && r.district === nextDistrict);
    const nextTaluka = meta?.talukas[0] || firstMatch?.taluka || nextDistrict;
    const nextVillage = meta?.villages[0] || firstMatch?.village || nextTaluka;
    setTalukaVal(nextTaluka);
    setVillageVal(nextVillage);
    refreshWeather(
      firstMatch?.lat ?? stateSeed.lat,
      firstMatch?.lon ?? stateSeed.lon,
      `${nextVillage}, ${nextDistrict}`
    );
  };

  const handleTalukaChange = (nextTaluka: string) => {
    setTalukaVal(nextTaluka);
    const firstMatch = DEMO_LOCATION_REGIONS.find(
      (r) => r.state === stateVal && r.district === districtVal && r.taluka === nextTaluka
    );
    if (firstMatch) {
      setVillageVal(firstMatch.village);
      refreshWeather(firstMatch.lat, firstMatch.lon, `${firstMatch.village}, ${districtVal}`);
    }
  };

  const handleVillageChange = (nextVillage: string) => {
    setVillageVal(nextVillage);
    const match = resolveLocationIntelligence(stateVal, districtVal, talukaVal, nextVillage);
    if (match) {
      refreshWeather(match.lat, match.lon, `${nextVillage}, ${districtVal}`);
    }
  };

  const handleDetectGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('Geolocation is not supported in this browser. Please select State, District, Taluka, Village manually.');
      return;
    }
    setGpsStatus('Requesting location permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const acc = Math.round(pos.coords.accuracy);
        setGpsLocation({ lat, lon, accuracyMeters: acc });
        setGpsStatus(`GPS Coordinates captured (${lat}, ${lon}, ±${acc}m). Select nearest village below and confirm land/water details.`);
        refreshWeather(lat, lon, `${villageVal}, ${districtVal}`);
      },
      (err) => {
        setGpsStatus(`GPS permission denied or unavailable (${err.message}). Use manual selection below.`);
      },
      { timeout: 6000 }
    );
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateProfile({
      ...profile,
      state: stateVal,
      district: districtVal,
      taluka: talukaVal,
      village: villageVal,
      pinCode: pinCode.trim(),
      farmLocationNote: farmLandmark.trim(),
      gpsLat: gpsLocation?.lat,
      gpsLon: gpsLocation?.lon,
      totalAreaAcres: confirmedArea,
      waterSource: confirmedWater,
      irrigationType: confirmedIrrigation,
      soilType: confirmedSoil,
      detailsConfirmed,
    });
    setSaveFeedback(
      res.savedAsNew
        ? 'Created a new separate farm profile with these confirmed location & land details (Rajesh Deshmukh permanent demo remains untouched).'
        : 'Location & confirmed farm details saved.'
    );
    setTimeout(() => setSaveFeedback(''), 5000);
  };

  // Land-based personalized advisory strictly grounded in confirmed area/water/soil
  const landRecommendations = useMemo(() => {
    if (!detailsConfirmed || confirmedArea <= 0) {
      return [];
    }
    const tips: string[] = [];
    if (confirmedArea <= 2.5) {
      tips.push(
        `Smallholder Plot (${confirmedArea} acres): High-value intensive horticulture (Onion / Tomato / Shade-Net) with FPO Shared Transport reduces per-quintal logistics cost.`
      );
    } else if (confirmedArea <= 6) {
      tips.push(
        `Medium Holding (${confirmedArea} acres): Split plot rotation (e.g., cash horticulture + Rabi Wheat/Soybean) balances cash flow and soil fertility.`
      );
    } else {
      tips.push(
        `Larger Holding (${confirmedArea} acres): Evaluate SMAM Tractor/Rotavator subsidy and bulk FPO pool contracts for lower per-acre input rates.`
      );
    }

    if (confirmedIrrigation.toLowerCase().includes('drip')) {
      tips.push('Drip Irrigation Confirmed: Eligible for fertigation-grade water-soluble NPK & biofertilizer drenching; saves ~35% water vs flood irrigation.');
    } else if (!confirmedWater.trim()) {
      tips.push('Water Source Pending: Avoid water-intensive crops until borewell/canal capacity is confirmed; prefer drought-hardy pulses or millets.');
    } else {
      tips.push(`Water Source (${confirmedWater}): Consider MahaDBT PMKSY Micro-Irrigation (45%–55% indicative subsidy) to expand irrigated coverage.`);
    }

    if (confirmedSoil.trim()) {
      tips.push(`Soil (${confirmedSoil}): Upload a Soil Health Card report to calibrate exact N-P-K and Organic Carbon doses instead of blanket fertilizer use.`);
    }
    return tips;
  }, [confirmedArea, confirmedIrrigation, confirmedSoil, confirmedWater, detailsConfirmed]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-emerald-400 uppercase tracking-wide">
            <MapPin className="w-3.5 h-3.5" />
            Smart Location &amp; GIS Context
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {t.ecosystem.locationTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Select your State, District, Taluka &amp; Village or capture GPS (with permission) for regional climate, water, soil patterns, and nearby agricultural hubs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDetectGps}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-700 text-white text-xs font-bold hover:bg-slate-800 dark:hover:bg-emerald-600 cursor-pointer"
        >
          <Navigation className="w-4 h-4" />
          <span>{t.ecosystem.detectGps}</span>
        </button>
      </div>

      {/* Strict Anti-Assumption Trust Banner */}
      <div className="flex items-start gap-3 bg-[#FEF3C7]/70 dark:bg-amber-950/50 border border-[#D97706]/30 rounded-xl p-4 text-xs text-[#92400E] dark:text-amber-300">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold">Location Does Not Assume Land Ownership or Water Availability</div>
          <p>
            Regional climate, rainfall, and soil patterns below are clearly labeled <strong>Approximate</strong>. MANDISETU never infers your exact land acres or borewell/canal water availability from GPS alone—always confirm your actual farm details below.
          </p>
        </div>
      </div>

      {gpsStatus && (
        <div className="text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5">
          {gpsStatus}
        </div>
      )}

      {/* India-Wide Location Selector Card (28 States + 8 UTs + PIN Code) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label htmlFor="loc-state" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              State / UT (All 36)
            </label>
            <select
              id="loc-state"
              value={stateVal}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            >
              {INDIA_STATES_AND_UTS.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.state} ({s.type === 'Union Territory' ? 'UT' : s.regionZone})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="loc-district" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              District / City
            </label>
            <select
              id="loc-district"
              value={districts.includes(districtVal) ? districtVal : districts[0] || ''}
              onChange={(e) => handleDistrictChange(e.target.value)}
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
            <label htmlFor="loc-taluka" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Taluka / Block
            </label>
            <input
              id="loc-taluka"
              list="loc-taluka-list"
              type="text"
              value={talukaVal}
              onChange={(e) => handleTalukaChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
            <datalist id="loc-taluka-list">
              {talukas.map((tItem) => (
                <option key={tItem} value={tItem} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="loc-village" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Village / Town
            </label>
            <input
              id="loc-village"
              list="loc-village-list"
              type="text"
              value={villageVal}
              onChange={(e) => handleVillageChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
            <datalist id="loc-village-list">
              {villages.map((v) => (
                <option key={v} value={v} />
              ))}
            </datalist>
          </div>
          <div>
            <label htmlFor="loc-pin" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              PIN Code
            </label>
            <input
              id="loc-pin"
              type="text"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              placeholder="e.g. 410506"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="loc-landmark" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Farm Shivar / Landmark
            </label>
            <input
              id="loc-landmark"
              type="text"
              value={farmLandmark}
              onChange={(e) => setFarmLandmark(e.target.value)}
              placeholder="e.g. Near Canal Gate 3"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
        </div>

        {/* India-Wide Discovery Scope Toggle */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Globe2 className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
            <span>Discovery Scope:</span>
          </div>
          <div className="inline-flex flex-wrap gap-1.5">
            {(
              [
                { id: 'nearby' as LocationScope, label: 'Nearby' },
                { id: 'within_state' as LocationScope, label: 'Within State' },
                { id: 'across_india' as LocationScope, label: 'Across India' },
              ]
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setDiscoveryScope(sc.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  discoveryScope === sc.id
                    ? 'bg-[#15803D] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            Matching Buyers:{' '}
            <strong>
              {
                allIndiaBuyers.filter((b) =>
                  discoveryScope === 'nearby'
                    ? b.district === districtVal
                    : discoveryScope === 'within_state'
                    ? b.state === stateVal
                    : true
                ).length
              }
            </strong>{' '}
            · Produce Lots:{' '}
            <strong>
              {
                produceListings.filter((l) =>
                  discoveryScope === 'nearby'
                    ? l.district === districtVal
                    : discoveryScope === 'within_state'
                    ? l.state === stateVal
                    : true
                ).length
              }
            </strong>
          </div>
        </div>
      </div>

      {/* Approximate Geographical & Environmental Analysis */}
      {regionIntel ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Regional Environmental Analysis · {villageVal}, {talukaVal}, {districtVal}
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded bg-[#FEF3C7] dark:bg-amber-950 text-[#92400E] dark:text-amber-300">
              Approximate Regional Reference
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#15803D] dark:text-emerald-400">
                <CloudRain className="w-4 h-4" />
                <span>Approximate Rainfall</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{regionIntel.approxAnnualRainfallMm}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{regionIntel.historicalRainfallPattern}</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#D97706] dark:text-amber-400">
                <Thermometer className="w-4 h-4" />
                <span>Climate &amp; Temperature</span>
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{regionIntel.localClimateZone}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{regionIntel.typicalTempRangeC}</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-400">
                <Droplets className="w-4 h-4" />
                <span>Nearby Water Basins</span>
              </div>
              <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-1 list-disc list-inside">
                {regionIntel.nearbyWaterResources.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <Sprout className="w-4 h-4" />
                <span>Regional Soil Map (Approx.)</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{regionIntel.regionalSoilPattern}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Store className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                <span>Nearby Agricultural Markets &amp; Stores</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                {regionIntel.nearbyMarkets.map((m) => (
                  <div key={m}>• {m}</div>
                ))}
                {regionIntel.nearbyFertilizerStores.map((s) => (
                  <div key={s} className="text-[#166534] dark:text-emerald-400">• {s}</div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Wrench className="w-4 h-4 text-[#D97706] dark:text-amber-400" />
                <span>Nearby Equipment Providers</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                {regionIntel.nearbyEquipmentProviders.map((eq) => (
                  <div key={eq}>• {eq}</div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Truck className="w-4 h-4 text-sky-700 dark:text-sky-400" />
                <span>Available Transport Services</span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                {regionIntel.availableTransportServices.map((tr) => (
                  <div key={tr}>• {tr}</div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">{regionIntel.disclaimer}</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-sm text-slate-600 dark:text-slate-400">
          No cached regional GIS node matched for this exact village; choose one of the Maharashtra talukas above or confirm your farm&apos;s soil &amp; water details directly below.
        </div>
      )}

      {/* Confirmation Gate & Land-Based Personalized Recommendations */}
      <form
        onSubmit={handleConfirmSave}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.ecosystem.confirmFarmDetails}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {isPermanentDemoFarmerActive
                ? 'Note: Rajesh Deshmukh permanent demo remains untouched; saving custom edits creates a separate farm profile copy.'
                : `Updating confirmed land & water facts for ${profile.fullName}.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSubModule('register_farmer')}
            className="text-xs font-bold text-[#15803D] dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Open Full New Farmer Registration →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="conf-area" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Confirmed Land Area (Acres)
            </label>
            <input
              id="conf-area"
              type="number"
              step={0.1}
              min={0}
              value={confirmedArea}
              onChange={(e) => setConfirmedArea(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="conf-water" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Confirmed Water Source
            </label>
            <input
              id="conf-water"
              type="text"
              value={confirmedWater}
              onChange={(e) => setConfirmedWater(e.target.value)}
              placeholder="e.g. Borewell + Canal / Rainfed only"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
          <div>
            <label htmlFor="conf-irr" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Irrigation System
            </label>
            <input
              id="conf-irr"
              type="text"
              value={confirmedIrrigation}
              onChange={(e) => setConfirmedIrrigation(e.target.value)}
              placeholder="Drip / Sprinkler / Flood / None"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
          <div>
            <label htmlFor="conf-soil" className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
              Field Soil Type
            </label>
            <input
              id="conf-soil"
              type="text"
              value={confirmedSoil}
              onChange={(e) => setConfirmedSoil(e.target.value)}
              placeholder="Black Cotton / Red Loamy"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={detailsConfirmed}
            onChange={(e) => setDetailsConfirmed(e.target.checked)}
            className="rounded border-slate-300 text-[#15803D]"
          />
          <span>
            I confirm these land area, water source, and soil details are accurate for generating personalized farm recommendations.
          </span>
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold hover:bg-[#166534] cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save &amp; Unlock Land-Based Recommendations</span>
          </button>
          {saveFeedback && (
            <span className="text-xs font-semibold text-[#166534] dark:text-emerald-400">{saveFeedback}</span>
          )}
        </div>
      </form>

      {/* Land-Based Personalized Recommendations */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          Land-Based Personalized Recommendations
        </h2>
        {landRecommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {landRecommendations.map((tip) => (
              <div
                key={tip}
                className="p-3.5 rounded-xl bg-[#DCFCE7]/40 dark:bg-emerald-950/40 border border-[#15803D]/20 text-xs text-slate-800 dark:text-slate-200"
              >
                {tip}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-[#92400E] dark:text-amber-300 bg-[#FEF3C7]/60 dark:bg-amber-950/40 rounded-xl p-3.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Check &ldquo;I confirm these land area, water source, and soil details&rdquo; and enter your acreage above to view land-based crop, irrigation &amp; equipment recommendations.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
