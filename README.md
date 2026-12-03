# Reativa GYN — Redesenho Urbano de Espaços Subutilizados em Goiânia

Plataforma inteligente desenvolvida para o hackathon **"Redesenho urbano de espaços subutilizados"**, conectando cidadãos (moradores/profissionais) e empresas a **lotes vazios, apartamentos vazios, galpões e pontos comerciais ociosos** na região do **Centro Universitário / Distrito de Inovação de Goiânia**.

## Recorte Geográfico Exclusivo (Alta Precisão — Micro-polígonos de 45 m)
- **Polígono Fase 01 (Intervenção Direta — 175 micro-hexágonos):** Praça Universitária, Campus Colemar Natal e Silva (UFG), PUC Goiás, Hospital das Clínicas, Hospital Araújo Jorge, Estádio OBA e Terminal Praça da Bíblia.
- **Perímetro Ampliado (Setor Central & Eixo Universitário — 277 micro-hexágonos):** Av. Goiás, Av. Paranaíba, Rua 8, Praça Cívica, Rua 10 e borda da Marginal Botafogo até a Av. Anhanguera.

## Funcionalidades Principais
1. **Match de Demanda e Perfil (Empreender ou Morar):** cruza dados de oferta urbana na escala de micro-quadra com perfil, orçamento, turno e deslocamento.
2. **Mapeamento de Lotes Vazios, Apartamentos Vazios e Comerciais:** filtros dedicados, pinos diferenciados no mapa (`L`, `A`, `⬡`/`⌂`), tempo de vacância e checklists específicos.
3. **Camada de Confiança Transparente:** prós e contras reais com selo de origem em cada dado (`Oficial`, `Estimado`, `Colaborativo`).
4. **Selo de Prontidão & Uso Compartilhado:** classifica conservação (`Pronto para uso`, `Retrofit leve`, `Retrofit pesado`), regularização e módulos compartilháveis / coliving.
5. **Termômetro Anti-Gentrificação:** prioriza moradores e negócios locais e freia recomendações especulativas em áreas sensíveis.
6. **Camada Colaborativa ao Vivo:** qualquer pessoa pode reportar lotes vazios, apartamentos vazios, carências ou pontos escuros usando CEP (**BrasilAPI v2**), endereço (**Photon/OSM**) ou clique direto no mapa, com confirmação comunitária persistida em SQLite.
7. **Consultor Urbano IA:** explicações fundamentadas exclusivamente nos dados reais do setor (suporta **Gemini 2.5 Flash** via `GEMINI_API_KEY` com fallback automático para motor analítico local).

## Estrutura do Repositório
- `scripts/build_distrito_inovacao.py` — Gera os **452 micro-hexágonos** (`raio = 45 m`) e os polígonos oficiais do perímetro (`backend/data/`).
- `backend/` — API Express (Node.js 22 + `node:sqlite`) com motor de Match, camada colaborativa, QR Code dinâmico e proxy das APIs públicas.
- `frontend/` — React + Vite + Tailwind CSS + MapLibre GL JS (paleta `#3D8D7A`, `#B3D8A8`, `#FBFFF4`, `#A3D1C6`).
- `docs/` — Documentação de produto, arquitetura e catálogo de APIs gratuitas testadas.

## Como Rodar Localmente

> Requer **Node.js 22+** (usa `node:sqlite` nativo).

1. **Backend (porta 3001):**
   ```bash
   cd backend
   npm install
   npm start
   ```
   *(Opcional: copie `backend/.env.example` para `backend/.env` e adicione `GEMINI_API_KEY` do Google AI Studio.)*

2. **Frontend (porta 5173):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Acesse `http://localhost:5173`. Para servir tudo em uma única porta (`http://localhost:3001`), rode `npm run build` em `frontend/` e acesse diretamente o backend.

## Deploy Gratuito e Permanente (Render)
Este repositório inclui [`render.yaml`](render.yaml) configurado para subir **frontend + backend + SQLite + QR Code dinâmico** em um único serviço gratuito no Render (Node 22):

1. Acesse https://render.com/deploy?repo=https://github.com/joaoluz112/reativa-gyn
2. Clique em **Apply** e aguarde o build (~2 minutos).
