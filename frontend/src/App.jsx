import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Hexagon,
  Sun,
  Moon,
  Clock,
  PlusCircle,
  Briefcase,
  Home,
  Laptop,
  ShoppingBag,
  Sparkles,
  Users,
  ArrowRight,
  CheckCircle2,
  Map as MapIcon,
  SlidersHorizontal,
  ChevronDown,
  QrCode,
} from 'lucide-react';
import { api } from './api';
import UrbanMap from './components/UrbanMap';
import DetailDrawer from './components/DetailDrawer';
import ReportModal from './components/ReportModal';
import QrModal from './components/QrModal';

const PROFILE_MODES = [
  { id: 'morar', label: 'Morar', Icon: Home, defaultCat: 'moradia', question: 'Que tipo de moradia você busca?' },
  { id: 'empreender', label: 'Empreender', Icon: Briefcase, defaultCat: 'padaria', question: 'Qual atividade você quer abrir?' },
  { id: 'trabalhar', label: 'Trabalhar', Icon: Laptop, defaultCat: 'coworking', question: 'Onde/como você quer trabalhar?' },
  { id: 'consumir', label: 'Consumir', Icon: ShoppingBag, defaultCat: 'consumo_gastronomia', question: 'O que você quer aproveitar na região?' },
];

const CATEGORIES_BY_PROFILE = {
  morar: [
    { id: 'moradia', label: 'Moradia / Apartamento (Qualidade de vida)' },
    { id: 'coliving', label: 'Coliving Estudantil / Compartilhado' },
  ],
  empreender: [
    { id: 'padaria', label: 'Padaria / Confeitaria' },
    { id: 'lavanderia', label: 'Lavanderia' },
    { id: 'cafeteria', label: 'Cafeteria / Lanches' },
    { id: 'farmacia', label: 'Farmácia / Drogaria' },
    { id: 'beleza', label: 'Salão de Beleza / Barbearia' },
    { id: 'mercado', label: 'Minimercado / Hortifrúti' },
    { id: 'restaurante', label: 'Restaurante / Bar' },
    { id: 'grafica', label: 'Gráfica / Papelaria' },
    { id: 'academia', label: 'Academia / Estúdio' },
    { id: 'clinica', label: 'Clínica / Consultório' },
  ],
  trabalhar: [
    { id: 'coworking', label: 'Coworking / Mesa Compartilhada' },
    { id: 'trabalho_hibrido', label: 'Escritório Híbrido / Equipe' },
    { id: 'clinica', label: 'Consultório / Saúde' },
    { id: 'grafica', label: 'Estúdio Criativo / Serviços' },
  ],
  consumir: [
    { id: 'consumo_gastronomia', label: 'Gastronomia, Cafés & Bares' },
    { id: 'consumo_cultura', label: 'Cultura, Lazer & Feiras' },
    { id: 'consumo_servicos', label: 'Serviços & Compras do Dia a Dia' },
  ],
};

export default function App() {
  const [overview, setOverview] = useState(null);
  const [properties, setProperties] = useState([]);
  const [reports, setReports] = useState([]);
  const [matchResult, setMatchResult] = useState(null);
  const [loadingMatch, setLoadingMatch] = useState(true);

  const [params, setParams] = useState({
    perfil: 'empreender',
    categoria: 'padaria',
    turno: 'dia',
    orcamento: 3500,
    polo: 'todos',
    prioridade: 'demanda',
    isLocal: false,
    deslocamento: 'onibus',
    tipo_espaco: 'todos',
  });

  // Progressive disclosure: advanced filters collapsed by default
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedHex, setSelectedHex] = useState(null);
  const [highlightedPropId, setHighlightedPropId] = useState(null);
  const [focusTarget, setFocusTarget] = useState(null);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [pickingLocation, setPickingLocation] = useState(false);
  const [pickedCoords, setPickedCoords] = useState(null);
  const [mobileView, setMobileView] = useState('sidebar');

  const [toast, setToast] = useState(null);
  const matchAbortRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(() => {
    api
      .overview()
      .then((data) => {
        setOverview(data);
        setProperties(data.imoveis || []);
        setReports(data.reportes || []);
      })
      .catch((err) => showToast(`Erro ao conectar à API: ${err.message}`));
  }, [showToast]);

  const runMatch = useCallback(
    async (nextParams) => {
      if (matchAbortRef.current) matchAbortRef.current.abort();
      const controller = new AbortController();
      matchAbortRef.current = controller;

      setLoadingMatch(true);
      try {
        const res = await api.match(nextParams, controller.signal);
        setMatchResult(res);
        setSelectedHex((prev) => {
          if (!prev) return null;
          const updated = res.geojson?.features?.find((f) => f.properties.h3_id === prev.h3_id);
          return updated ? updated.properties : prev;
        });
      } catch (err) {
        if (err.name !== 'AbortError') showToast(`Erro no Match: ${err.message}`);
      } finally {
        if (!controller.signal.aborted) setLoadingMatch(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    const timer = setTimeout(() => runMatch(params), 140);
    return () => clearTimeout(timer);
  }, [params, runMatch]);

  const applyPersona = (persona) => {
    if (persona === 'ana') {
      setParams({
        perfil: 'empreender',
        categoria: 'padaria',
        turno: 'dia',
        orcamento: 3600,
        polo: 'Fase 01',
        prioridade: 'demanda',
        isLocal: false,
        deslocamento: 'onibus',
        tipo_espaco: 'todos',
      });
      showToast('Exemplo: Ana quer empreender com padaria na Fase 01.');
    } else if (persona === 'carlos') {
      setParams({
        perfil: 'empreender',
        categoria: 'lavanderia',
        turno: 'ambos',
        orcamento: 2200,
        polo: 'Fase 01',
        prioridade: 'custo',
        isLocal: true,
        deslocamento: 'onibus',
        tipo_espaco: 'lote_vazio',
      });
      showToast('Exemplo: Carlos busca lote vazio modular na Fase 01 (Praça da Bíblia).');
    } else if (persona === 'lucas') {
      setParams({
        perfil: 'morar',
        categoria: 'moradia',
        turno: 'ambos',
        orcamento: 1800,
        polo: 'Perímetro Ampliado',
        prioridade: 'acesso',
        isLocal: true,
        deslocamento: 'onibus',
        tipo_espaco: 'apartamento_vazio',
      });
      showToast('Exemplo: Lucas busca apartamento vazio para morar no Centro.');
    } else if (persona === 'marina') {
      setParams({
        perfil: 'trabalhar',
        categoria: 'coworking',
        turno: 'dia',
        orcamento: 1600,
        polo: 'todos',
        prioridade: 'acesso',
        isLocal: false,
        deslocamento: 'onibus',
        tipo_espaco: 'comercial',
      });
      showToast('Exemplo: Marina busca coworking ou sala compartilhada para trabalhar.');
    } else if (persona === 'sofia') {
      setParams({
        perfil: 'consumir',
        categoria: 'consumo_gastronomia',
        turno: 'noite',
        orcamento: 3500,
        polo: 'todos',
        prioridade: 'seguranca',
        isLocal: false,
        deslocamento: 'pe',
        tipo_espaco: 'todos',
      });
      showToast('Exemplo: Sofia quer descobrir áreas ativas para gastronomia e cultura.');
    }
    setFiltersOpen(false);
  };

  const handleSelectTopCard = (item) => {
    setHighlightedPropId(null);
    setSelectedHex(item);
    setMobileView('map');
    setFocusTarget({ lat: item.lat, lon: item.lon, zoom: 14.4, ts: Date.now() });
  };

  const handleSelectProperty = (prop) => {
    const feat =
      matchResult?.geojson?.features?.find((f) => f.properties.h3_id === prop.h3_id) ||
      matchResult?.geojson?.features?.find((f) => f.properties.bairro === prop.bairro);
    if (feat) setSelectedHex(feat.properties);
    setHighlightedPropId(prop.id);
    setMobileView('map');
    setFocusTarget({ lat: prop.lat, lon: prop.lon, zoom: 14.8, ts: Date.now() });
  };

  const handleReportCreated = (created) => {
    setReports((prev) => [created, ...prev]);
    setMobileView('map');
    setFocusTarget({ lat: created.lat, lon: created.lon, zoom: 14.7, ts: Date.now() });
    showToast(`Publicado ao vivo em ${created.bairro}!`);
    runMatch(params);
  };

  const handleConfirmReport = async (reportId) => {
    try {
      const updated = await api.confirmReport(reportId);
      setReports((prev) => prev.map((r) => (r.id === reportId ? updated : r)));
      showToast(`Relato confirmado (${updated.confirmacoes} confirmações).`);
      runMatch(params);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleInterestSubmitted = (propertyId, count, msg) => {
    setProperties((prev) => prev.map((p) => (p.id === propertyId ? { ...p, interessados: count } : p)));
    showToast(msg);
  };

  const activeMode = PROFILE_MODES.find((m) => m.id === params.perfil) || PROFILE_MODES[1];
  const categoryOptions = CATEGORIES_BY_PROFILE[params.perfil] || CATEGORIES_BY_PROFILE.empreender;
  const turnoLabel = params.turno === 'noite' ? 'Noite' : params.turno === 'ambos' ? '24h' : 'Dia';

  return (
    <div className="flex h-screen w-screen flex-col bg-[#FBFFF4] text-[#163029]">
      {/* Clean Minimal Topbar (3 elements only) */}
      <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#A3D1C6]/80 bg-[#FBFFF4] px-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3D8D7A] text-[#FBFFF4]">
            <Hexagon className="h-5 w-5 fill-[#B3D8A8]/30" />
          </div>
          <h1 className="font-display text-base font-extrabold tracking-tight text-[#163029] sm:text-lg">
            Reativa <span className="text-[#3D8D7A]">GYN</span>
          </h1>
        </div>

        {/* Center Perimeter Toggle (Região Centro Universitário) */}
        <div className="hidden items-center gap-1 rounded-xl border border-[#A3D1C6] bg-[#A3D1C6]/20 p-0.5 md:flex">
          {[
            { id: 'todos', label: 'Centro Universitário' },
            { id: 'Fase 01', label: 'Fase 01' },
            { id: 'Perímetro Ampliado', label: 'Centro Histórico' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setParams((prev) => ({ ...prev, polo: p.id }))}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                params.polo === p.id
                  ? 'bg-[#3D8D7A] text-[#FBFFF4]'
                  : 'text-[#4A665E] hover:text-[#163029]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Right Actions: QR Share + Report */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-[#A3D1C6] bg-white px-2.5 py-1.5 text-xs font-bold text-[#3D8D7A] transition hover:bg-[#B3D8A8]/30"
            title="Abrir QR Code de acesso"
          >
            <QrCode className="h-4 w-4" />
            <span className="hidden sm:inline">QR Code</span>
          </button>

          <button
            type="button"
            onClick={() => setReportModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#3D8D7A] px-3 py-1.5 text-xs font-bold text-[#FBFFF4] shadow-xs transition hover:bg-[#317363]"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Reportar</span>
          </button>
        </div>
      </header>

      {/* Mobile Switcher (< md) */}
      <div className="flex shrink-0 border-b border-[#A3D1C6] bg-[#FBFFF4] p-1.5 md:hidden">
        <button
          type="button"
          onClick={() => setMobileView('sidebar')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ${
            mobileView === 'sidebar' ? 'bg-[#3D8D7A] text-[#FBFFF4]' : 'text-[#4A665E]'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Explorar
        </button>
        <button
          type="button"
          onClick={() => setMobileView('map')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold ${
            mobileView === 'map' ? 'bg-[#3D8D7A] text-[#FBFFF4]' : 'text-[#4A665E]'
          }`}
        >
          <MapIcon className="h-3.5 w-3.5" />
          Mapa
        </button>
      </div>

      {/* Main Workspace */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Clean, Airy Left Sidebar */}
        <aside
          className={`z-10 flex w-full shrink-0 flex-col overflow-y-auto border-r border-[#A3D1C6]/80 bg-[#FBFFF4] md:w-[356px] ${
            mobileView === 'sidebar' ? 'flex' : 'hidden md:flex'
          }`}
        >
          {/* Step 1: Essential Controls Only */}
          <div className="border-b border-[#A3D1C6]/50 p-4 space-y-3.5">
            {/* 4-Category Mode Grid: Morar, Empreender, Trabalhar, Consumir */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#A3D1C6]/25 p-1.5">
              {PROFILE_MODES.map(({ id, label, Icon, defaultCat }) => {
                const active = params.perfil === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setParams((p) => ({
                        ...p,
                        perfil: id,
                        categoria: defaultCat,
                        tipo_espaco: id === 'morar' ? 'apartamento_vazio' : p.tipo_espaco === 'apartamento_vazio' ? 'todos' : p.tipo_espaco,
                      }))
                    }
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                      active
                        ? 'bg-[#3D8D7A] text-[#FBFFF4] shadow-xs'
                        : 'text-[#4A665E] hover:bg-white/60 hover:text-[#163029]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Control 1: Segment / Goal */}
            <div>
              <label className="mb-1 block text-xs font-bold text-[#163029]">
                {activeMode.question}
              </label>
              <select
                value={params.categoria}
                onChange={(e) => setParams((p) => ({ ...p, categoria: e.target.value }))}
                className="w-full rounded-xl border border-[#A3D1C6] bg-white px-3 py-2 text-xs font-semibold text-[#163029] outline-none focus:border-[#3D8D7A]"
              >
                {categoryOptions.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            {/* Control 2: Space Category */}
            <div>
              <label className="mb-1 block text-xs font-bold text-[#163029]">Tipo de espaço</label>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'lote_vazio', label: 'Lotes' },
                  { id: 'apartamento_vazio', label: 'Aptos' },
                  { id: 'comercial', label: 'Lojas' },
                ].map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setParams((p) => ({ ...p, tipo_espaco: sp.id }))}
                    className={`rounded-xl border py-1.5 text-[11px] font-bold transition ${
                      params.tipo_espaco === sp.id
                        ? 'border-[#3D8D7A] bg-[#3D8D7A] text-[#FBFFF4]'
                        : 'border-[#A3D1C6] bg-white text-[#4A665E] hover:bg-[#B3D8A8]/25'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Encapsulated Advanced Filters Accordion (Closed by default!) */}
            <div className="rounded-2xl border border-[#A3D1C6]/80 bg-white/80 overflow-hidden">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-bold text-[#163029] hover:bg-[#B3D8A8]/20"
              >
                <span className="flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#3D8D7A]" />
                  Mais filtros
                </span>
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#4A665E]">
                  {turnoLabel} · R$ {params.orcamento.toLocaleString('pt-BR')}
                  <ChevronDown className={`h-3.5 w-3.5 text-[#3D8D7A] transition ${filtersOpen ? 'rotate-180' : ''}`} />
                </span>
              </button>

              {filtersOpen && (
                <div className="space-y-3 border-t border-[#A3D1C6]/50 p-3.5 text-xs">
                  {/* Mobile Polo selector */}
                  <div className="md:hidden">
                    <label className="mb-1 block font-bold">Região de Goiânia</label>
                    <select
                      value={params.polo}
                      onChange={(e) => setParams((p) => ({ ...p, polo: e.target.value }))}
                      className="w-full rounded-xl border border-[#A3D1C6] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="todos">Distrito de Inovação Completo</option>
                      <option value="Fase 01">Polígono Fase 01 (Intervenção Direta)</option>
                      <option value="Perímetro Ampliado">Perímetro Ampliado (Setor Central)</option>
                    </select>
                  </div>

                  {/* Turno */}
                  <div>
                    <label className="mb-1 block font-bold">Horário principal</label>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: 'dia', label: 'Dia', Icon: Sun },
                        { id: 'noite', label: 'Noite', Icon: Moon },
                        { id: 'ambos', label: '24h', Icon: Clock },
                      ].map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setParams((p) => ({ ...p, turno: id }))}
                          className={`flex items-center justify-center gap-1 rounded-xl border py-1.5 text-[11px] font-bold ${
                            params.turno === id
                              ? 'border-[#3D8D7A] bg-[#3D8D7A] text-[#FBFFF4]'
                              : 'border-[#A3D1C6] bg-[#FBFFF4] text-[#4A665E]'
                          }`}
                        >
                          <Icon className="h-3 w-3" /> {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Orçamento */}
                  <div>
                    <div className="mb-1 flex justify-between font-bold">
                      <span>Orçamento mensal</span>
                      <span className="text-[#3D8D7A]">R$ {params.orcamento.toLocaleString('pt-BR')}</span>
                    </div>
                    <input
                      type="range"
                      min={1200}
                      max={6000}
                      step={200}
                      value={params.orcamento}
                      onChange={(e) => setParams((p) => ({ ...p, orcamento: Number(e.target.value) }))}
                      className="w-full accent-[#3D8D7A]"
                    />
                  </div>

                  {/* Prioridade */}
                  <div>
                    <label className="mb-1 block font-bold">O que pesa mais?</label>
                    <select
                      value={params.prioridade}
                      onChange={(e) => setParams((p) => ({ ...p, prioridade: e.target.value }))}
                      className="w-full rounded-xl border border-[#A3D1C6] bg-[#FBFFF4] px-2.5 py-1.5 text-xs"
                    >
                      <option value="demanda">Maior demanda</option>
                      <option value="custo">Menor aluguel</option>
                      <option value="acesso">Acesso e ônibus</option>
                      <option value="seguranca">Iluminação e conforto</option>
                    </select>
                  </div>

                  {/* Deslocamento (Morar / Trabalhar / Consumir) */}
                  {params.perfil !== 'empreender' && (
                    <div>
                      <label className="mb-1 block font-bold">Como você se desloca?</label>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'onibus', label: 'Ônibus' },
                          { id: 'pe', label: 'A pé' },
                          { id: 'carro', label: 'Carro' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setParams((p) => ({ ...p, deslocamento: opt.id }))}
                            className={`rounded-xl border py-1.5 text-[11px] font-bold ${
                              params.deslocamento === opt.id
                                ? 'border-[#3D8D7A] bg-[#3D8D7A] text-[#FBFFF4]'
                                : 'border-[#A3D1C6] bg-[#FBFFF4] text-[#4A665E]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Local Priority */}
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#B3D8A8] bg-[#B3D8A8]/25 p-2.5">
                    <input
                      type="checkbox"
                      checked={params.isLocal}
                      onChange={(e) => setParams((p) => ({ ...p, isLocal: e.target.checked }))}
                      className="h-4 w-4 accent-[#3D8D7A]"
                    />
                    <span className="flex items-center gap-1 font-bold text-[#163029]">
                      <Users className="h-3.5 w-3.5 text-[#3D8D7A]" />
                      Sou morador/negócio local
                    </span>
                  </label>

                  {/* Demo Presets */}
                  <div className="border-t border-[#A3D1C6]/50 pt-2.5">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#4A665E]">
                      Exemplos rápidos
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => applyPersona('ana')} className="rounded-full border border-[#A3D1C6] bg-[#FBFFF4] px-2.5 py-1 text-[11px] font-semibold hover:border-[#3D8D7A]">Ana · Empreender</button>
                      <button type="button" onClick={() => applyPersona('lucas')} className="rounded-full border border-[#A3D1C6] bg-[#FBFFF4] px-2.5 py-1 text-[11px] font-semibold hover:border-[#3D8D7A]">Lucas · Morar</button>
                      <button type="button" onClick={() => applyPersona('marina')} className="rounded-full border border-[#A3D1C6] bg-[#FBFFF4] px-2.5 py-1 text-[11px] font-semibold hover:border-[#3D8D7A]">Marina · Trabalhar</button>
                      <button type="button" onClick={() => applyPersona('sofia')} className="rounded-full border border-[#A3D1C6] bg-[#FBFFF4] px-2.5 py-1 text-[11px] font-semibold hover:border-[#3D8D7A]">Sofia · Consumir</button>
                      <button type="button" onClick={() => applyPersona('carlos')} className="rounded-full border border-[#A3D1C6] bg-[#FBFFF4] px-2.5 py-1 text-[11px] font-semibold hover:border-[#3D8D7A]">Carlos · Lote Fase 01</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Clean, Spacious Top 3 Recommendations */}
          <div className="flex-1 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-[#163029]">
                <Sparkles className="h-4 w-4 text-[#3D8D7A]" />
                Melhores áreas para você
              </h2>
              <span className="text-[11px] text-[#4A665E]">
                {loadingMatch ? '...' : `${matchResult?.total_areas || 0} áreas`}
              </span>
            </div>

            <div className="space-y-2.5">
              {(matchResult?.top3 || []).map((item, idx) => {
                const isSelected = selectedHex?.h3_id === item.h3_id;
                const emptySummary = [
                  item.lotes_vazios_count > 0 ? `${item.lotes_vazios_count} lote(s)` : null,
                  item.apartamentos_vazios_count > 0 ? `${item.apartamentos_vazios_count} apto(s)` : null,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <button
                    key={item.h3_id}
                    type="button"
                    onClick={() => handleSelectTopCard(item)}
                    className={`w-full rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-[#3D8D7A] bg-[#B3D8A8]/25 ring-2 ring-[#3D8D7A]/20'
                        : 'border-[#A3D1C6]/80 bg-white/90 hover:border-[#3D8D7A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#3D8D7A]">
                          #{idx + 1} · {item.polo}
                        </div>
                        <div className="truncate font-display text-sm font-extrabold text-[#163029]">
                          {item.bairro}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-xl bg-[#3D8D7A] px-2.5 py-1 font-display text-sm font-extrabold text-[#FBFFF4]">
                        {item.match_score}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#4A665E]">
                      <span className="truncate">
                        {emptySummary ||
                          (params.perfil === 'morar'
                            ? `${item.servicos_essenciais_count ?? 0} serviços`
                            : params.perfil === 'trabalhar'
                              ? `${item.polos_trabalho_count ?? 0} polos de trabalho`
                              : params.perfil === 'consumir'
                                ? `${item.opcoes_consumo_count ?? 0} opções lazer/cafés`
                                : `${item.concorrentes_selecionados} concorrente(s)`)}
                        {' · '}
                        {item.pontos_onibus} ônibus · ~R$ {item.aluguel_m2_est}/m²
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#3D8D7A]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Map + Detail Drawer */}
        <div className={`relative flex-1 overflow-hidden ${mobileView === 'map' ? 'flex' : 'hidden md:flex'}`}>
          <main className="relative flex-1 overflow-hidden">
            <UrbanMap
              geojson={matchResult?.geojson}
              perimetros={overview?.perimetros}
              properties={properties}
              reports={reports}
              heritage={overview?.patrimonio}
              clima={overview?.clima}
              selectedHex={selectedHex}
              onSelectHex={(hx) => {
                setHighlightedPropId(null);
                setSelectedHex(hx);
              }}
              onSelectProperty={handleSelectProperty}
              polo={params.polo}
              turno={params.turno}
              tipoEspaco={params.tipo_espaco}
              focusTarget={focusTarget}
              pickingLocation={pickingLocation}
              onPickLocation={(coords) => {
                setPickedCoords(coords);
                setPickingLocation(false);
                setReportModalOpen(true);
              }}
            />
          </main>

          <DetailDrawer
            hex={selectedHex}
            properties={properties}
            reports={reports}
            gazettes={overview?.diario_oficial}
            matchParams={params}
            highlightedPropertyId={highlightedPropId}
            onClose={() => {
              setSelectedHex(null);
              setHighlightedPropId(null);
            }}
            onConfirmReport={handleConfirmReport}
            onInterestSubmitted={handleInterestSubmitted}
          />
        </div>
      </div>

      <ReportModal
        isOpen={reportModalOpen}
        pickedCoords={pickedCoords}
        onStartPickOnMap={() => {
          setReportModalOpen(false);
          setMobileView('map');
          setPickingLocation(true);
        }}
        onClose={() => setReportModalOpen(false)}
        onCreated={handleReportCreated}
      />

      <QrModal isOpen={qrModalOpen} onClose={() => setQrModalOpen(false)} />

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-2xl border border-[#B3D8A8] bg-[#163029] px-4 py-2.5 text-xs font-semibold text-[#FBFFF4] shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#B3D8A8]" />
          {toast}
        </div>
      )}
    </div>
  );
}
