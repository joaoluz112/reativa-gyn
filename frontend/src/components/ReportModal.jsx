import React, { useEffect, useState } from 'react';
import { X, MapPin, Search, Crosshair, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../api';

export default function ReportModal({
  isOpen,
  pickedCoords,
  onStartPickOnMap,
  onClose,
  onCreated,
}) {
  const [tipo, setTipo] = useState('lote_vazio');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [estadoImovel, setEstadoImovel] = useState('Retrofit leve');
  const [autor, setAutor] = useState('');
  const [locQuery, setLocQuery] = useState('');
  const [locStatus, setLocStatus] = useState('');
  const [bairroHint, setBairroHint] = useState('');
  const [geoResults, setGeoResults] = useState([]);
  const [lat, setLat] = useState(-16.677);
  const [lon, setLon] = useState(-49.2441);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (pickedCoords) {
      setLat(pickedCoords.lat);
      setLon(pickedCoords.lon);
      setBairroHint('');
      setGeoResults([]);
      setLocStatus(`Ponto marcado no mapa (${pickedCoords.lat}, ${pickedCoords.lon})`);
    }
  }, [pickedCoords]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLocationSearch = async () => {
    const raw = locQuery.trim();
    if (raw.length < 3) {
      setLocStatus('Digite um CEP (8 dígitos) ou nome de rua/praça em Goiânia.');
      return;
    }
    setFormError('');
    setGeoResults([]);

    const onlyDigits = raw.replace(/\D/g, '');
    if (onlyDigits.length === 8 && /^[\d\-\s]+$/.test(raw)) {
      setLocStatus('Consultando CEP na BrasilAPI...');
      try {
        const data = await api.lookupCep(onlyDigits);
        if (data?.neighborhood) setBairroHint(data.neighborhood);
        const coords = data?.location?.coordinates;
        if (coords?.latitude && coords?.longitude) {
          setLat(Number(coords.latitude));
          setLon(Number(coords.longitude));
          setLocStatus(`${data.street || ''}, ${data.neighborhood || 'Goiânia'} — coordenadas preenchidas!`);
        } else {
          setLocStatus(`${data.street || ''}, ${data.neighborhood || 'Goiânia'} (marque o ponto exato no mapa).`);
        }
      } catch (err) {
        setLocStatus(err.message || 'CEP não encontrado.');
      }
      return;
    }

    setLocStatus('Buscando endereço via Photon (OSM)...');
    try {
      const data = await api.geocode(raw);
      if (data.results?.length > 0) {
        setGeoResults(data.results);
        setLocStatus(`${data.results.length} resultado(s) encontrado(s). Selecione abaixo:`);
      } else {
        setLocStatus('Nenhum endereço encontrado. Tente um CEP ou marque direto no mapa.');
      }
    } catch {
      setLocStatus('Falha ao buscar endereço. Tente marcar diretamente no mapa.');
    }
  };

  const isSpaceReport = ['lote_vazio', 'apartamento_vazio', 'imovel_ocioso'].includes(tipo);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (titulo.trim().length < 3 || descricao.trim().length < 5) {
      setFormError('Preencha um título (mín. 3 caracteres) e uma descrição detalhada (mín. 5 caracteres).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createReport({
        tipo,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        estado_imovel: isSpaceReport ? estadoImovel : null,
        autor: autor.trim() || 'Morador / Colaborador local',
        lat: Number(lat),
        lon: Number(lon),
        ...(bairroHint ? { bairro: bairroHint } : {}),
      });
      onCreated(created);
      setTitulo('');
      setDescricao('');
      setLocQuery('');
      setLocStatus('');
      setBairroHint('');
      setGeoResults([]);
      setFormError('');
      onClose();
    } catch (err) {
      setFormError(err.message || 'Erro ao publicar reporte.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#163029]/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#A3D1C6] bg-[#FBFFF4] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#A3D1C6]/70 bg-gradient-to-r from-[#3D8D7A] to-[#2F7262] px-6 py-4 text-[#FBFFF4]">
          <div>
            <h2 className="font-display text-lg font-extrabold">Camada Colaborativa — Novo Reporte</h2>
            <p className="text-xs text-[#FBFFF4]/85">
              Ajude a mapear imóveis ociosos, carências ou pontos escuros em Goiânia.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="rounded-xl p-1.5 text-[#FBFFF4]/85 hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {formError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Tipo */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#163029]">O que você quer mapear / reportar?</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'lote_vazio', label: 'Lote Vazio' },
                { id: 'apartamento_vazio', label: 'Apto Vazio' },
                { id: 'imovel_ocioso', label: 'Galpão / Loja' },
                { id: 'carencia', label: 'Carência / Demanda' },
                { id: 'problema', label: 'Iluminação / Via' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTipo(opt.id)}
                  className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                    tipo === opt.id
                      ? 'border-[#3D8D7A] bg-[#3D8D7A] text-[#FBFFF4]'
                      : 'border-[#A3D1C6] bg-white text-[#4A665E] hover:bg-[#B3D8A8]/30'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Localização (CEP BrasilAPI, Endereço Photon ou Clique no Mapa) */}
          <div className="rounded-2xl border border-[#A3D1C6] bg-[#A3D1C6]/15 p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#163029]">
                <MapPin className="h-3.5 w-3.5 text-[#3D8D7A]" />
                Localização (CEP, endereço ou mapa)
              </span>
              <button
                type="button"
                onClick={onStartPickOnMap}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-[#3D8D7A] px-2.5 py-1 text-[11px] font-bold text-[#FBFFF4] hover:bg-[#317363]"
              >
                <Crosshair className="h-3 w-3" />
                Marcar no mapa
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={locQuery}
                onChange={(e) => setLocQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleLocationSearch();
                  }
                }}
                placeholder="CEP (74605010) ou rua/praça (ex: Praça Universitária)"
                className="flex-1 rounded-xl border border-[#A3D1C6] bg-white px-3 py-2 text-xs outline-none focus:border-[#3D8D7A]"
              />
              <button
                type="button"
                onClick={handleLocationSearch}
                className="flex items-center gap-1 rounded-xl border border-[#3D8D7A] bg-[#FBFFF4] px-3 py-2 text-xs font-bold text-[#3D8D7A] hover:bg-[#B3D8A8]/35"
              >
                <Search className="h-3.5 w-3.5" />
                Buscar
              </button>
            </div>
            {locStatus && <p className="mt-1.5 text-[11px] font-medium text-[#3D8D7A]">{locStatus}</p>}
            {geoResults.length > 0 && (
              <div className="mt-2 max-h-28 space-y-1 overflow-y-auto rounded-xl border border-[#A3D1C6] bg-white p-1.5">
                {geoResults.map((r, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setLat(Number(r.lat.toFixed(6)));
                      setLon(Number(r.lon.toFixed(6)));
                      setLocStatus(`Selecionado: ${r.nome}${r.detalhe ? ` — ${r.detalhe}` : ''}`);
                      setGeoResults([]);
                    }}
                    className="block w-full rounded-lg px-2 py-1 text-left text-[11px] hover:bg-[#B3D8A8]/35"
                  >
                    <span className="font-bold text-[#163029]">{r.nome}</span>
                    {r.detalhe && <span className="text-[#4A665E]"> · {r.detalhe}</span>}
                  </button>
                ))}
              </div>
            )}
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-[#4A665E]">
              <span>Lat: <strong className="text-[#163029]">{lat}</strong></span>
              <span>Lon: <strong className="text-[#163029]">{lon}</strong></span>
            </div>
          </div>

          {/* Título e Descrição */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#163029]">Título curto</label>
              <input
                type="text"
                required
                minLength={3}
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder={
                  tipo === 'lote_vazio'
                    ? 'Ex: Lote vago cercado há 3 anos perto da 5ª Avenida'
                    : tipo === 'apartamento_vazio'
                      ? 'Ex: Apartamento 2Q fechado há 1 ano no Setor Leste Universitário'
                      : tipo === 'imovel_ocioso'
                        ? 'Ex: Galpão fechado há 2 anos perto da Av. Independência'
                        : tipo === 'carencia'
                          ? 'Ex: Falta lavanderia e padaria perto da Praça Universitária'
                          : 'Ex: Rua escura à noite próximo à Praça Universitária'
                }
                className="w-full rounded-xl border border-[#A3D1C6] bg-white px-3 py-2 text-xs outline-none focus:border-[#3D8D7A]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#163029]">Detalhes observados</label>
              <textarea
                rows={3}
                required
                minLength={5}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Descreva o potencial do espaço, movimento ou necessidade do bairro..."
                className="w-full rounded-xl border border-[#A3D1C6] bg-white px-3 py-2 text-xs outline-none focus:border-[#3D8D7A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {isSpaceReport && (
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#163029]">Estado aparente</label>
                  <select
                    value={estadoImovel}
                    onChange={(e) => setEstadoImovel(e.target.value)}
                    className="w-full rounded-xl border border-[#A3D1C6] bg-white px-3 py-2 text-xs outline-none focus:border-[#3D8D7A]"
                  >
                    <option value="Pronto para uso">Pronto para uso</option>
                    <option value="Retrofit leve">Retrofit leve</option>
                    <option value="Retrofit pesado">Retrofit pesado</option>
                  </select>
                </div>
              )}
              <div className={isSpaceReport ? '' : 'col-span-2'}>
                <label className="mb-1 block text-xs font-bold text-[#163029]">Seu perfil (opcional)</label>
                <input
                  type="text"
                  value={autor}
                  onChange={(e) => setAutor(e.target.value)}
                  placeholder="Ex: Morador da Vila Nova / Corretor local"
                  className="w-full rounded-xl border border-[#A3D1C6] bg-white px-3 py-2 text-xs outline-none focus:border-[#3D8D7A]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#A3D1C6] px-4 py-2.5 text-xs font-bold text-[#4A665E] hover:bg-[#A3D1C6]/25"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-xl bg-[#3D8D7A] px-5 py-2.5 text-xs font-bold text-[#FBFFF4] shadow-md transition hover:bg-[#317363] disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Publicando...' : 'Publicar no Mapa ao Vivo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
