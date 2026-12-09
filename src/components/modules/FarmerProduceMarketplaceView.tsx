import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  EyeOff,
  Lock,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  Send,
  ShieldAlert,
  Sprout,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DEMO_CROPS_CRATES_IMG,
  DEMO_PRODUCE_IMG,
  DEMO_WAREHOUSE_IMG,
  getCropPhoto,
} from '../../data/demoData';
import { INDIA_STATES_AND_UTS, getDistrictsForState } from '../../data/indiaLocations';
import { DIRECT_ORDER_STAGES } from '../../utils/marketplaceEngine';
import { AgriPhoto } from '../AgriPhoto';
import type { ProduceListing } from '../../types';

export const FarmerProduceMarketplaceView: React.FC = () => {
  const {
    profile,
    activeFarmerId,
    produceListings,
    publishProduceListing,
    updateProduceListing,
    togglePauseProduceListing,
    deleteProduceListing,
    produceOffers,
    respondToOffer,
    directOrders,
    advanceDirectOrderStage,
    updateOrderTransportArrangement,
  } = useApp();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingListingId, setEditingListingId] = useState<string | null>(null);
  const [cropName, setCropName] = useState(profile.currentCrops[0] || 'Onion');
  const [variety, setVariety] = useState('Red Nashik');
  const [grade, setGrade] = useState<ProduceListing['grade']>('Grade A');
  const [availableQuantity, setAvailableQuantity] = useState(40);
  const [unit, setUnit] = useState<'Quintal' | 'Ton'>('Quintal');
  const [expectedPricePerUnit, setExpectedPricePerUnit] = useState(2550);
  const [minAcceptablePricePrivate, setMinAcceptablePricePrivate] = useState(2400);
  const [harvestDate, setHarvestDate] = useState(profile.expectedHarvestDate || '2026-12-18');
  const [pickupLocation, setPickupLocation] = useState(`${profile.surveyGatNumber}, ${profile.village}`);
  const [stateVal, setStateVal] = useState(profile.state || 'Maharashtra');
  const [districtVal, setDistrictVal] = useState(profile.district || 'Pune');
  const [talukaVal, setTalukaVal] = useState(profile.taluka || 'Maval');
  const [villageVal, setVillageVal] = useState(profile.village || 'Talegaon Dabhade');
  const [pinCode, setPinCode] = useState('410506');
  const [photoChoice, setPhotoChoice] = useState(DEMO_CROPS_CRATES_IMG);
  const [description, setDescription] = useState('Freshly graded farm lot ready for buyer inspection.');
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [transportReq, setTransportReq] = useState<ProduceListing['transportationRequirement']>('shared_fpo_open');
  const [feedback, setFeedback] = useState('');

  // Counter-offer state
  const [counterTargetId, setCounterTargetId] = useState<string | null>(null);
  const [counterPrice, setCounterPrice] = useState(0);
  const [counterNote, setCounterNote] = useState('');

  const myListings = useMemo(
    () =>
      produceListings.filter(
        (l) => l.farmerUid === activeFarmerId || l.farmerUid === profile.uid
      ),
    [activeFarmerId, produceListings, profile.uid]
  );

  const incomingOffers = useMemo(
    () =>
      produceOffers.filter(
        (o) => o.farmerUid === activeFarmerId || o.farmerUid === profile.uid || o.isDemo
      ),
    [activeFarmerId, produceOffers, profile.uid]
  );

  const myDirectOrders = useMemo(
    () =>
      directOrders.filter(
        (d) => d.farmerUid === activeFarmerId || d.farmerUid === profile.uid || d.isDemo
      ),
    [activeFarmerId, directOrders, profile.uid]
  );

  const districtOptions = useMemo(() => getDistrictsForState(stateVal), [stateVal]);

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingListingId) {
      await updateProduceListing(editingListingId, {
        cropName,
        variety,
        grade,
        availableQuantity,
        unit,
        expectedPricePerUnit,
        minAcceptablePricePrivate,
        harvestDate,
        pickupLocation,
        state: stateVal,
        district: districtVal,
        taluka: talukaVal,
        village: villageVal,
        pinCode,
        photoPaths: [photoChoice],
        description,
        storageAvailable,
        transportationRequirement: transportReq,
      });
      setEditingListingId(null);
      setShowCreateForm(false);
      setFeedback('Produce listing updated cleanly.');
    } else {
      await publishProduceListing({
        cropName,
        variety,
        grade,
        availableQuantity,
        unit,
        expectedPricePerUnit,
        minAcceptablePricePrivate,
        harvestDate,
        pickupLocation,
        state: stateVal,
        district: districtVal,
        taluka: talukaVal,
        village: villageVal,
        pinCode,
        photoPaths: [photoChoice],
        description,
        storageAvailable,
        transportationRequirement: transportReq,
        approxDistanceKm: 28,
      });
      setShowCreateForm(false);
      setFeedback('Produce listing published for verified & registered buyers across India!');
    }
    setTimeout(() => setFeedback(''), 5000);
  };

  const handleEditClick = (l: ProduceListing) => {
    setEditingListingId(l.id);
    setCropName(l.cropName);
    setVariety(l.variety);
    setGrade(l.grade);
    setAvailableQuantity(l.availableQuantity);
    setUnit(l.unit);
    setExpectedPricePerUnit(l.expectedPricePerUnit);
    setMinAcceptablePricePrivate(l.minAcceptablePricePrivate || l.expectedPricePerUnit);
    setHarvestDate(l.harvestDate);
    setPickupLocation(l.pickupLocation);
    setStateVal(l.state);
    setDistrictVal(l.district);
    setTalukaVal(l.taluka);
    setVillageVal(l.village);
    setPinCode(l.pinCode);
    setPhotoChoice(l.photoPaths[0] || getCropPhoto(l.cropName));
    setDescription(l.description);
    setStorageAvailable(l.storageAvailable);
    setTransportReq(l.transportationRequirement);
    setShowCreateForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-emerald-400 uppercase tracking-wide">
            <Sprout className="w-3.5 h-3.5" />
            Direct Farmer-to-Buyer Produce Marketplace
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            My Produce Listings, Buyer Enquiries &amp; Negotiations
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Publish lots for buyers across all Indian states, keep your minimum price private, and approve or counter offers explicitly.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingListingId(null);
            setShowCreateForm((v) => !v);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{showCreateForm ? 'Close Listing Form' : 'Publish Produce Listing'}</span>
        </button>
      </div>

      {feedback && (
        <div className="bg-[#DCFCE7] dark:bg-emerald-950/60 border border-[#15803D]/30 text-[#166534] dark:text-emerald-300 rounded-xl px-4 py-3 text-xs font-bold">
          {feedback}
        </div>
      )}

      {/* Create / Edit Produce Listing Form */}
      {showCreateForm && (
        <form
          onSubmit={handleSaveListing}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {editingListingId ? 'Edit Produce Listing' : 'Create New Produce Listing'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="text-xs font-semibold block mb-1">Crop Name</label>
              <input
                type="text"
                required
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Variety</label>
              <input
                type="text"
                required
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Grade / Quality</label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value as ProduceListing['grade'])}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="Grade A">Grade A</option>
                <option value="Export Grade">Export Grade</option>
                <option value="FAQ">FAQ</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-semibold block mb-1">Qty</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={availableQuantity}
                  onChange={(e) => setAvailableQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as 'Quintal' | 'Ton')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="Quintal">Quintal</option>
                  <option value="Ton">Ton</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Expected Price (₹/{unit})</label>
              <input
                type="number"
                required
                min={1}
                value={expectedPricePerUnit}
                onChange={(e) => setExpectedPricePerUnit(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1 mb-1">
                <Lock className="w-3 h-3" />
                <span>Private Min Price (Hidden from Buyers)</span>
              </label>
              <input
                type="number"
                min={0}
                value={minAcceptablePricePrivate}
                onChange={(e) => setMinAcceptablePricePrivate(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/20 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Harvest Date</label>
              <input
                type="date"
                required
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">State (India-wide)</label>
              <select
                value={stateVal}
                onChange={(e) => {
                  const st = e.target.value;
                  setStateVal(st);
                  const d = getDistrictsForState(st);
                  if (d[0]) setDistrictVal(d[0]);
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                {INDIA_STATES_AND_UTS.map((s) => (
                  <option key={s.state} value={s.state}>
                    {s.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">District</label>
              <select
                value={districtVal}
                onChange={(e) => setDistrictVal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                {districtOptions.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
                {!districtOptions.includes(districtVal) && <option value={districtVal}>{districtVal}</option>}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Taluka / Tehsil</label>
              <input
                type="text"
                required
                value={talukaVal}
                onChange={(e) => setTalukaVal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Village / City</label>
              <input
                type="text"
                required
                value={villageVal}
                onChange={(e) => setVillageVal(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">PIN Code</label>
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold block mb-1">Pickup Point / Farm Gate Location</label>
              <input
                type="text"
                required
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Produce Photograph</label>
              <select
                value={photoChoice}
                onChange={(e) => setPhotoChoice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value={DEMO_CROPS_CRATES_IMG}>Fresh Harvest Crates &amp; Baskets</option>
                <option value={DEMO_PRODUCE_IMG}>Mandi Graded Produce Lot</option>
                <option value={DEMO_WAREHOUSE_IMG}>Warehouse Stacked Sacks</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Transportation Requirement</label>
              <select
                value={transportReq}
                onChange={(e) => setTransportReq(e.target.value as ProduceListing['transportationRequirement'])}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
              >
                <option value="shared_fpo_open">Shared FPO Transport Open</option>
                <option value="farmer_can_arrange">Farmer Can Arrange Pickup</option>
                <option value="buyer_pickup_preferred">Buyer Pickup Preferred</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-1">Lot Description (Curing, Moisture, Size)</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
            />
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={storageAvailable}
              onChange={(e) => setStorageAvailable(e.target.checked)}
              className="rounded border-slate-300 text-[#15803D]"
            />
            <span>Dry / Ventilated Storage Available (Chawl / Godown)</span>
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
            >
              {editingListingId ? 'Save Changes' : 'Publish Produce Listing'}
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Farmer's Published Produce Listings */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          My Published Produce Lots ({myListings.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {myListings.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
            >
              <AgriPhoto
                src={item.photoPaths[0] || getCropPhoto(item.cropName)}
                alt={item.cropName}
                badge={item.status.toUpperCase()}
                caption={`${item.availableQuantity} ${item.unit} · ${item.village}, ${item.district}`}
              />
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                    {item.cropName} ({item.variety})
                  </h3>
                  <span className="text-xs font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                    ₹{item.expectedPricePerUnit}/{item.unit}
                  </span>
                </div>
                {item.minAcceptablePricePrivate ? (
                  <div className="inline-flex items-center gap-1 text-[11px] text-[#92400E] dark:text-amber-300 mt-1">
                    <EyeOff className="w-3 h-3" />
                    <span>Private Floor: ₹{item.minAcceptablePricePrivate}/{item.unit} (hidden from buyers)</span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleEditClick(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => togglePauseProduceListing(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                >
                  {item.status === 'active' ? (
                    <>
                      <PauseCircle className="w-3 h-3" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-3 h-3" />
                      <span>Resume</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduceListing(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Incoming Buyer Offers & Multi-Round Negotiation */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Incoming Buyer Price Offers &amp; Counter-Offer Workspace ({incomingOffers.length})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Explicit farmer consent required — offers are never auto-accepted
          </span>
        </div>

        {incomingOffers.map((offer) => {
          const isOpen =
            offer.status === 'New Offer' ||
            offer.status === 'Under Review' ||
            (offer.status === 'Counter Offer Sent' && offer.lastTurnBy === 'buyer');
          return (
            <div
              key={offer.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {offer.buyerOrganization} ({offer.buyerName})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        offer.buyerVerified
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {offer.buyerVerified ? 'Verified Buyer' : 'Demo / Unverified Buyer'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                      {offer.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    {offer.cropName} · {offer.quantity} {offer.unit} · Pickup Date: {offer.pickupDate} · {offer.buyerDistrict}, {offer.buyerState}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-base font-extrabold text-[#15803D] dark:text-emerald-400 tabular-nums">
                    Offer ₹{offer.offerPricePerUnit.toLocaleString('en-IN')}/{offer.unit}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Total ₹{(offer.offerPricePerUnit * offer.quantity).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* History */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 space-y-1.5 text-xs">
                {offer.history.map((h) => (
                  <div key={h.id} className="flex flex-wrap justify-between gap-2">
                    <span>
                      <strong>{h.actor === 'farmer' ? 'Farmer' : 'Buyer'}</strong> ({h.actorName}):{' '}
                      {h.action.replace('_', ' ')} at ₹{h.pricePerUnit}/{h.unit} — {h.note}
                    </span>
                    <span className="text-slate-400 text-[11px]">{h.timestamp}</span>
                  </div>
                ))}
              </div>

              {isOpen && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        respondToOffer({
                          offerId: offer.id,
                          actor: 'farmer',
                          action: 'accept',
                          note: 'Farmer explicitly accepted offer and confirmed order.',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Accept Offer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCounterTargetId(offer.id);
                        setCounterPrice(offer.offerPricePerUnit + 80);
                        setCounterNote('Counter price reflecting Grade A sorted quality.');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Counter Offer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        respondToOffer({
                          offerId: offer.id,
                          actor: 'farmer',
                          action: 'reject',
                          note: 'Farmer declined offer.',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject Offer</span>
                    </button>
                  </div>

                  {counterTargetId === offer.id && (
                    <div className="flex flex-wrap items-end gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                      <div>
                        <label className="text-[11px] font-semibold block mb-1">Counter Price (₹/{offer.unit})</label>
                        <input
                          type="number"
                          value={counterPrice}
                          onChange={(e) => setCounterPrice(Number(e.target.value))}
                          className="w-36 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs tabular-nums"
                        />
                      </div>
                      <div className="flex-1 min-w-[180px]">
                        <label className="text-[11px] font-semibold block mb-1">Farmer Note</label>
                        <input
                          type="text"
                          value={counterNote}
                          onChange={(e) => setCounterNote(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await respondToOffer({
                            offerId: offer.id,
                            actor: 'farmer',
                            action: 'counter',
                            counterPricePerUnit: counterPrice,
                            note: counterNote,
                          });
                          setCounterTargetId(null);
                        }}
                        className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Send Counter Offer
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* Farmer Direct Orders & 9-Stage Simulated Shipment */}
      {myDirectOrders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#15803D]" />
            <span>Direct Buyer Orders &amp; 9-Step Simulated Shipment ({myDirectOrders.length})</span>
          </h2>
          {myDirectOrders.map((ord) => {
            const stageIdx = DIRECT_ORDER_STAGES.findIndex((s) => s.key === ord.stage);
            return (
              <div
                key={ord.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {ord.id} · {ord.cropName} ({ord.quantity} {ord.unit}) → {ord.buyerOrganization}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Transport: {ord.transport.vehicleType} ({ord.transport.routeSummary}) · Est. Transport ₹
                      {ord.transport.totalEstimatedCostInr.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!ord.transport.farmerConfirmed && (
                      <button
                        type="button"
                        onClick={() =>
                          updateOrderTransportArrangement({
                            orderId: ord.id,
                            mode: ord.transport.mode,
                            farmerConfirmed: true,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg bg-sky-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirm Transport Terms
                      </button>
                    )}
                    {ord.stage !== 'order_completed' && (
                      <button
                        type="button"
                        onClick={() => advanceDirectOrderStage(ord.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#15803D] text-white text-xs font-bold cursor-pointer"
                      >
                        Advance Stage ({stageIdx + 1}/9)
                      </button>
                    )}
                  </div>
                </div>
                <div className="text-xs font-semibold text-[#166534] dark:text-emerald-400">
                  Current Simulated Stage: {DIRECT_ORDER_STAGES[stageIdx]?.label} · Payment: {ord.paymentStatus}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
