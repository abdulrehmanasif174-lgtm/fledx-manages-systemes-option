import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bike,
  History,
  RefreshCw,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { callFledxApi } from '../services/fledxClient.ts';
import { useFledxLanguage } from '../hooks/useFledxLanguage.tsx';
import {
  BIKE_DAMAGE_SEVERITIES,
  type CompleteBikeInventoryItem,
} from '../utils/fledxV2Helpers.ts';

interface FormsAllBikesTabProps {
  parkingLocations: string[];
  onInventoryChanged?: () => void;
}

const DAMAGE_AREA_OPTIONS = [
  'Front Body',
  'Rear Body',
  'Headlight',
  'Indicator',
  'Mirror',
  'Seat',
  'Tyre',
  'Engine',
  'Brakes',
  'Other',
];

export const FormsAllBikesTab: React.FC<FormsAllBikesTabProps> = ({
  parkingLocations,
  onInventoryChanged,
}) => {
  const { t, isRtl } = useFledxLanguage();
  const [items, setItems] = useState<CompleteBikeInventoryItem[]>([]);
  const [facets, setFacets] = useState<{
    locations: string[];
    parkings: string[];
    projects: string[];
    brands: string[];
    owners: string[];
    statuses: string[];
    mechanics: string[];
  }>({ locations: [], parkings: [], projects: [], brands: [], owners: [], statuses: [], mechanics: [] });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Multi-field filters
  const [search, setSearch] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterParking, setFilterParking] = useState('all');
  const [filterProject, setFilterProject] = useState('all');
  const [filterBrand, setFilterBrand] = useState('all');
  const [filterOwner, setFilterOwner] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDamage, setFilterDamage] = useState('all');
  const [filterMechanic, setFilterMechanic] = useState('');

  // Detail & Action Modals
  const [selectedBike, setSelectedBike] = useState<CompleteBikeInventoryItem | null>(null);
  const [transferBike, setTransferBike] = useState<CompleteBikeInventoryItem | null>(null);
  const [toParking, setToParking] = useState(parkingLocations[0] || 'ABU DHABI');
  const [transferReason, setTransferReason] = useState('');
  const [transferNotes, setTransferNotes] = useState('');

  const [damageBike, setDamageBike] = useState<CompleteBikeInventoryItem | null>(null);
  const [damageSeverity, setDamageSeverity] = useState<string>('Minor');
  const [damageAreas, setDamageAreas] = useState<string[]>([]);
  const [damageDesc, setDamageDesc] = useState('');
  const [damageNextStatus, setDamageNextStatus] = useState('DAMAGED');
  const [submitting, setSubmitting] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await callFledxApi<{
        items: CompleteBikeInventoryItem[];
        facets: typeof facets;
      }>(
        'getCompleteBikeInventory',
        {
          filters: {
            search,
            location: filterLocation,
            parking: filterParking,
            project: filterProject,
            brand: filterBrand,
            owner: filterOwner,
            bikeStatus: filterStatus,
            damageStatus: filterDamage,
            mechanic: filterMechanic,
          },
        },
        'forms'
      );
      if (!res.success || !res.data) {
        setErrorMsg(res.message || 'Failed to load bike inventory.');
        return;
      }
      setItems(res.data.items || []);
      if (res.data.facets) setFacets(res.data.facets);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Unable to fetch inventory.');
    } finally {
      setLoading(false);
    }
  }, [
    search,
    filterLocation,
    filterParking,
    filterProject,
    filterBrand,
    filterOwner,
    filterStatus,
    filterDamage,
    filterMechanic,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadInventory();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadInventory]);

  const clearFilters = () => {
    setSearch('');
    setFilterLocation('all');
    setFilterParking('all');
    setFilterProject('all');
    setFilterBrand('all');
    setFilterOwner('all');
    setFilterStatus('all');
    setFilterDamage('all');
    setFilterMechanic('');
  };

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferBike) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await callFledxApi(
        'submitParkingTransfer',
        {
          BikeID: transferBike.BikeID,
          ToParking: toParking,
          ToLocation: toParking,
          Reason: transferReason,
          ConditionNotes: transferNotes,
        },
        'forms'
      );
      if (!res.success) {
        setErrorMsg(res.message || 'Transfer failed.');
      } else {
        setSuccessMsg(res.message || 'Parking transfer saved.');
        setTransferBike(null);
        setTransferReason('');
        setTransferNotes('');
        await loadInventory();
        onInventoryChanged?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDamageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!damageBike) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await callFledxApi(
        'submitBikeDamageReport',
        {
          BikeID: damageBike.BikeID,
          Severity: damageSeverity,
          DamageAreas: damageAreas,
          Description: damageDesc,
          NextBikeStatus: damageNextStatus,
        },
        'forms'
      );
      if (!res.success) {
        setErrorMsg(res.message || 'Damage report failed.');
      } else {
        setSuccessMsg(res.message || 'Damage report recorded.');
        setDamageBike(null);
        setDamageAreas([]);
        setDamageDesc('');
        await loadInventory();
        onInventoryChanged?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleArea = (area: string) => {
    setDamageAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  return (
    <div className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#102139] flex items-center gap-2">
              <Bike className="w-5 h-5 text-[#16C5AC]" />
              {t('forms.tabAllBikes')} ({items.length})
            </h2>
            <p className="text-xs text-slate-500">
              {t('forms.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearFilters}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {t('common.clearFilters')}
            </button>
            <button
              type="button"
              onClick={() => void loadInventory()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#102139] text-white text-xs font-semibold hover:bg-[#1a3357]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {t('common.refresh')}
            </button>
          </div>
        </div>

        {/* Search & Advanced Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute top-2.5 left-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`${t('common.search')}: ${t('forms.bikeNumber')}, ${t('forms.riderId')}, ${t('forms.currentRider')}, ${t('forms.mechanic')}...`}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#16C5AC]"
            />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('common.status')}: {t('common.all')}</option>
            {['AVAILABLE', 'ASSIGNED', 'PARKING', 'MAINTENANCE', 'DAMAGED', ...facets.statuses]
              .filter((v, i, arr) => arr.indexOf(v) === i)
              .map((st) => <option key={st} value={st}>{st}</option>)}
          </select>
          <select value={filterDamage} onChange={(e) => setFilterDamage(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('forms.damageStatus')}: {t('common.all')}</option>
            <option value="OPEN_DAMAGE">Open Damage</option>
            <option value="RESOLVED">Resolved</option>
            <option value="NONE">No Damage</option>
          </select>
          <select value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('forms.location')}: {t('common.all')}</option>
            {facets.locations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
          </select>
          <select value={filterParking} onChange={(e) => setFilterParking(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('forms.parking')}: {t('common.all')}</option>
            {facets.parkings.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={filterProject} onChange={(e) => setFilterProject(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('forms.project')}: {t('common.all')}</option>
            {facets.projects.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={filterBrand} onChange={(e) => setFilterBrand(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('forms.brand')}: {t('common.all')}</option>
            {facets.brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select value={filterOwner} onChange={(e) => setFilterOwner(e.target.value)} className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs">
            <option value="all">{t('forms.owner')}: {t('common.all')}</option>
            {facets.owners.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <input
            type="text"
            value={filterMechanic}
            onChange={(e) => setFilterMechanic(e.target.value)}
            placeholder={t('forms.mechanic')}
            className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
      </div>

      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex justify-between items-center">
          <span>{successMsg}</span>
          <button type="button" onClick={() => setSuccessMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {errorMsg}
        </div>
      )}

      {/* Searchable Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-xs text-left min-w-[920px]">
          <thead className="bg-[#102139] text-white uppercase text-[10px]">
            <tr>
              <th className="px-3 py-2.5">{t('forms.bikeNumber')}</th>
              <th className="px-3 py-2.5">{t('forms.brand')} / {t('forms.owner')}</th>
              <th className="px-3 py-2.5">{t('forms.location')} / {t('forms.parking')}</th>
              <th className="px-3 py-2.5">{t('forms.currentRider')}</th>
              <th className="px-3 py-2.5">{t('forms.project')}</th>
              <th className="px-3 py-2.5">{t('common.status')}</th>
              <th className="px-3 py-2.5">{t('forms.damageStatus')}</th>
              <th className="px-3 py-2.5">{t('forms.mechanic')}</th>
              <th className="px-3 py-2.5">{t('forms.lastService')}</th>
              <th className="px-3 py-2.5 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-slate-500">
                  {loading ? t('common.loading') : 'No bikes match the current filters.'}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.BikeID} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono font-bold text-[#102139]">
                    <div>{item.RegistrationNumber || item.BikeID}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{item.BikeID}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-slate-800">{item.BikeBrand || '—'}</div>
                    <div className="text-[10px] text-slate-500">{item.BikeOwner || '—'}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div>{item.WorkLocation || '—'}</div>
                    {item.ParkingLocation && (
                      <div className="text-[10px] text-amber-700 font-semibold">Parking: {item.ParkingLocation}</div>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {item.CurrentRiderID ? (
                      <>
                        <div className="font-semibold text-slate-800">{item.CurrentRiderName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{item.CurrentRiderID}</div>
                      </>
                    ) : (
                      <span className="text-slate-400">Unassigned</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">{item.Project || '—'}</td>
                  <td className="px-3 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.BikeStatus === 'ASSIGNED' ? 'bg-blue-100 text-blue-800' :
                      item.BikeStatus === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' :
                      item.BikeStatus === 'DAMAGED' ? 'bg-rose-100 text-rose-800' :
                      item.BikeStatus === 'MAINTENANCE' ? 'bg-orange-100 text-orange-800' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {item.BikeStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    {item.DamageStatus === 'OPEN_DAMAGE' ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                        {item.DamageCount} Open
                      </span>
                    ) : item.DamageStatus === 'RESOLVED' ? (
                      <span className="text-emerald-600 font-semibold">Resolved</span>
                    ) : (
                      <span className="text-slate-400">None</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {item.CurrentMechanicName ? (
                      <>
                        <div className="font-medium text-slate-800">{item.CurrentMechanicName}</div>
                        {item.CurrentRepairWork && (
                          <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{item.CurrentRepairWork}</div>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px]">
                    {item.LastServiceDate || '—'}
                    {item.LastServiceKM !== null && (
                      <div className="text-[10px] text-slate-500">{item.LastServiceKM} KM</div>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedBike(item)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                        title={t('forms.history')}
                      >
                        <History className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTransferBike(item);
                          setToParking(parkingLocations[0] || item.ParkingLocation || 'ABU DHABI');
                        }}
                        className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700"
                        title={t('forms.tabParkingTransfer')}
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDamageBike(item)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                        title={t('forms.tabDamageReport')}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Complete History Drawer / Modal */}
      {selectedBike && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-bold text-[#102139] flex items-center gap-2">
                  <History className="w-5 h-5 text-[#16C5AC]" />
                  {selectedBike.RegistrationNumber || selectedBike.BikeID} — {t('forms.history')}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedBike.BikeBrand} · {selectedBike.BikeOwner} · Status: {selectedBike.BikeStatus} · Handovers: {selectedBike.HandoverCount} · Receivings: {selectedBike.ReceivingCount} · Repairs: {selectedBike.RepairCount} · Transfers: {selectedBike.TransferCount}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedBike(null)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedBike.History.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No historical events recorded for this bike yet.</p>
            ) : (
              <div className="space-y-2">
                {selectedBike.History.map((ev, idx) => (
                  <div key={`${String(ev.History_ID)}-${idx}`} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full bg-[#102139] text-white text-[10px] font-bold">
                          {String(ev.Event_Type || 'EVENT')}
                        </span>
                        <span className="font-semibold text-slate-800">{String(ev.Summary || '')}</span>
                      </div>
                      {Boolean(ev.Details) && <p className="text-slate-600">{String(ev.Details)}</p>}
                      <p className="text-[10px] text-slate-500">
                        {ev.RiderID ? `Rider: ${String(ev.RiderName || '')} (${String(ev.RiderID)}) · ` : ''}
                        {ev.Mechanic_ID ? `Mechanic: ${String(ev.Mechanic_Name || ev.Mechanic_ID)} · ` : ''}
                        {ev.From_Location || ev.To_Location ? `${String(ev.From_Location || '—')} → ${String(ev.To_Location || '—')}` : ''}
                      </p>
                    </div>
                    <div className="text-right font-mono text-[10px] text-slate-500 shrink-0">
                      {String(ev.Event_Date || ev.created_at || '')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Parking Transfer Modal */}
      {transferBike && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleTransferSubmit} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#102139] flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-amber-600" />
                {t('forms.tabParkingTransfer')} · {transferBike.RegistrationNumber}
              </h3>
              <button type="button" onClick={() => setTransferBike(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
              {t('forms.fromParking')}: <strong>{transferBike.ParkingLocation || transferBike.WorkLocation || '—'}</strong>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('forms.toParking')}</label>
              <select
                value={toParking}
                onChange={(e) => setToParking(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                required
              >
                {parkingLocations.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Reason</label>
              <input
                type="text"
                value={transferReason}
                onChange={(e) => setTransferReason(e.target.value)}
                placeholder="e.g. Branch rebalancing, storage move"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('common.notes')}</label>
              <textarea
                rows={2}
                value={transferNotes}
                onChange={(e) => setTransferNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTransferBike(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold">{t('common.cancel')}</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-[#102139] text-white text-xs font-bold">{t('forms.transferSubmit')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Damage Report Modal */}
      {damageBike && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleDamageSubmit} className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-[#102139] flex items-center gap-2">
                <Wrench className="w-4 h-4 text-rose-600" />
                {t('forms.tabDamageReport')} · {damageBike.RegistrationNumber}
              </h3>
              <button type="button" onClick={() => setDamageBike(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold mb-1">{t('forms.severity')}</label>
                <select value={damageSeverity} onChange={(e) => setDamageSeverity(e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs">
                  {BIKE_DAMAGE_SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Next Bike Status</label>
                <select value={damageNextStatus} onChange={(e) => setDamageNextStatus(e.target.value)} className="w-full p-2 rounded-xl border border-slate-200 text-xs">
                  <option value="DAMAGED">DAMAGED</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="PARKING">PARKING</option>
                  <option value="">Keep Current</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t('forms.damageAreas')}</label>
              <div className="flex flex-wrap gap-1.5">
                {DAMAGE_AREA_OPTIONS.map((area) => {
                  const active = damageAreas.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => toggleArea(area)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        active ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Description</label>
              <textarea
                rows={3}
                value={damageDesc}
                onChange={(e) => setDamageDesc(e.target.value)}
                placeholder="Describe visible damage and urgency..."
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDamageBike(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold">{t('common.cancel')}</button>
              <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">{t('forms.damageSubmit')}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
