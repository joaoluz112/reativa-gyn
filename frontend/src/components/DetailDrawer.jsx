import React, { useEffect, useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Building2,
  Users,
  Bus,
  Sun,
  Moon,
  Trees,
  Car,
  ThumbsUp,
  FileText,
  ExternalLink,
  Store,
  Send,
  ChevronDown,
} from 'lucide-react';
import { api } from '../api';

const CHECKLIST_LABELS = {
  telhado: 'telhado',
  eletrica: 'elétrica',
  hidraulica: 'hidráulica',
  piso: 'piso',
  acessibilidade: 'acessibilidade',
  fachada: 'fachada',
  fechamento: 'fechamento/muro',
  terraplanagem: 'terraplanagem',
  agua_esgoto: 'água/esgoto',
  energia: 'energia',
  calcada: 'calçada',
  documentacao: 'documentação',
  pintura: 'pintura',
  condominio: 'condomínio em dia',
};

const SPACE_CATEGORY_BADGES = {
  lote_vazio: { label: 'Lote Vazio', cls: 'bg-[#3D8D7A] text-[#FBFFF4] border-[#3D8D7A]' },
  apartamento_vazio: { label: 'Apto Vazio', cls: 'bg-[#163029] text-[#B3D8A8] border-[#163029]' },
  comercial: { label: 'Comercial', cls: 'bg-[#A3D1C6]/45 text-[#163029] border-[#A3D1C6]' },
};

function ProvenancePill({ origem }) {
  const styles = {
    Oficial: 'bg-[#B3D8A8]/55 text-[#163029] border-[#B3D8A8]',
    Estimado: 'bg-[#A3D1C6]/45 text-[#163029] border-[#A3D1C6]',
    Colaborativo: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${styles[origem] || styles.Estimado}`}>
      {origem}
    </span>
  );
}

function ReadinessBadge({ selo, nivel }) {
  const map = {
    verde: 'bg-[#B3D8A8]/65 text-[#163029] border-[#3D8D7A]/35',
    amarelo: 'bg-amber-100 text-amber-900 border-amber-300',
    laranja: 'bg-orange-100 text-orange-900 border-orange-300',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${map[nivel] || map.amarelo}`}>
      <ShieldCheck className="h-3 w-3" />
      {selo}
    </span>
  );
}

export default function DetailDrawer({
  hex,
  properties,
  reports,
  gazettes,
  matchParams,
  highlightedPropertyId,
  onClose,
  onConfirmReport,
  onInterestSubmitted,
}) {
  const [tab, setTab] = useState('analise');
  const [spaceFilter, setSpaceFilter] = useState('todos');
  const [showMetrics, setShowMetrics] = useState(false);
  const [openChecklists, setOpenChecklists] = useState({});
  const [explanation, setExplanation] = useState(null);
  const [loadingExplain, setLoadingExplain] = useState(false);

  const [interestOpenId, setInterestOpenId] = useState(null);
  const [interestForm, setInterestForm] = useState({ nome: '', contato: '', uso_compartilhado: true, mensagem: '' });
  const [submittingInterest, setSubmittingInterest] = useState(false);
  const [interestError, setInterestError] = useState('');

  const areaProperties = (properties || []).filter((p) => p.bairro === hex?.bairro);
  const nearbyIds = new Set((hex?.reportes_proximos || []).map((r) => r.id));
  const mergedAreaReports = (reports || []).filter((r) => r.bairro === hex?.bairro || nearbyIds.has(r.id));
  const communityIdleProperties = mergedAreaReports.filter((r) =>
    ['imovel_ocioso', 'lote_vazio', 'apartamento_vazio'].includes(r.tipo)
  );
  const filteredAreaProps =
    spaceFilter === 'todos'
      ? areaProperties
      : areaProperties.filter((p) => (p.categoria_imovel || 'comercial') === spaceFilter);
  const filteredCommunityIdle =
    spaceFilter === 'todos'
      ? communityIdleProperties
      : communityIdleProperties.filter((r) =>
          spaceFilter === 'comercial' ? r.tipo === 'imovel_ocioso' : r.tipo === spaceFilter
        );
  const totalImoveisTab = areaProperties.length + communityIdleProperties.length;

  useEffect(() => {
    if (!hex) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hex, onClose]);

  useEffect(() => {
    if (highlightedPropertyId) {
      setTab('imoveis');
      setInterestOpenId(highlightedPropertyId);
    } else {
      setTab('analise');
    }
    setShowMetrics(false);
  }, [highlightedPropertyId, hex?.h3_id]);

  useEffect(() => {
    if (!hex) return;
    let cancelled = false;
    setLoadingExplain(true);
    setExplanation(null);
    api
      .explain({ hexagon: hex, params: matchParams, property: areaProperties[0] || null })
      .then((res) => {
        if (!cancelled) setExplanation(res);
      })
      .catch(() => {
        if (!cancelled) setExplanation(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingExplain(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hex?.h3_id, matchParams.categoria, matchParams.turno, matchParams.perfil, matchParams.isLocal]);

  if (!hex) return null;

  const rgPct = Math.round((hex.risco_gentrificacao || 0) * 100);
  const rgLabel = rgPct >= 55 ? 'Atenção (prioridade local)' : rgPct >= 42 ? 'Moderado' : 'Controlado';
  const rgColor = rgPct >= 55 ? 'text-amber-800 bg-amber-50 border-amber-200' : 'text-[#3D8D7A] bg-[#B3D8A8]/25 border-[#B3D8A8]';

  const gazetteKey = hex.bairro.includes('Centro')
    ? 'Setor Central'
    : hex.polo === 'Fase 01'
      ? 'Setor Leste Universitário'
      : 'vazios urbanos';
  const gazetteBucket = gazettes?.[gazetteKey] || gazettes?.['vazios urbanos'];

  const handleInterestSubmit = async (e, propertyId) => {
    e.preventDefault();
    setInterestError('');
    setSubmittingInterest(true);
    try {
      const res = await api.submitInterest(propertyId, { ...interestForm, perfil: matchParams.perfil });
      onInterestSubmitted(propertyId, res.interessados, res.message);
      setInterestOpenId(null);
      setInterestForm({ nome: '', contato: '', uso_compartilhado: true, mensagem: '' });
    } catch (err) {
      setInterestError(err.message || 'Não foi possível registrar interesse.');
    } finally {
      setSubmittingInterest(false);
    }
  };

  return (
    <aside className="absolute right-0 top-0 z-30 flex h-full w-full max-w-[400px] shrink-0 flex-col border-l border-[#A3D1C6] bg-[#FBFFF4] shadow-2xl xl:static xl:shadow-none">
      {/* Compact Header */}
      <div className="border-b border-[#A3D1C6]/60 bg-gradient-to-b from-[#A3D1C6]/20 to-[#FBFFF4] px-5 pt-4 pb-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3D8D7A]">
              {hex.polo}
            </span>
            <h2 className="font-display text-lg font-extrabold leading-tight text-[#163029]">
              {hex.bairro}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="rounded-xl border border-[#A3D1C6] bg-[#FBFFF4] p-1.5 text-[#4A665E] hover:bg-[#A3D1C6]/30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Single-row Match + Gentrification strip */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 rounded-xl bg-[#3D8D7A] px-3 py-1.5 text-[#FBFFF4]">
            <span className="font-display text-lg font-extrabold leading-none">{hex.match_score}</span>
            <span className="text-[11px] font-semibold text-[#B3D8A8]">/100 Match</span>
          </div>
          <div className={`flex-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${rgColor}`}>
            Gentrificação: <strong>{rgPct}%</strong> · {rgLabel}
          </div>
        </div>

        {/* 3 Clean Tabs */}
        <div className="mt-3 flex gap-1 rounded-xl bg-[#A3D1C6]/30 p-1">
          {[
            { id: 'analise', label: 'Resumo' },
            { id: 'imoveis', label: `Espaços (${totalImoveisTab})` },
            { id: 'comunidade', label: 'Bairro' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 rounded-lg py-1.5 text-xs font-bold transition ${
                tab === t.id ? 'bg-[#3D8D7A] text-[#FBFFF4] shadow-xs' : 'text-[#4A665E] hover:text-[#163029]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {tab === 'analise' && (
          <>
            {/* AI Summary */}
            <div className="rounded-2xl border border-[#3D8D7A]/30 bg-[#B3D8A8]/20 p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-[#3D8D7A]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Consultor Urbano IA
                </span>
                {explanation && (
                  <span className="text-[10px] font-semibold text-[#4A665E]">
                    {explanation.modo === 'gemini' ? 'Gemini API' : 'Dados reais'}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#163029]">
                {loadingExplain ? 'Analisando os indicadores do setor...' : explanation?.texto}
              </p>
            </div>

            {/* Vocações tratadas do setor (Morar / Empreender / Trabalhar / Consumir) */}
            {hex.perfil_vocacoes && (
              <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[#A3D1C6]/80 bg-white/80 p-2.5 text-center">
                {[
                  { id: 'morar', label: 'Morar' },
                  { id: 'empreender', label: 'Empreender' },
                  { id: 'trabalhar', label: 'Trabalhar' },
                  { id: 'consumir', label: 'Consumir' },
                ].map((v) => {
                  const pct = Math.round((hex.perfil_vocacoes[v.id] || 0) * 100);
                  const active = (hex.perfil_ativo || matchParams?.perfil) === v.id;
                  return (
                    <div
                      key={v.id}
                      className={`rounded-xl px-1 py-1.5 ${
                        active ? 'bg-[#3D8D7A] text-[#FBFFF4]' : 'bg-[#FBFFF4] text-[#4A665E]'
                      }`}
                    >
                      <div className="text-[10px] font-bold">{v.label}</div>
                      <div className={`text-xs font-extrabold ${active ? 'text-[#B3D8A8]' : 'text-[#163029]'}`}>
                        {pct}%
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Clean Prós */}
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#3D8D7A]">
                <CheckCircle2 className="h-4 w-4" />
                Pontos fortes
              </h3>
              <div className="space-y-2">
                {(hex.pros || []).slice(0, 3).map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-[#B3D8A8] bg-white/80 p-3">
                    <p className="text-xs leading-relaxed text-[#163029]">{item.texto}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <ProvenancePill origem={item.origem} />
                      <span className="text-[10px] text-[#4A665E]">{item.fonte}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean Contras */}
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-amber-800">
                <AlertTriangle className="h-4 w-4" />
                Pontos de atenção
              </h3>
              <div className="space-y-2">
                {(hex.contras || []).slice(0, 3).map((item, idx) => (
                  <div key={idx} className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                    <p className="text-xs leading-relaxed text-[#163029]">{item.texto}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <ProvenancePill origem={item.origem} />
                      <span className="text-[10px] text-[#4A665E]">{item.fonte}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Encapsulated Detailed Metrics Accordion */}
            <div className="rounded-2xl border border-[#A3D1C6] bg-white/75 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMetrics((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-[#163029] hover:bg-[#B3D8A8]/20"
              >
                <span>Ver indicadores detalhados (6 métricas)</span>
                <ChevronDown className={`h-4 w-4 text-[#3D8D7A] transition ${showMetrics ? 'rotate-180' : ''}`} />
              </button>

              {showMetrics && (
                <div className="grid grid-cols-2 gap-2 border-t border-[#A3D1C6]/50 p-3">
                  <div className="rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50">
                    <div className="flex items-center gap-1 text-[11px] text-[#4A665E]"><Sun className="h-3.5 w-3.5 text-[#3D8D7A]" /> Fluxo Dia</div>
                    <div className="mt-0.5 text-sm font-extrabold">{Math.round(hex.fluxo_dia * 100)}/100</div>
                  </div>
                  <div className="rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50">
                    <div className="flex items-center gap-1 text-[11px] text-[#4A665E]"><Moon className="h-3.5 w-3.5 text-[#3D8D7A]" /> Fluxo Noite</div>
                    <div className="mt-0.5 text-sm font-extrabold">{Math.round(hex.fluxo_noite * 100)}/100</div>
                  </div>
                  <div className="rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50">
                    <div className="flex items-center gap-1 text-[11px] text-[#4A665E]"><Bus className="h-3.5 w-3.5 text-[#3D8D7A]" /> Ônibus</div>
                    <div className="mt-0.5 text-sm font-extrabold">{hex.pontos_onibus} pontos</div>
                  </div>
                  <div className="rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50">
                    <div className="flex items-center gap-1 text-[11px] text-[#4A665E]"><Car className="h-3.5 w-3.5 text-[#3D8D7A]" /> Estacionam.</div>
                    <div className="mt-0.5 text-sm font-extrabold">{hex.estacionamentos_osm} áreas</div>
                  </div>
                  <div className="rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50">
                    <div className="flex items-center gap-1 text-[11px] text-[#4A665E]"><Trees className="h-3.5 w-3.5 text-[#3D8D7A]" /> Áreas Verdes</div>
                    <div className="mt-0.5 text-sm font-extrabold">{hex.areas_verdes_osm} locais</div>
                  </div>
                  <div className="rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50">
                    <div className="text-[11px] text-[#4A665E]">Aluguel médio</div>
                    <div className="mt-0.5 text-sm font-extrabold">R$ {hex.aluguel_m2_est}/m²</div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'imoveis' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'todos', label: `Todos (${totalImoveisTab})` },
                { id: 'lote_vazio', label: 'Lotes' },
                { id: 'apartamento_vazio', label: 'Aptos' },
                { id: 'comercial', label: 'Comercial' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSpaceFilter(f.id)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                    spaceFilter === f.id
                      ? 'border-[#3D8D7A] bg-[#3D8D7A] text-[#FBFFF4]'
                      : 'border-[#A3D1C6] bg-white text-[#4A665E] hover:bg-[#B3D8A8]/30'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredAreaProps.length + filteredCommunityIdle.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#A3D1C6] p-6 text-center text-xs text-[#4A665E]">
                Nenhum espaço desta categoria aqui ainda. Use <strong>+ Reportar</strong> no topo para mapear um lote, apartamento ou ponto vazio.
              </div>
            ) : (
              <>
                {filteredAreaProps.map((prop) => {
                  const catKey = prop.categoria_imovel || 'comercial';
                  const catBadge = SPACE_CATEGORY_BADGES[catKey] || SPACE_CATEGORY_BADGES.comercial;
                  const checklistOpen = Boolean(openChecklists[prop.id]);

                  return (
                    <div
                      key={prop.id}
                      className={`rounded-2xl border p-4 transition ${
                        highlightedPropertyId === prop.id
                          ? 'border-[#3D8D7A] bg-[#B3D8A8]/20 ring-2 ring-[#3D8D7A]/20'
                          : 'border-[#A3D1C6] bg-white/85'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${catBadge.cls}`}>
                          {catBadge.label}
                        </span>
                        <ReadinessBadge selo={prop.selo_conservacao} nivel={prop.selo_nivel} />
                        {prop.vocacoes_uso?.includes(matchParams?.perfil) && (
                          <span className="rounded-full bg-[#B3D8A8]/55 border border-[#3D8D7A]/30 px-2 py-0.5 text-[10px] font-bold text-[#163029] capitalize">
                            Ideal p/ {matchParams.perfil}
                          </span>
                        )}
                        {prop.tempo_vacancia && (
                          <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            {prop.tempo_vacancia}
                          </span>
                        )}
                      </div>

                      <h4 className="mt-2 font-display text-sm font-bold text-[#163029]">{prop.titulo}</h4>
                      <p className="text-[11px] text-[#4A665E]">{prop.endereco}</p>

                      <div className="mt-3 flex items-center justify-between rounded-xl border border-[#A3D1C6]/50 bg-[#FBFFF4] px-3 py-2 text-xs">
                        <span><strong>{prop.area_m2} m²</strong></span>
                        <span className="font-extrabold text-[#3D8D7A]">R$ {prop.aluguel_mensal.toLocaleString('pt-BR')}/mês</span>
                        <span className="text-[#4A665E]">{prop.prazo_adequacao}</span>
                      </div>

                      {prop.compartilhavel && (
                        <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[#3D8D7A]/30 bg-[#A3D1C6]/25 px-3 py-2 text-[11px]">
                          <span className="flex items-center gap-1.5 font-bold text-[#3D8D7A]">
                            <Users className="h-3.5 w-3.5" />
                            Compartilhável ({prop.modulos_livres}/{prop.modulos_totais})
                          </span>
                          <strong className="text-[#163029]">R$ {prop.valor_por_modulo.toLocaleString('pt-BR')}/mód.</strong>
                        </div>
                      )}

                      {/* Collapsible Technical Checklist */}
                      <button
                        type="button"
                        onClick={() => setOpenChecklists((prev) => ({ ...prev, [prop.id]: !prev[prop.id] }))}
                        className="mt-2.5 flex items-center gap-1 text-[11px] font-bold text-[#4A665E] hover:text-[#3D8D7A]"
                      >
                        <ChevronDown className={`h-3.5 w-3.5 transition ${checklistOpen ? 'rotate-180' : ''}`} />
                        {checklistOpen ? 'Ocultar checklist e reforma' : 'Ver checklist técnico e reforma'}
                      </button>

                      {checklistOpen && (
                        <div className="mt-2 space-y-1.5 rounded-xl bg-[#FBFFF4] p-2.5 border border-[#A3D1C6]/50 text-[11px]">
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(prop.checklist || {}).map(([k, ok]) => (
                              <span
                                key={k}
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                  ok ? 'bg-[#B3D8A8]/50 text-[#163029]' : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {ok ? '✓' : '!'} {CHECKLIST_LABELS[k] || k}
                              </span>
                            ))}
                          </div>
                          <div className="text-[#4A665E]">
                            <strong>Doc:</strong> {prop.selo_regularizacao} · <strong>Reforma:</strong> {prop.custo_retrofit_m2}
                          </div>
                          <div className="italic text-[#4A665E]">{prop.incentivo_nota}</div>
                        </div>
                      )}

                      {interestOpenId === prop.id ? (
                        <form onSubmit={(e) => handleInterestSubmit(e, prop.id)} className="mt-3 space-y-2 rounded-xl border border-[#3D8D7A] bg-[#FBFFF4] p-3">
                          <div className="text-xs font-bold text-[#3D8D7A]">Manifestar Interesse</div>
                          {interestError && (
                            <div className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
                              {interestError}
                            </div>
                          )}
                          <input
                            type="text"
                            required
                            minLength={2}
                            placeholder="Seu nome ou negócio"
                            value={interestForm.nome}
                            onChange={(e) => setInterestForm({ ...interestForm, nome: e.target.value })}
                            className="w-full rounded-lg border border-[#A3D1C6] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#3D8D7A]"
                          />
                          <input
                            type="text"
                            required
                            minLength={3}
                            placeholder="WhatsApp ou e-mail"
                            value={interestForm.contato}
                            onChange={(e) => setInterestForm({ ...interestForm, contato: e.target.value })}
                            className="w-full rounded-lg border border-[#A3D1C6] bg-white px-2.5 py-1.5 text-xs outline-none focus:border-[#3D8D7A]"
                          />
                          {prop.compartilhavel && (
                            <label className="flex items-center gap-2 text-xs text-[#163029]">
                              <input
                                type="checkbox"
                                checked={interestForm.uso_compartilhado}
                                onChange={(e) => setInterestForm({ ...interestForm, uso_compartilhado: e.target.checked })}
                                className="accent-[#3D8D7A]"
                              />
                              Quero módulo compartilhado
                            </label>
                          )}
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={submittingInterest}
                              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#3D8D7A] py-1.5 text-xs font-bold text-[#FBFFF4] hover:bg-[#317363]"
                            >
                              <Send className="h-3.5 w-3.5" />
                              {submittingInterest ? 'Enviando...' : 'Confirmar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setInterestOpenId(null);
                                setInterestError('');
                              }}
                              className="rounded-lg border border-[#A3D1C6] px-3 py-1.5 text-xs font-semibold text-[#4A665E]"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[11px] text-[#4A665E]">
                            {prop.interessados > 0 ? `${prop.interessados} interessado(s)` : 'Disponível agora'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setInterestError('');
                              setInterestOpenId(prop.id);
                            }}
                            className="flex items-center gap-1.5 rounded-xl bg-[#3D8D7A] px-3.5 py-1.5 text-xs font-bold text-[#FBFFF4] hover:bg-[#317363]"
                          >
                            <Building2 className="h-3.5 w-3.5" />
                            Tenho Interesse
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                {filteredCommunityIdle.map((rep) => {
                  const repCat =
                    rep.tipo === 'lote_vazio'
                      ? SPACE_CATEGORY_BADGES.lote_vazio
                      : rep.tipo === 'apartamento_vazio'
                        ? SPACE_CATEGORY_BADGES.apartamento_vazio
                        : SPACE_CATEGORY_BADGES.comercial;
                  return (
                    <div key={`rep-${rep.id}`} className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${repCat.cls}`}>
                            {repCat.label}
                          </span>
                          <ProvenancePill origem="Colaborativo" />
                        </div>
                        <span className="text-[10px] font-bold text-[#0369A1]">{rep.status}</span>
                      </div>
                      <h4 className="mt-2 font-display text-sm font-bold text-[#163029]">{rep.titulo}</h4>
                      <p className="mt-1 text-xs text-[#4A665E]">{rep.descricao}</p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-[11px] text-[#4A665E]">Por {rep.autor}</span>
                        <button
                          type="button"
                          onClick={() => onConfirmReport(rep.id)}
                          className="flex items-center gap-1 rounded-lg border border-[#A3D1C6] bg-white px-2.5 py-1 text-[11px] font-bold text-[#3D8D7A] hover:bg-[#B3D8A8]/40"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          Confirmar ({rep.confirmacoes})
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        )}

        {tab === 'comunidade' && (
          <div className="space-y-5">
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#3D8D7A]">
                <Store className="h-4 w-4" />
                Comércios e parceiros no bairro
              </h3>
              {hex.ecossistema_local?.length > 0 ? (
                <div className="space-y-1.5">
                  {hex.ecossistema_local.map((b, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl border border-[#A3D1C6]/70 bg-white/80 px-3 py-2 text-xs">
                      <span className="font-semibold text-[#163029]">{b.nome}</span>
                      <span className="text-[11px] text-[#4A665E]">{b.distancia_m} m</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#4A665E]">Poucos comércios mapeados neste ponto — oportunidade aberta.</p>
              )}
            </div>

            <div>
              <h3 className="mb-2 text-xs font-extrabold text-[#0284C7]">
                Relatos da vizinhança ({mergedAreaReports.length})
              </h3>
              {mergedAreaReports.length > 0 ? (
                <div className="space-y-2">
                  {mergedAreaReports.map((rep) => (
                    <div key={rep.id} className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-3">
                      <div className="text-xs font-bold text-[#163029]">{rep.titulo}</div>
                      <p className="mt-1 text-[11px] text-[#4A665E]">{rep.descricao}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-[10px] text-[#4A665E]">{rep.autor} · {rep.status}</span>
                        <button
                          type="button"
                          onClick={() => onConfirmReport(rep.id)}
                          className="flex items-center gap-1 rounded-lg border border-[#A3D1C6] bg-white px-2 py-0.5 text-[11px] font-bold text-[#3D8D7A]"
                        >
                          <ThumbsUp className="h-3 w-3" /> {rep.confirmacoes}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#4A665E]">Nenhum relato ainda neste bairro.</p>
              )}
            </div>

            {gazetteBucket && (
              <div>
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#3D8D7A]">
                  <FileText className="h-4 w-4" />
                  Diário Oficial ({gazetteBucket.total.toLocaleString('pt-BR')} menções)
                </h3>
                <div className="space-y-2">
                  {(gazetteBucket.recentes || []).slice(0, 2).map((g, i) => (
                    <a
                      key={i}
                      href={g.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-[#A3D1C6]/70 bg-white/80 px-3 py-2.5 text-xs font-semibold text-[#3D8D7A] hover:border-[#3D8D7A]"
                    >
                      <span>Edição {g.edition || 'DOM'} · {g.date}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
