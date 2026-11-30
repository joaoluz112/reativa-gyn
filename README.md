# Reativa GYN — Redesenho Urbano de Espaços Subutilizados em Goiânia

Plataforma inteligente desenvolvida para o hackathon **"Redesenho urbano de espaços subutilizados"**, conectando cidadãos (moradores/profissionais) e empresas a **lotes vazios, apartamentos vazios, galpões e pontos comerciais ociosos** em Goiânia.

## Recorte Geográfico (Corredor Leste Botafogo → Campus Samambaia)
- **Polo 1 — Leste da Marginal Botafogo:** Setor Leste Vila Nova, Setor Leste Universitário e Negrão de Lima.
- **Polo 2 — Região do Campus Samambaia (UFG):** Vila Itatiaia, Chácaras Califórnia, Residencial Alice Barbosa, Vila Jardim Pompéia, Parque das Flores, Jardim Guanabara, Santa Genoveva e Setor Jaó.

## Funcionalidades Principais
1. **Match de Demanda e Perfil (Empreender ou Morar):** cruza dados reais de oferta urbana com perfil, orçamento, turno e deslocamento.
2. **Mapeamento de Lotes Vazios, Apartamentos Vazios e Comerciais:** filtros dedicados, pinos diferenciados no mapa (`L`, `A`, `⬡`/`⌂`), tempo de vacância e checklists específicos.
3. **Camada de Confiança Transparente:** prós e contras reais com selo de origem em cada dado (`Oficial`, `Estimado`, `Colaborativo`).
4. **Selo de Prontidão & Uso Compartilhado:** classifica conservação (`Pronto para uso`, `Retrofit leve`, `Retrofit pesado`), regularização e módulos compartilháveis / coliving.
5. **Termômetro Anti-Gentrificação:** prioriza moradores e negócios locais e freia recomendações especulativas em áreas sensíveis.
6. **Camada Colaborativa ao Vivo:** qualquer pessoa pode reportar lotes vazios, apartamentos vazios, carências ou pontos escuros usando CEP (**BrasilAPI v2**), endereço (**Photon/OSM**) ou clique direto no mapa, com confirmação comunitária persistida em SQLite.
7. **Consultor Urbano IA:** explicações fundamentadas exclusivamente nos dados reais do setor (suporta **Gemini 2.5 Flash** via `GEMINI_API_KEY` com fallback automático para motor analítico local).

## Fontes de Dados Reais Integradas
- **OpenStreetMap / Overpass API** (2.945 elementos reais no recorte: POIs, pontos de ônibus, estacionamentos, áreas verdes e vias)
- **Open-Meteo Archive API** (série horária real de Goiânia: estação seca e chuvosa)
- **IPHAN GeoServer WFS** (`SICG:bem_poligono` e `SICG:Bem_Protecao`)
- **Querido Diário (OKBR)** (edições recentes do Diário Oficial de Goiânia — IBGE `5208707`)
- **BrasilAPI v2** (CEP com coordenadas) e **Photon** (geocodificação)
- **OpenFreeMap + MapLibre GL JS** (mapa vetorial gratuito)

## Estrutura do Repositório
- `scripts/fetch_real_data.py` — Coleta e agrega dados reais em grade hexagonal (`backend/data/`).
- `backend/` — API Express (Node.js 22 + `node:sqlite`) com motor de Match, camada colaborativa e proxy das APIs públicas.
- `frontend/` — React + Vite + Tailwind CSS + MapLibre GL JS (paleta `#3D8D7A`, `#B3D8A8`, `#FBFFF4`, `#A3D1C6`).
- `docs/` — Documentação de produto, arquitetura do MVP ([mvp_reativa_gyn_hackathon.md](docs/mvp_reativa_gyn_hackathon.md)) e catálogo de APIs gratuitas testadas ([apis_gratuitas_prototipo_goiania.md](docs/apis_gratuitas_prototipo_goiania.md)).

## Como Rodar Localmente

> Requer **Node.js 22+** (usa `node:sqlite` nativo) e **Python 3** (apenas se desejar recoletar os dados das APIs).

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

3. **Atualizar os dados reais das APIs (opcional):**
   ```bash
   python3 scripts/fetch_real_data.py
   ```

## Deploy Gratuito e Permanente (Render)
Este repositório já inclui [`render.yaml`](render.yaml) configurado para subir **frontend + backend + SQLite + QR Code dinâmico** em um único serviço gratuito no Render (Node 22):

1. Acesse https://render.com/deploy?repo=https://github.com/joaoluz112/reativa-gyn (ou em **Render → New → Blueprint** e selecione `joaoluz112/reativa-gyn`).
2. Clique em **Apply** e aguarde o build (~2 minutos).
3. Ao finalizar, o Render gera sua URL fixa (ex.: `https://reativa-gyn.onrender.com`) e o botão **QR Code** no topo da plataforma já aponta automaticamente para esse endereço definitivo.

