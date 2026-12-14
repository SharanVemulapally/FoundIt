import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { Building2, Info, MapPin, Search } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { ITEM_CATEGORIES } from '../services/mockData';
import type { ItemCategory } from '../types';
import { SmoothSelect } from '../components/common/SmoothSelect';

function createPinIcon(color: string, label: string) {
  return L.divIcon({
    className: 'foundit-map-pin',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:${color};color:#ffffff;font-weight:700;font-size:11px;border:2.5px solid #ffffff;box-shadow:0 4px 12px rgba(15,23,42,0.28);font-family:Plus Jakarta Sans,sans-serif;">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}

export function CampusMap({ embedded = false }: { embedded?: boolean }) {
  const { campusBlocks, publicItems, lostReports } = useAppData();

  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | 'All'>('All');
  const [locationSearch, setLocationSearch] = useState('');
  const [showFound, setShowFound] = useState(true);
  const [showLost, setShowLost] = useState(true);
  const [showBlocks, setShowBlocks] = useState(true);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const filteredFound = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    return publicItems.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return `${item.name} ${item.campusBlock} ${item.locationDetail}`.toLowerCase().includes(q);
    });
  }, [publicItems, categoryFilter, locationSearch]);

  const filteredLost = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    return lostReports.filter((rep) => {
      if (categoryFilter !== 'All' && rep.category !== categoryFilter) return false;
      if (!q) return true;
      return `${rep.itemName} ${rep.campusBlock} ${rep.lostLocation}`.toLowerCase().includes(q);
    });
  }, [lostReports, categoryFilter, locationSearch]);

  const filteredBlocks = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    if (!q) return campusBlocks;
    return campusBlocks.filter((b) =>
      `${b.name} ${b.code} ${b.deskLocation}`.toLowerCase().includes(q)
    );
  }, [campusBlocks, locationSearch]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [37.4275, -122.1682],
      zoom: 16,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Sync markers whenever filters or data update
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (showBlocks) {
      filteredBlocks.forEach((block) => {
        const marker = L.marker(block.coordinates, {
          icon: createPinIcon('#0F172A', block.code.slice(0, 2)),
        });
        marker.bindPopup(`
          <div style="padding:12px 14px;font-family:DM Sans,sans-serif;">
            <p style="font-size:11px;font-weight:700;color:#2563EB;margin:0;">CAMPUS BLOCK DESK (${block.code})</p>
            <h3 style="font-size:14px;font-weight:700;margin:4px 0 4px;">${block.name}</h3>
            <p style="font-size:12px;opacity:0.8;margin:0 0 6px;">${block.deskLocation}</p>
            <p style="font-size:11px;opacity:0.7;margin:0;">Hours: ${block.openHours}</p>
          </div>
        `);
        marker.addTo(group);
      });
    }

    if (showFound) {
      filteredFound.forEach((item) => {
        const marker = L.marker(item.coordinates, {
          icon: createPinIcon('#2563EB', 'F'),
        });
        marker.bindPopup(`
          <div style="padding:12px 14px;font-family:DM Sans,sans-serif;">
            <p style="font-size:11px;font-weight:700;color:#2563EB;margin:0;">FOUND ITEM · ${item.id}</p>
            <h3 style="font-size:14px;font-weight:700;margin:4px 0;">${item.name}</h3>
            <p style="font-size:12px;opacity:0.8;margin:0 0 8px;">${item.campusBlock} — ${item.locationDetail}</p>
            <p style="font-size:11px;opacity:0.7;margin:0 0 8px;">${item.category} · Found ${item.foundDate}</p>
            <a href="/items/${item.id}" style="display:inline-block;background:#2563EB;color:#fff;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:600;text-decoration:none;">View Item Details</a>
          </div>
        `);
        marker.addTo(group);
      });
    }

    if (showLost) {
      filteredLost.forEach((rep) => {
        const marker = L.marker(rep.coordinates, {
          icon: createPinIcon('#E11D48', 'L'),
        });
        marker.bindPopup(`
          <div style="padding:12px 14px;font-family:DM Sans,sans-serif;">
            <p style="font-size:11px;font-weight:700;color:#E11D48;margin:0;">LOST REPORT · ${rep.id}</p>
            <h3 style="font-size:14px;font-weight:700;margin:4px 0;">${rep.itemName}</h3>
            <p style="font-size:12px;opacity:0.8;margin:0 0 6px;">${rep.campusBlock} — ${rep.lostLocation}</p>
            <p style="font-size:11px;opacity:0.7;margin:0;">${rep.category} · ${rep.lostDateStart}</p>
          </div>
        `);
        marker.addTo(group);
      });
    }
  }, [filteredBlocks, filteredFound, filteredLost, showBlocks, showFound, showLost]);

  const focusBlock = (blockId: string, coords: [number, number]) => {
    setSelectedBlockId(blockId);
    mapRef.current?.flyTo(coords, 17, { duration: 0.65 });
  };

  return (
    <div className={embedded ? 'space-y-6' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6'}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Interactive Campus Map
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Explore found item turn-ins, active lost item reports, and campus desk locations powered
            by Leaflet &amp; OpenStreetMap.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-400">
          <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
          <span>Sample campus demonstration coordinates shown</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              aria-label="Search campus blocks or items on map"
              placeholder="Search block, desk, or item..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <SmoothSelect
            ariaLabel="Filter map markers by category"
            value={categoryFilter}
            onChange={(val) => setCategoryFilter(val as ItemCategory | 'All')}
            options={[
              { value: 'All', label: 'All Categories' },
              ...ITEM_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
            className="sm:w-52"
          />
        </div>

        {/* Layer Toggles */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={showFound}
              onChange={(e) => setShowFound(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" aria-hidden="true" />
            Found ({filteredFound.length})
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={showLost}
              onChange={(e) => setShowLost(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-600"
            />
            <span className="h-2.5 w-2.5 rounded-full bg-rose-600" aria-hidden="true" />
            Lost ({filteredLost.length})
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={showBlocks}
              onChange={(e) => setShowBlocks(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-slate-900"
            />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-900 dark:bg-slate-200" aria-hidden="true" />
            Desks ({filteredBlocks.length})
          </label>
        </div>
      </div>

      {/* Map + Campus Block Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[460px] lg:min-h-[540px] relative">
          <div
            ref={mapContainerRef}
            data-testid="campus-leaflet-map"
            className="h-[460px] lg:h-[540px] w-full"
          />
        </div>

        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col max-h-[540px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              Campus Desks (Sample Locations)
            </h2>
            <span className="font-mono text-xs text-slate-400">{filteredBlocks.length}</span>
          </div>

          <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1">
            {filteredBlocks.map((block) => {
              const blockFoundCount = filteredFound.filter(
                (i) => i.campusBlock === block.name
              ).length;
              const active = selectedBlockId === block.id;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => focusBlock(block.id, block.coordinates)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {block.name}
                    </span>
                    <span className="font-mono text-xs text-blue-600 dark:text-blue-400 font-semibold tabular-nums">
                      {blockFoundCount} found
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {block.deskLocation}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">{block.openHours}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Link
              to="/explore"
              className="block w-full rounded-xl bg-slate-900 dark:bg-white py-2.5 text-center text-xs font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
            >
              Browse All Found Items
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
