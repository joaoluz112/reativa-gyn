import React, { useEffect, useState } from 'react';
import { X, QrCode, Copy, Check, ExternalLink } from 'lucide-react';

export default function QrModal({ isOpen, onClose }) {
  const [shareInfo, setShareInfo] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    fetch('/api/share-info')
      .then((r) => r.json())
      .then((d) => setShareInfo(d))
      .catch(() => setShareInfo({ url: window.location.origin, has_qr: false }));

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const url = shareInfo?.url || window.location.origin;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors on non-HTTPS origins
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#163029]/45 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#A3D1C6] bg-[#FBFFF4] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#A3D1C6]/60 bg-[#3D8D7A] px-5 py-4 text-[#FBFFF4]">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            <h2 className="font-display text-base font-extrabold">Acessar no Celular</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-xl p-1 text-[#FBFFF4]/85 hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col items-center p-6 text-center">
          <p className="text-xs leading-relaxed text-[#4A665E]">
            Aponte a câmera do celular para explorar o mapa de Goiânia e reportar lotes ou apartamentos vazios ao vivo.
          </p>

          <div className="mt-4 rounded-2xl border-2 border-[#A3D1C6] bg-white p-3 shadow-sm">
            {shareInfo?.has_qr ? (
              <img
                src={`/api/qrcode.png?t=${Date.now()}`}
                alt="QR Code de acesso à plataforma Reativa GYN"
                className="h-52 w-52 object-contain"
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center text-xs text-[#4A665E]">
                Gerando QR Code...
              </div>
            )}
          </div>

          <div className="mt-4 flex w-full items-center gap-1.5 rounded-xl border border-[#A3D1C6] bg-white px-3 py-2">
            <span className="flex-1 truncate text-left text-xs font-semibold text-[#163029]">{url}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex shrink-0 items-center gap-1 rounded-lg bg-[#3D8D7A] px-2.5 py-1 text-[11px] font-bold text-[#FBFFF4] hover:bg-[#317363]"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#3D8D7A] hover:underline"
          >
            Abrir link público <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
