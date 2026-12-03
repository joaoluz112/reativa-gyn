import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import {
  Layers,
  ChevronDown,
  Crosshair,
  ThermometerSun,
  HelpCircle,
} from 'lucide-react';

const POLO_VIEWS = {
  todos: { center: [-49.2468, -16.6752], zoom: 14.3 },
  'Fase 01': { center: [-49.2416, -16.6762], zoom: 15.0 },
  'Perímetro Ampliado': { center: [-49.2535, -16.6745], zoom: 14.9 },
};

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function UrbanMap({
  geojson,
  perimetros,
  properties,
  reports,
  heritage,
  clima,
  selectedHex,
  onSelectHex,
  onSelectProperty,
  polo,
  turno,
  tipoEspaco = 'todos',
  focusTarget,
  pickingLocation,
  onPickLocation,
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const popupRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Encapsulated floating popovers (closed by default for a serene, uncluttered map)
  const [layersOpen, setLayersOpen] = useState(false);
  const [legendExpanded, setLegendExpanded] = useState(false);

  const [layers, setLayers] = useState({
    hexagons: true,
    perimetros: true,
    comercial: true,
    vazios: true,
    reports: true,
    heritage: false,
  });

  // Init MapLibre once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: POLO_VIEWS.todos.center,
      zoom: POLO_VIEWS.todos.zoom,
      pitch: 16,
      attributionControl: false,
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

    map.on('load', () => {
      map.addSource('hexagons', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'hex-fill',
        type: 'fill',
        source: 'hexagons',
        paint: {
          'fill-color': [
            'interpolate',
            ['linear'],
            ['coalesce', ['get', 'match_score'], 50],
            30, '#FBFFF4',
            52, '#B3D8A8',
            70, '#A3D1C6',
            86, '#3D8D7A',
          ],
          'fill-opacity': 0.58,
        },
      });

      map.addLayer({
        id: 'hex-outline',
        type: 'line',
        source: 'hexagons',
        paint: {
          'line-color': '#3D8D7A',
          'line-width': 0.75,
          'line-opacity': 0.55,
        },
      });

      map.addLayer({
        id: 'hex-selected',
        type: 'line',
        source: 'hexagons',
        filter: ['==', ['get', 'h3_id'], ''],
        paint: {
          'line-color': '#163029',
          'line-width': 3.2,
        },
      });

      // Official Figura 04 Perimeters (Distrito de Inovação = azul sólido, Fase 01 = laranja tracejado)
      map.addSource('perimetros', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'perimetro-distrito',
        type: 'line',
        source: 'perimetros',
        filter: ['==', ['get', 'id'], 'distrito_inovacao'],
        paint: {
          'line-color': '#1D4ED8',
          'line-width': 2.8,
          'line-opacity': 0.9,
        },
      });

      map.addLayer({
        id: 'perimetro-fase01',
        type: 'line',
        source: 'perimetros',
        filter: ['==', ['get', 'id'], 'fase_01'],
        paint: {
          'line-color': '#EA580C',
          'line-width': 2.5,
          'line-dasharray': [3, 2],
          'line-opacity': 0.95,
        },
      });

      map.addSource('heritage', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      });

      map.addLayer({
        id: 'heritage-fill',
        type: 'fill',
        source: 'heritage',
        layout: { visibility: 'none' },
        paint: { 'fill-color': '#B45309', 'fill-opacity': 0.24 },
      });

      map.addLayer({
        id: 'heritage-points',
        type: 'circle',
        source: 'heritage',
        layout: { visibility: 'none' },
        paint: {
          'circle-radius': 6,
          'circle-color': '#B45309',
          'circle-stroke-color': '#FBFFF4',
          'circle-stroke-width': 2,
        },
      });

      const popup = new maplibregl.Popup({
        closeButton: false,
        closeOnClick: false,
        offset: 12,
      });
      popupRef.current = popup;

      map.on('mousemove', 'hex-fill', (e) => {
        map.getCanvas().style.cursor = 'pointer';
        const feat = e.features?.[0];
        if (!feat) return;
        const p = feat.properties;
        const score = p.match_score ?? '—';
        popup
          .setLngLat(e.lngLat)
          .setHTML(`
            <div style="min-width:155px">
              <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#3D8D7A">${escapeHtml(p.polo)}</div>
              <div style="font-size:13px;font-weight:700;color:#163029;margin-top:1px">${escapeHtml(p.bairro)}</div>
              <div style="margin-top:4px;font-size:12px;color:#4A665E">
                Match: <strong style="color:#3D8D7A">${escapeHtml(score)}/100</strong>
              </div>
            </div>
          `)
          .addTo(map);
      });

      map.on('mouseleave', 'hex-fill', () => {
        map.getCanvas().style.cursor = '';
        popup.remove();
      });

      setMapReady(true);
    });

    mapRef.current = map;
    return () => {
      markersRef.current.forEach((m) => m.remove());
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Click handler
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const handleClick = (e) => {
      setLayersOpen(false);
      if (pickingLocation) {
        onPickLocation({ lat: Number(e.lngLat.lat.toFixed(6)), lon: Number(e.lngLat.lng.toFixed(6)) });
        return;
      }
      const features = map.queryRenderedFeatures(e.point, { layers: ['hex-fill'] });
      if (features.length > 0) {
        const h3Id = features[0].properties.h3_id;
        const fullFeat = geojson?.features?.find((f) => f.properties.h3_id === h3Id);
        if (fullFeat) onSelectHex(fullFeat.properties);
      }
    };

    map.on('click', handleClick);
    map.getCanvas().style.cursor = pickingLocation ? 'crosshair' : '';
    return () => map.off('click', handleClick);
  }, [mapReady, pickingLocation, geojson, onSelectHex, onPickLocation]);

  // Update GeoJSON source
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !geojson) return;
    const src = map.getSource('hexagons');
    if (src) src.setData(geojson);
  }, [geojson, mapReady]);

  // Update Perimeters source (Figura 04)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !perimetros) return;
    const src = map.getSource('perimetros');
    if (src) src.setData(perimetros);
  }, [perimetros, mapReady]);

  // Update Heritage source
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !heritage) return;
    const src = map.getSource('heritage');
    if (src) src.setData(heritage);
  }, [heritage, mapReady]);

  // ResizeObserver for smooth docking
  useEffect(() => {
    const map = mapRef.current;
    const container = mapContainerRef.current;
    if (!map || !container || !mapReady) return;
    const ro = new ResizeObserver(() => map.resize());
    ro.observe(container);
    return () => ro.disconnect();
  }, [mapReady]);

  // Selected hex highlight & opacity
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !map.isStyleLoaded()) return;
    if (map.getLayer('hex-selected')) {
      map.setFilter('hex-selected', ['==', ['get', 'h3_id'], selectedHex?.h3_id || '']);
    }
    if (map.getLayer('hex-fill')) {
      map.setPaintProperty('hex-fill', 'fill-opacity', turno === 'noite' ? 0.72 : 0.58);
    }
  }, [selectedHex, turno, mapReady]);

  // Layer visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !map.isStyleLoaded()) return;
    if (map.getLayer('hex-fill')) map.setLayoutProperty('hex-fill', 'visibility', layers.hexagons ? 'visible' : 'none');
    if (map.getLayer('hex-outline')) map.setLayoutProperty('hex-outline', 'visibility', layers.hexagons ? 'visible' : 'none');
    if (map.getLayer('hex-selected')) map.setLayoutProperty('hex-selected', 'visibility', layers.hexagons ? 'visible' : 'none');
    if (map.getLayer('perimetro-distrito')) map.setLayoutProperty('perimetro-distrito', 'visibility', layers.perimetros ? 'visible' : 'none');
    if (map.getLayer('perimetro-fase01')) map.setLayoutProperty('perimetro-fase01', 'visibility', layers.perimetros ? 'visible' : 'none');
    if (map.getLayer('heritage-fill')) map.setLayoutProperty('heritage-fill', 'visibility', layers.heritage ? 'visible' : 'none');
    if (map.getLayer('heritage-points')) map.setLayoutProperty('heritage-points', 'visibility', layers.heritage ? 'visible' : 'none');
  }, [layers, mapReady]);

  // Fly to Polo
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const view = POLO_VIEWS[polo] || POLO_VIEWS.todos;
    map.flyTo({ center: view.center, zoom: view.zoom, duration: 850 });
  }, [polo, mapReady]);

  // Fly to focusTarget
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !focusTarget) return;
    map.flyTo({ center: [focusTarget.lon, focusTarget.lat], zoom: focusTarget.zoom || 14.3, duration: 800 });
  }, [focusTarget, mapReady]);

  // Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (properties?.length) {
      properties.forEach((prop) => {
        if (polo !== 'todos' && prop.polo !== polo) return;
        const cat = prop.categoria_imovel || 'comercial';
        if (tipoEspaco !== 'todos' && cat !== tipoEspaco) return;
        const isVazio = cat === 'lote_vazio' || cat === 'apartamento_vazio';
        if (isVazio && !layers.vazios) return;
        if (!isVazio && !layers.comercial) return;

        // Outer wrapper owned exclusively by MapLibre (transform translate); inner button handles hover scale safely
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'cursor: pointer;';

        const el = document.createElement('button');
        el.type = 'button';
        const catLabel =
          cat === 'lote_vazio' ? 'Lote Vazio' : cat === 'apartamento_vazio' ? 'Apto Vazio' : 'Comercial';
        el.title = `[${catLabel}] ${prop.titulo}`;

        const bg =
          cat === 'apartamento_vazio'
            ? '#163029'
            : prop.selo_nivel === 'verde'
              ? '#3D8D7A'
              : prop.selo_nivel === 'amarelo'
                ? '#D97706'
                : '#C2410C';

        const borderStyle =
          cat === 'lote_vazio'
            ? '2px dashed #FBFFF4'
            : cat === 'apartamento_vazio'
              ? '2px solid #B3D8A8'
              : '2px solid #FBFFF4';

        el.style.cssText = `
          width: 28px; height: 28px; border-radius: ${cat === 'lote_vazio' ? '8px' : cat === 'apartamento_vazio' ? '999px' : '10px'};
          background: ${bg}; color: #FBFFF4; border: ${borderStyle};
          box-shadow: 0 3px 10px rgba(22,48,41,0.28);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 800; cursor: pointer;
          transition: transform 150ms ease, box-shadow 150ms ease;
        `;
        el.textContent =
          cat === 'lote_vazio' ? 'L' : cat === 'apartamento_vazio' ? 'A' : prop.compartilhavel ? '⬡' : '⌂';
        el.onmouseenter = () => {
          el.style.transform = 'scale(1.18)';
          el.style.boxShadow = '0 6px 16px rgba(22,48,41,0.38)';
        };
        el.onmouseleave = () => {
          el.style.transform = 'scale(1)';
          el.style.boxShadow = '0 3px 10px rgba(22,48,41,0.28)';
        };
        el.onclick = (ev) => {
          ev.stopPropagation();
          onSelectProperty(prop);
        };
        wrapper.appendChild(el);
        markersRef.current.push(
          new maplibregl.Marker({ element: wrapper }).setLngLat([prop.lon, prop.lat]).addTo(map)
        );
      });
    }

    if (layers.reports && reports?.length) {
      reports.forEach((rep) => {
        if (polo !== 'todos' && rep.polo !== polo) return;
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'cursor: pointer;';

        const el = document.createElement('button');
        el.type = 'button';
        el.title = `[Colaborativo] ${rep.titulo}`;
        const isLotRep = rep.tipo === 'lote_vazio';
        const isAptRep = rep.tipo === 'apartamento_vazio';
        const ring = rep.tipo === 'problema' ? '#DC2626' : isLotRep || isAptRep ? '#3D8D7A' : '#0284C7';
        el.style.cssText = `
          width: 23px; height: 23px; border-radius: ${isLotRep ? '6px' : '999px'};
          background: #FBFFF4; color: ${ring}; border: 2px ${isLotRep ? 'dashed' : 'solid'} ${ring};
          box-shadow: 0 2px 8px rgba(22,48,41,0.22);
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; cursor: pointer;
          transition: transform 150ms ease;
        `;
        el.textContent = rep.tipo === 'problema' ? '!' : isLotRep ? 'L' : isAptRep ? 'A' : '+';
        el.onmouseenter = () => (el.style.transform = 'scale(1.18)');
        el.onmouseleave = () => (el.style.transform = 'scale(1)');
        el.onclick = (ev) => {
          ev.stopPropagation();
          if (geojson?.features?.length) {
            let best = geojson.features[0].properties;
            let bestD = Infinity;
            for (const f of geojson.features) {
              const p = f.properties;
              const d = (p.lat - rep.lat) ** 2 + (p.lon - rep.lon) ** 2;
              if (d < bestD) {
                bestD = d;
                best = p;
              }
            }
            onSelectHex(best);
          }
        };
        wrapper.appendChild(el);
        markersRef.current.push(
          new maplibregl.Marker({ element: wrapper }).setLngLat([rep.lon, rep.lat]).addTo(map)
        );
      });
    }
  }, [properties, reports, layers, polo, tipoEspaco, mapReady, geojson, onSelectHex, onSelectProperty]);

  const seca = clima?.seca_agosto;
  const activeLayerCount = Object.values(layers).filter(Boolean).length;
  const comercialCount = (properties || []).filter((p) => (p.categoria_imovel || 'comercial') === 'comercial').length;
  const vaziosCount = (properties || []).filter((p) => p.categoria_imovel === 'lote_vazio' || p.categoria_imovel === 'apartamento_vazio').length;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mapContainerRef} className="h-full w-full" />

      {turno === 'noite' && (
        <div className="pointer-events-none absolute inset-0 bg-[#163029]/12 transition-opacity" />
      )}

      {pickingLocation && (
        <div className="absolute left-1/2 top-4 z-20 -translate-x-1/2 flex items-center gap-2 rounded-full bg-[#3D8D7A] px-4 py-2 text-xs font-bold text-[#FBFFF4] shadow-lg">
          <Crosshair className="h-4 w-4 animate-pulse" />
          Toque no mapa para marcar o local
        </div>
      )}

      {/* Encapsulated Single Layer Control Popover (Top-Left) */}
      <div className="absolute left-3 top-3 z-10 sm:left-4 sm:top-4">
        <button
          type="button"
          onClick={() => setLayersOpen((v) => !v)}
          className="flex items-center gap-2 rounded-2xl border border-[#A3D1C6] bg-[#FBFFF4]/95 px-3.5 py-2 text-xs font-bold text-[#163029] shadow-md backdrop-blur transition hover:border-[#3D8D7A]"
        >
          <Layers className="h-4 w-4 text-[#3D8D7A]" />
          <span>Camadas</span>
          <span className="rounded-full bg-[#B3D8A8]/70 px-1.5 py-0.5 text-[10px] font-extrabold text-[#163029]">
            {activeLayerCount}
          </span>
          <ChevronDown className={`h-3.5 w-3.5 text-[#4A665E] transition ${layersOpen ? 'rotate-180' : ''}`} />
        </button>

        {layersOpen && (
          <div className="mt-2 w-64 rounded-2xl border border-[#A3D1C6] bg-[#FBFFF4]/98 p-3.5 shadow-xl backdrop-blur">
            <div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#3D8D7A]">
              Exibir no mapa
            </div>
            <div className="space-y-2 text-xs">
              {[
                { key: 'hexagons', label: 'Micro-polígonos de Match' },
                { key: 'perimetros', label: 'Perímetros (Distrito & Fase 01)' },
                { key: 'vazios', label: `Lotes & Aptos Vazios (${vaziosCount})` },
                { key: 'comercial', label: `Comerciais & Galpões (${comercialCount})` },
                { key: 'reports', label: `Relatos da Comunidade (${reports?.length || 0})` },
                { key: 'heritage', label: 'Patrimônio IPHAN' },
              ].map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1 hover:bg-[#B3D8A8]/25">
                  <span className="font-medium text-[#163029]">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={layers[item.key]}
                    onChange={() => setLayers((l) => ({ ...l, [item.key]: !l[item.key] }))}
                    className="h-4 w-4 accent-[#3D8D7A]"
                  />
                </label>
              ))}
            </div>

            {seca && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#B3D8A8] bg-[#B3D8A8]/20 p-2.5 text-[11px] text-[#4A665E]">
                <ThermometerSun className="mt-0.5 h-4 w-4 shrink-0 text-[#3D8D7A]" />
                <div>
                  <div className="font-bold text-[#163029]">Clima Goiânia (Open-Meteo)</div>
                  <div>Seca até {seca.temp_max}°C · mín. {seca.umidade_min}% umidade</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Minimal Collapsible Legend Pill (Bottom-Left) */}
      <div className="absolute bottom-3 left-3 z-10 max-w-[calc(100%-64px)] rounded-2xl border border-[#A3D1C6] bg-[#FBFFF4]/95 px-3 py-2 shadow-md backdrop-blur sm:bottom-4 sm:left-4">
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-bold text-[#163029]">Match</span>
          <div
            className="h-2 w-20 rounded-full border border-[#A3D1C6]"
            style={{
              background: 'linear-gradient(90deg, #FBFFF4 0%, #B3D8A8 35%, #A3D1C6 65%, #3D8D7A 100%)',
            }}
          />
          <button
            type="button"
            onClick={() => setLegendExpanded((v) => !v)}
            className="flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[11px] font-bold text-[#3D8D7A] hover:bg-[#B3D8A8]/35"
            title="Ver legenda dos ícones"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{legendExpanded ? 'Ocultar' : 'Ícones'}</span>
          </button>
        </div>

        {legendExpanded && (
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#A3D1C6]/50 pt-2 text-[11px] text-[#4A665E]">
            <span className="flex items-center gap-1">
              <span className="inline-block h-0.5 w-3.5 bg-[#1D4ED8]" /> Distrito
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-[#EA580C]" /> Fase 01
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded border border-dashed border-[#FBFFF4] bg-[#3D8D7A] text-[9px] font-extrabold text-[#FBFFF4]">L</span> Lote
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#B3D8A8] bg-[#163029] text-[9px] font-extrabold text-[#FBFFF4]">A</span> Apto
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-full border-2 border-[#0284C7] bg-[#FBFFF4]" /> Relato
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
