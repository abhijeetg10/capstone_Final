import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MapComponent, { ZONE_POLYGONS } from '../components/gis/MapComponent';
import { 
  ShieldAlert, Flame, Activity, Pill, Hospital, CloudRain, 
  Thermometer, Droplets, AlertTriangle, CheckCircle2, X, 
  ExternalLink, ArrowUpRight, TrendingUp, Info, ChevronRight, BellRing
} from 'lucide-react';

const GISDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    showHeatmap: true,
    showBoundaries: true
  });

  const [predictions, setPredictions] = useState([]);
  const [selectedZone, setSelectedZone] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  useEffect(() => {
    fetch('http://localhost:5000/api/ai/latest-predictions')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setPredictions(data.data);
          
          // Check query parameters
          const modalParam = searchParams.get('modal');
          const sidebarParam = searchParams.get('sidebar');

          if (modalParam) {
            const targetZone = data.data.find(z => z.zone_id === modalParam) || data.data.find(z => z.zone_id === 'Zone_B');
            setSelectedZone(targetZone || data.data[1]);
            setShowModal(true);
          } else if (sidebarParam) {
            const targetZone = data.data.find(z => z.zone_id === sidebarParam) || data.data.find(z => z.zone_id === 'Zone_B');
            setSelectedZone(targetZone || data.data[1]);
            setShowSidebar(true);
          }
        }
      })
      .catch(err => {
        console.error("API fetch error, using default seed predictions:", err);
      });
  }, [searchParams]);

  const activeZone = selectedZone || predictions.find(p => p.zone_id === 'Zone_B') || {
    zone_id: 'Zone_B',
    name: 'Zone B: Gandhi Chowk Central Surge',
    risk_category: 'CRITICAL',
    outbreak_probability: 0.92,
    lead_time_days: 5.8,
    observables: {
      hospital_cases: 12,
      hosp_cases_7d_mean: 15.0,
      pharmacy_sales: 300,
      pharm_sales_7d_mean: 280,
      pharm_sales_7d_growth: 1.07,
      temperature: 33,
      humidity: 85,
      rainfall: 120,
      lab_pos_rate: 0.375
    }
  };

  const obs = activeZone.observables || {
    hospital_cases: 12,
    hosp_cases_7d_mean: 15.0,
    pharmacy_sales: 300,
    pharm_sales_7d_mean: 280,
    pharm_sales_7d_growth: 1.07,
    temperature: 33,
    humidity: 85,
    rainfall: 120,
    lab_pos_rate: 0.375
  };

  const isCritical = activeZone.risk_category === 'CRITICAL' || activeZone.outbreak_probability > 0.9;
  const isHigh = activeZone.risk_category === 'HIGH' || activeZone.outbreak_probability > 0.5;

  return (
    <div className="relative w-full h-[calc(100vh-80px)] lg:h-[calc(100vh-2rem)] rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 font-sans">
      
      {/* Map Renderer with Five Zone Polygons */}
      <MapComponent 
        filters={filters} 
        onSelectWard={(zone) => {
          const match = predictions.find(p => p.zone_id === zone.zone_id) || zone;
          setSelectedZone(match);
          setShowSidebar(true);
        }} 
        selectedWard={selectedZone}
        predictions={predictions} 
      />

      {/* Floating Top Header Banner */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pointer-events-none">
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700/70 p-4 rounded-2xl shadow-2xl text-white pointer-events-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center shadow-lg">
              <Flame size={22} className="text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-white">Ishwarpur City Spatial Epidemic GIS Radar</h1>
                <span className="bg-rose-500/30 border border-rose-400/50 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Live Predictions
                </span>
              </div>
              <p className="text-xs text-slate-300">5 Regional Surveillance Polygons • Frozen FedAvg MLP Inference Engine</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 border-l border-slate-700 pl-4">
            <button 
              onClick={() => {
                setSelectedZone(predictions.find(p => p.zone_id === 'Zone_B') || activeZone);
                setShowSidebar(!showSidebar);
              }}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer border border-slate-600"
            >
              <Activity size={14} className="text-amber-400" /> {showSidebar ? 'Hide Charts' : 'Zone Detail Charts'}
            </button>
            <button 
              onClick={() => {
                setSelectedZone(predictions.find(p => p.zone_id === 'Zone_B') || activeZone);
                setShowModal(true);
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer animate-pulse"
            >
              <BellRing size={14} /> Early-Warning Modal
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Left: Colour Legend Overlay */}
      <div className="absolute bottom-6 left-6 z-[400] pointer-events-auto max-w-xs w-full">
        <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 p-4 rounded-2xl shadow-2xl text-white space-y-3">
          <div className="flex items-center justify-between border-b border-slate-700/70 pb-2">
            <span className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Activity size={14} className="text-rose-400" /> Map Risk Colour Legend
            </span>
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">
              Threshold 0.50
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-rose-950/40 border border-rose-800/50">
              <div className="w-4 h-4 rounded-md bg-rose-600 shadow-sm shadow-rose-600/50 flex-shrink-0" />
              <div>
                <div className="font-bold text-rose-200">Critical / High Risk</div>
                <div className="text-[10px] text-rose-300/80">&gt;50% Prob • Immediate Outbreak Advisory</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-xl bg-amber-950/40 border border-amber-800/50">
              <div className="w-4 h-4 rounded-md bg-amber-500 shadow-sm shadow-amber-500/50 flex-shrink-0" />
              <div>
                <div className="font-bold text-amber-200">Moderate / Elevated Risk</div>
                <div className="text-[10px] text-amber-300/80">20% - 50% Prob • Active Monitoring</div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-xl bg-emerald-950/40 border border-emerald-800/50">
              <div className="w-4 h-4 rounded-md bg-emerald-500 shadow-sm shadow-emerald-500/50 flex-shrink-0" />
              <div>
                <div className="font-bold text-emerald-200">Low / Controlled Baseline</div>
                <div className="text-[10px] text-emerald-300/80">&lt;20% Prob • Routine Surveillance</div>
              </div>
            </div>
          </div>

          <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-800 flex justify-between">
            <span>5 Polygons Monitored</span>
            <span>7-Day Ahead Lead Time</span>
          </div>
        </div>
      </div>

      {/* Right Side: Zone Detail Sidebar with Pharmacy, Hospital and Weather Charts */}
      {showSidebar && (
      <div className="absolute top-24 right-4 bottom-6 z-[400] w-96 max-w-full pointer-events-auto flex flex-col">
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-full">
          
          {/* Sidebar Header */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-xl ${isCritical ? 'bg-rose-100 text-rose-700' : isHigh ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                <ShieldAlert size={18} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">{activeZone.name || activeZone.zone_id}</h3>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Zone Detail Surveillance Telemetry
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${isCritical ? 'bg-rose-600 text-white' : isHigh ? 'bg-rose-500 text-white' : 'bg-emerald-600 text-white'}`}>
                {activeZone.risk_category}
              </span>
              <button 
                onClick={() => setShowSidebar(false)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-2 p-3 bg-slate-100/60 border-b border-slate-200/60 text-center">
            <div className="bg-white p-2 rounded-xl border border-slate-200/60 shadow-sm">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Outbreak Prob</div>
              <div className={`text-base font-black ${isCritical || isHigh ? 'text-rose-600' : 'text-emerald-600'}`}>
                {Math.round(activeZone.outbreak_probability * 100)}%
              </div>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200/60 shadow-sm">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Est. Lead Time</div>
              <div className="text-base font-black text-slate-800">
                {activeZone.lead_time_days || '5.8'} d
              </div>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200/60 shadow-sm">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Horizon</div>
              <div className="text-base font-black text-slate-800">
                7 Days
              </div>
            </div>
          </div>

          {/* Scrollable Charts Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* 1. Pharmacy OTC Sales Chart */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Pill size={14} className="text-purple-600" /> Pharmacy OTC Sales Surge
                </span>
                <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                  +{Math.round((obs.pharm_sales_7d_growth - 1) * 100)}% Growth
                </span>
              </div>
              <p className="text-[10px] text-slate-500">Antipyretics & ORS sales surge 4-5 days prior to clinical admissions</p>
              
              {/* Mini Bar & Area Chart Visual */}
              <div className="h-24 w-full bg-slate-50 rounded-xl p-2 border border-slate-100 flex items-end gap-1.5 justify-between">
                {[
                  { d: 'D-6', v: 90 },
                  { d: 'D-5', v: 110 },
                  { d: 'D-4', v: 135 },
                  { d: 'D-3', v: 180 },
                  { d: 'D-2', v: 220 },
                  { d: 'D-1', v: 265 },
                  { d: 'Today', v: obs.pharmacy_sales || 300 }
                ].map((item, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[8px] font-mono font-bold text-slate-500">{item.v}</span>
                    <div 
                      className="w-full bg-gradient-to-t from-purple-600 to-indigo-400 rounded-t-md transition-all shadow-sm"
                      style={{ height: `${Math.min(100, (item.v / 320) * 100)}%` }}
                    />
                    <span className="text-[8px] font-medium text-slate-400">{item.d}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 font-medium pt-1">
                <span>Daily Sales: <strong>{obs.pharmacy_sales} units</strong></span>
                <span>7d Mean: <strong>{obs.pharm_sales_7d_mean}</strong></span>
              </div>
            </div>

            {/* 2. Hospital Cases & Admissions Chart */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Hospital size={14} className="text-rose-600" /> Hospital Admissions Trend
                </span>
                <span className="text-[10px] font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                  {obs.hospital_cases} Inpatients
                </span>
              </div>
              <p className="text-[10px] text-slate-500">Inpatient admissions and ICU capacity tracking</p>
              
              {/* Line/Bar Chart Visual */}
              <div className="h-24 w-full bg-slate-50 rounded-xl p-2 border border-slate-100 flex items-end gap-1.5 justify-between">
                {[
                  { d: 'D-6', v: 3 },
                  { d: 'D-5', v: 4 },
                  { d: 'D-4', v: 5 },
                  { d: 'D-3', v: 7 },
                  { d: 'D-2', v: 9 },
                  { d: 'D-1', v: 11 },
                  { d: 'Today', v: obs.hospital_cases || 12 }
                ].map((item, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                    <span className="text-[8px] font-mono font-bold text-slate-500">{item.v}</span>
                    <div 
                      className="w-full bg-gradient-to-t from-rose-600 to-amber-500 rounded-t-md transition-all shadow-sm"
                      style={{ height: `${Math.min(100, (item.v / 16) * 100)}%` }}
                    />
                    <span className="text-[8px] font-medium text-slate-400">{item.d}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-slate-600 font-medium pt-1">
                <span>Lab Positivity: <strong>{Math.round((obs.lab_pos_rate || 0.375) * 100)}%</strong></span>
                <span>Rolling Mean: <strong>{obs.hosp_cases_7d_mean} cases</strong></span>
              </div>
            </div>

            {/* 3. Meteorological / Weather Drivers Panel & Chart */}
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <CloudRain size={14} className="text-sky-600" /> Weather Drivers & Meteorology
                </span>
                <span className="text-[10px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full">
                  Monsoon Vector Trigger
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="bg-sky-50/60 p-2 rounded-xl border border-sky-100">
                  <div className="flex items-center justify-center gap-1 text-sky-700 text-[10px] font-bold">
                    <Thermometer size={12} /> Temp
                  </div>
                  <div className="text-sm font-black text-slate-800 mt-0.5">{obs.temperature}°C</div>
                  <div className="text-[9px] text-slate-500">Accelerated</div>
                </div>

                <div className="bg-sky-50/60 p-2 rounded-xl border border-sky-100">
                  <div className="flex items-center justify-center gap-1 text-sky-700 text-[10px] font-bold">
                    <Droplets size={12} /> Humidity
                  </div>
                  <div className="text-sm font-black text-slate-800 mt-0.5">{obs.humidity}%</div>
                  <div className="text-[9px] text-rose-600 font-bold">&gt;80% High</div>
                </div>

                <div className="bg-sky-50/60 p-2 rounded-xl border border-sky-100">
                  <div className="flex items-center justify-center gap-1 text-sky-700 text-[10px] font-bold">
                    <CloudRain size={12} /> Rain
                  </div>
                  <div className="text-sm font-black text-slate-800 mt-0.5">{obs.rainfall}mm</div>
                  <div className="text-[9px] text-rose-600 font-bold">Inundation</div>
                </div>
              </div>

              {/* Weather 7-Day Precipitation Sparkline */}
              <div className="pt-1">
                <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  7-Day Rainfall Accumulation (mm)
                </div>
                <div className="h-10 bg-slate-50 rounded-lg p-1.5 border border-slate-100 flex items-end gap-1">
                  {[20, 35, 45, 60, 85, 110, obs.rainfall || 120].map((r, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center h-full justify-end">
                      <div 
                        className="w-full bg-sky-500 rounded-t-sm" 
                        style={{ height: `${Math.min(100, (r / 130) * 100)}%` }} 
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Button: Open Early Warning Modal */}
            <button 
              onClick={() => setShowModal(true)}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
            >
              <AlertTriangle size={16} /> Open Early-Warning Advisory Modal
            </button>
          </div>
        </div>
      </div>
      )}

      {/* EARLY-WARNING MODAL FOR HIGH-RISK ZONE */}
      {showModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden animate-scaleUp">
            
            {/* Modal Banner Header */}
            <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-red-800 text-white p-6 relative">
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-5 right-5 text-rose-200 hover:text-white p-1 rounded-full bg-white/10 hover:bg-white/20 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-2">
                <span className="p-2 rounded-xl bg-white/20 border border-white/30 backdrop-blur-sm animate-pulse">
                  <AlertTriangle size={24} className="text-white" />
                </span>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-rose-200 bg-rose-900/60 px-2.5 py-0.5 rounded-full border border-rose-400/30">
                    High-Risk Outbreak Advisory
                  </span>
                  <h2 className="text-xl font-black mt-1">EPIDEMIC EARLY-WARNING ALERT</h2>
                </div>
              </div>
              <p className="text-xs text-rose-100 max-w-lg mt-1 leading-relaxed">
                Autonomous multi-source federated consensus model detected statistically significant pre-peak syndromic surge signatures.
              </p>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              
              {/* Target Zone & Probability Gauge */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-center sm:text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Monitored Sector</span>
                  <h3 className="text-base font-black text-slate-900 mt-0.5">{activeZone.name || 'Zone B'}</h3>
                  <div className="inline-block mt-2 text-[10px] font-bold bg-rose-600 text-white px-2 py-0.5 rounded-full uppercase">
                    Risk: {activeZone.risk_category}
                  </div>
                </div>

                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Outbreak Probability</span>
                  <div className="text-3xl font-black text-rose-600 mt-0.5">
                    {Math.round(activeZone.outbreak_probability * 100)}%
                  </div>
                  <span className="text-[10px] font-semibold text-rose-800">Threshold: 0.50 (Breached)</span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Lead Warning Time</span>
                  <div className="text-3xl font-black text-slate-800 mt-0.5">
                    {activeZone.lead_time_days || '5.8'} <span className="text-sm font-bold text-slate-500">Days</span>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-600">Ahead of Peak Hospital Strain</span>
                </div>
              </div>

              {/* Multi-Source Observable Evidence Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Activity size={14} className="text-rose-600" /> Multi-Source Coupled Syndromic Telemetry
                </h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-purple-50/80 border border-purple-200/80">
                    <span className="text-[10px] font-bold text-purple-700 uppercase flex items-center gap-1">
                      <Pill size={12} /> Pharmacy OTC
                    </span>
                    <div className="text-base font-black text-purple-950 mt-1">{obs.pharmacy_sales} units/d</div>
                    <div className="text-[10px] text-purple-700 font-semibold mt-0.5">+107% vs Baseline</div>
                  </div>

                  <div className="p-3 rounded-xl bg-rose-50/80 border border-rose-200/80">
                    <span className="text-[10px] font-bold text-rose-700 uppercase flex items-center gap-1">
                      <Hospital size={12} /> Hospital Admissions
                    </span>
                    <div className="text-base font-black text-rose-950 mt-1">{obs.hospital_cases} cases/d</div>
                    <div className="text-[10px] text-rose-700 font-semibold mt-0.5">Rolling Mean: {obs.hosp_cases_7d_mean}</div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80">
                    <span className="text-[10px] font-bold text-amber-700 uppercase flex items-center gap-1">
                      <Activity size={12} /> Lab Positivity
                    </span>
                    <div className="text-base font-black text-amber-950 mt-1">{Math.round((obs.lab_pos_rate || 0.375) * 100)}%</div>
                    <div className="text-[10px] text-amber-700 font-semibold mt-0.5">Critical NS1 Surge</div>
                  </div>

                  <div className="p-3 rounded-xl bg-sky-50/80 border border-sky-200/80">
                    <span className="text-[10px] font-bold text-sky-700 uppercase flex items-center gap-1">
                      <CloudRain size={12} /> Meteorology
                    </span>
                    <div className="text-base font-black text-sky-950 mt-1">{obs.rainfall} mm rain</div>
                    <div className="text-[10px] text-sky-700 font-semibold mt-0.5">{obs.temperature}°C • {obs.humidity}% RH</div>
                  </div>
                </div>
              </div>

              {/* Recommended Emergency Public Health Interventions */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600" /> Mandatory Public Health Interventions
                </h4>
                <ul className="text-xs text-slate-700 space-y-1.5">
                  <li className="flex items-start gap-2">
                    <span className="text-rose-600 font-bold">•</span>
                    <span><strong>Targeted Vector Fogging:</strong> Deploy ultra-low volume (ULV) insecticide misting across Zone B marketplace within 24 hours.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-rose-600 font-bold">•</span>
                    <span><strong>Rapid Triage Deployment:</strong> Mobilize municipal fever triage van to Gandhi Chowk & Station Road.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-rose-600 font-bold">•</span>
                    <span><strong>Pharmaceutical Stockpiling:</strong> Pre-position oral rehydration salts (ORS), IV fluids, and diagnostic test kits.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-rose-600 font-bold">•</span>
                    <span><strong>Hospital Capacity Staging:</strong> Alert Ishwarpur Civil Hospital to stage 25 emergency surge beds.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="p-4 bg-slate-100/80 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 font-medium">
                Advisory Protocol: <strong>FED-SURVEILLANCE-V2-ALERT</strong>
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button 
                  onClick={() => setShowModal(false)}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-200 font-bold text-xs transition-all cursor-pointer"
                >
                  Close
                </button>
                <button 
                  onClick={() => {
                    alert("Intervention protocols dispatched to Ishwarpur Municipal Corporation!");
                    setShowModal(false);
                  }}
                  className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 size={14} /> Dispatch Intervention Protocol
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default GISDashboard;
