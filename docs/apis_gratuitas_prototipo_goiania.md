# APIs gratuitas para o protótipo: plataforma de IA para ativação de espaços urbanos em Goiânia

> **Objetivo do protótipo:** cruzar dados de território, mobilidade, clima, patrimônio e legislação em uma grade de hexágonos H3, calcular índices de aptidão de espaços (IPA e IAU) e permitir que uma IA responda perguntas sobre os resultados citando as fontes.
>
> **Critério deste documento:** só entram APIs e fontes **gratuitas** (ou com plano gratuito suficiente para um protótipo) que funcionam **hoje**, sem convênio. Dados que dependem de pedido pela LAI estão listados à parte, no fim.

> [!IMPORTANT]
> Código IBGE de Goiânia: **`5208707`**.
> - **Bbox Goiânia inteira (WGS84):** `-49.45, -16.85, -49.10, -16.50`
> - **Recorte 1 — Leste da Marginal Botafogo** (Setor Leste Vila Nova, Setor Leste Universitário, Negrão de Lima): `-49.255, -16.690, -49.215, -16.645`
> - **Recorte 2 — Região do Campus Samambaia / UFG** (Vila Itatiaia, Chácaras Califórnia, Residencial Alice Barbosa, Vila Jardim Pompéia, Parque das Flores, Santa Genoveva, Setor Jaó, Jardim Guanabara): `-49.295, -16.635, -49.215, -16.575`
> - **Bbox unificado do MVP (corredor Leste Botafogo + Samambaia):** `-49.295, -16.690, -49.215, -16.575`

---

## Visão geral

| # | API / Fonte | Camada | Precisa de chave? | Prioridade no protótipo |
|---|---|---|---|---|
| 1 | API de Malhas do IBGE | Território | Não | Essencial |
| 2 | API de Agregados do IBGE (SIDRA) | Socioeconomia | Não | Essencial |
| 3 | Censo 2022 + CNEFE (FTP do IBGE e `geobr`) | População e endereços | Não | Essencial |
| 4 | Overpass API (OpenStreetMap) | Ruas, estabelecimentos, praças | Não | Essencial |
| 5 | Open-Meteo | Clima | Não | Essencial |
| 6 | Geoserver WFS do IPHAN | Patrimônio | Não | Essencial |
| 7 | Querido Diário | Diário Oficial de Goiânia | Não | Essencial |
| 8 | API de modelo de linguagem com plano gratuito | IA | Sim (gratuita) | Essencial |
| 9 | Overture Maps | Estabelecimentos e edificações | Não | Recomendado |
| 10 | OpenRouteService | Isócronas | Sim (gratuita) | Recomendado |
| 11 | `aopdata` (IPEA) | Acessibilidade já calculada | Não | Recomendado |
| 12 | Base dos Dados (BigQuery) | RAIS e outros | Sim (conta Google) | Recomendado |
| 13 | NASA POWER | Clima (alternativa) | Não | Opcional |
| 14 | Google Earth Engine | Satélite (calor, vegetação) | Sim (cadastro não comercial) | Opcional |
| 15 | Copernicus Data Space (Sentinel) | Satélite (alternativa) | Sim (gratuita) | Opcional |
| 16 | ~~Portal de Dados Abertos de Goiás (CKAN)~~ | Dados estaduais | Não | **Descartada** (retorna `Acesso Negado` em testes) |
| 17 | INDE e SIEG-GO (WMS/WFS) | Bases cartográficas | Não | Opcional |
| 18 | Nominatim e Photon | Geocodificação | Não | Recomendado (testado ✅) |
| 19 | BrasilAPI e ViaCEP | CEP para coordenada | Não | Recomendado (testado ✅) |
| 20 | Mapillary API | Imagens de rua | Sim (gratuita) | Opcional |
| 21 | KoboToolbox API | Coleta cidadã | Sim (gratuita) | Recomendado |
| 22 | OpenFreeMap e MapLibre | Mapa de fundo e frontend | Não | Essencial (testado ✅) |
| 23 | ~~LexML~~ | Legislação federal | Não | **Descartada** (bloqueio anti-bot do Senado) |

---

## 1. Território, população e economia

### 1.1 API de Malhas do IBGE
- **Para que serve:** limite do município, distritos e malhas em GeoJSON.
- **Endpoint:** `https://servicodados.ibge.gov.br/api/v3/malhas/municipios/5208707?formato=application/vnd.geo+json`
- **Documentação:** https://servicodados.ibge.gov.br/api/docs/malhas
- **Limites:** nenhum documentado. Use com moderação e guarde o resultado em cache.

### 1.2 API de Agregados do IBGE (SIDRA)
- **Para que serve:** indicadores do Censo 2022 (população, domicílios) e de outras pesquisas.
- **Endpoint base:** `https://servicodados.ibge.gov.br/api/v3/agregados`
- **Exemplo:** `.../agregados/{tabela}/periodos/2022/variaveis/{variavel}?localidades=N6[5208707]`
- **Documentação:** https://servicodados.ibge.gov.br/api/docs/agregados

### 1.3 Setores censitários e CNEFE 2022
- **Para que serve:** população por setor (a menor unidade do Censo) e **endereços com coordenadas e espécie** (domicílio, estabelecimento etc.). O CNEFE é o melhor substituto gratuito para uso do solo lote a lote.
- **Acesso:** FTP `https://ftp.ibge.gov.br/` (pastas do Censo 2022 e do CNEFE) e `https://geoftp.ibge.gov.br/`
- **Pacote Python:** `pip install geobr` (IPEA), por exemplo `geobr.read_census_tract(code_tract=5208707)`
- **Formato:** shapefile, GeoPackage e CSV
- **Observação:** é download de arquivo, não API REST. Baixe uma vez e carregue no PostGIS.

### 1.4 `aopdata`: Acesso a Oportunidades (IPEA)
- **Para que serve:** acessibilidade a empregos, saúde, educação e lazer, **já calculada em hexágonos H3** para Goiânia, por modo de transporte. Economiza semanas de trabalho.
- **Pacote Python:** `pip install aopdata`, por exemplo `aopdata.read_access(city='goi', mode='public_transport', year=2019, geometry=True)`
- **Documentação:** https://ipeagit.github.io/aopdata/
- **Observação:** os anos de referência são antigos (2017 a 2019). Sirva como linha de base.

### 1.5 Base dos Dados
- **Para que serve:** RAIS (empregos formais por estabelecimento), Censo e muitas outras bases públicas já limpas.
- **Acesso:** BigQuery, pelo pacote `pip install basedosdados`
- **Plano gratuito:** a cota gratuita do BigQuery cobre de sobra as consultas de um protótipo (filtre sempre por `id_municipio = '5208707'`).
- **Documentação:** https://basedosdados.org/
- **Precisa:** conta Google e um projeto no Google Cloud (sem cobrança dentro da cota).

### 1.6 ~~Portal de Dados Abertos de Goiás~~ (Descartada após teste)
- **Resultado do teste:** `https://dadosabertos.go.gov.br/api/3/action/package_search` retornou página HTML `"Acesso Negado"` (bloqueio para chamadas automatizadas). Não usar no protótipo.

---

## 2. Mapa base, estabelecimentos e geocodificação

### 2.1 Overpass API (OpenStreetMap)
- **Para que serve:** ruas, calçadas, ciclovias, praças, parques e equipamentos culturais (teatros, bibliotecas, centros culturais), bares e comércio.
- **Endpoint:** `https://overpass-api.de/api/interpreter` (alternativa: `https://overpass.kumi.systems/api/interpreter`)
- **Limites:** uso justo. Evite consultas muito pesadas e guarde o resultado; não consulte a cada clique do usuário.
- **Exemplo de consulta:**
  ```
  [out:json][timeout:90];
  area["IBGE:GEOCODIGO"="5208707"]->.a;
  (
    nwr["leisure"~"park|garden|pitch"](area.a);
    nwr["amenity"~"theatre|arts_centre|library|community_centre|bar|restaurant"](area.a);
    nwr["highway"="bus_stop"](area.a);
  );
  out center tags;
  ```
- **Resultado dos testes reais nos dois recortes:**
  - *Leste da Marginal Botafogo:* 538 POIs, 100 pontos de ônibus, 34 estacionamentos, 2.358 trechos de via. Apenas **8,0%** dos POIs têm `opening_hours` e **8,8%** das vias têm `lit=yes`.
  - *Região do Campus Samambaia:* 482 POIs, 34 pontos de ônibus, 57 estacionamentos, 1.907 trechos de via. Apenas **4,1%** dos POIs têm `opening_hours` e **7,2%** das vias têm `lit`.
  - **Implicação prática:** excelente para calcular **lacuna de oferta por categoria**, mas **não** use `opening_hours` para simular fluxo dia/noite (use heurística por categoria de POI) e trate `lit=yes` apenas como sinal parcial.
- **Licença:** ODbL. Exige atribuição "© colaboradores do OpenStreetMap".

### 2.2 Overture Maps
- **Para que serve:** estabelecimentos e edificações com cobertura geralmente maior que a do OSM.
- **Acesso:** arquivos GeoParquet públicos em S3 e Azure, consultáveis com **DuckDB** sem baixar tudo.
- **Exemplo (DuckDB):**
  ```sql
  INSTALL spatial; LOAD spatial; INSTALL httpfs; LOAD httpfs;
  SELECT names.primary, categories.primary, geometry
  FROM read_parquet('s3://overturemaps-us-west-2/release/<RELEASE>/theme=places/type=place/*', hive_partitioning=1)
  WHERE bbox.xmin > -49.45 AND bbox.xmax < -49.10
    AND bbox.ymin > -16.85 AND bbox.ymax < -16.50;
  ```
- **Documentação:** https://docs.overturemaps.org/ (troque `<RELEASE>` pela versão mais recente)

### 2.3 Nominatim
- **Para que serve:** geocodificação (endereço ↔ coordenada).
- **Endpoint:** `https://nominatim.openstreetmap.org/search?q=Praça+Cívica,+Goiânia&format=json`
- **Limites:** **1 requisição por segundo**, com cabeçalho `User-Agent` identificando o projeto.

### 2.4 Photon (Komoot)
- **Para que serve:** busca enquanto o usuário digita, também baseada no OSM.
- **Endpoint:** `https://photon.komoot.io/api/?q=Lago+das+Rosas&lat=-16.68&lon=-49.25`

### 2.5 BrasilAPI e ViaCEP
- **Para que serve:** converter CEP em endereço (a BrasilAPI v2 também tenta devolver coordenadas).
- **Endpoints:** `https://brasilapi.com.br/api/cep/v2/{cep}` e `https://viacep.com.br/ws/{cep}/json/`

### 2.6 Mapillary API
- **Para que serve:** imagens de rua para auditar fachadas ativas e calçadas.
- **Endpoint:** `https://graph.mapillary.com/images?bbox=...&access_token=TOKEN`
- **Precisa:** conta gratuita e token de desenvolvedor.

---

## 3. Mobilidade e acessibilidade

### 3.1 OpenRouteService
- **Para que serve:** **isócronas** a pé, de bicicleta e de carro (áreas alcançáveis em X minutos) e matrizes de tempo de viagem.
- **Endpoint:** `POST https://api.openrouteservice.org/v2/isochrones/foot-walking`
- **Corpo:** `{"locations": [[-49.25, -16.68]], "range": [600, 900]}` (em segundos)
- **Precisa:** chave gratuita em https://openrouteservice.org/dev/
- **Limites:** cota diária e por minuto no plano gratuito (consulte o painel). Guarde as isócronas dos pontos mais consultados.

### 3.2 Isócronas por transporte público (sem API externa)
- **Ferramentas:** `r5py` (Python) ou OpenTripPlanner, rodando localmente.
- **Entrada:** extrato do OSM de Goiânia + **GTFS da RMTC**.
- **Observação:** o GTFS da RMTC **não tem download público estável**. No protótipo, use os dados do `aopdata` e peça o GTFS atualizado à CMTC pela LAI.

---

## 4. Clima e ambiente

### 4.1 Open-Meteo (principal)
- **Para que serve:** temperatura, umidade, chuva, vento e radiação, **por hora**, com histórico desde 1940 e previsão.
- **Histórico:** `https://archive-api.open-meteo.com/v1/archive?latitude=-16.68&longitude=-49.25&start_date=2024-01-01&end_date=2024-12-31&hourly=temperature_2m,relative_humidity_2m,precipitation,apparent_temperature&timezone=America/Sao_Paulo`
- **Previsão:** `https://api.open-meteo.com/v1/forecast?...`
- **Precisa:** nada. É gratuito para uso não comercial (cobre o protótipo).
- **Uso no protótipo:** calcular o índice de conforto por mês e hora e marcar os dias com umidade abaixo de 30%, 20% e 12% (faixas da Defesa Civil).

### 4.2 NASA POWER (alternativa)
- **Endpoint:** `https://power.larc.nasa.gov/api/temporal/hourly/point?parameters=T2M,RH2M,PRECTOTCORR&latitude=-16.68&longitude=-49.25&start=20240101&end=20241231&format=JSON`
- **Precisa:** nada.

### 4.3 INMET (dados oficiais)
- **Estação automática de Goiânia:** A002.
- **Acesso:** portal BDMEP (download em CSV).
- **Observação:** a API de tempo do INMET oscila. No protótipo, use o Open-Meteo e reserve o INMET para relatórios oficiais.

### 4.4 Google Earth Engine
- **Para que serve:** temperatura de superfície (Landsat 8/9) para mapear ilhas de calor, índice de vegetação (Sentinel-2) e uso do solo do **MapBiomas**.
- **Acesso:** `pip install earthengine-api`
- **Precisa:** cadastro gratuito para uso **não comercial ou de pesquisa** e um projeto no Google Cloud.
- **Uso no protótipo:** calcular uma vez, exportar a média por hexágono H3 e guardar no PostGIS.

### 4.5 Copernicus Data Space (alternativa ao Earth Engine)
- **Para que serve:** imagens Sentinel-2 via API STAC e openEO.
- **Endpoint STAC:** `https://catalogue.dataspace.copernicus.eu/stac`
- **Precisa:** conta gratuita.

---

## 5. Patrimônio e cartografia oficial

### 5.1 Geoserver do IPHAN (WFS e WMS) — Testado ✅
- **Para que serve:** poligonais de bens tombados e de entorno, incluindo o **Conjunto Art Déco de Goiânia**.
- **Endpoint WFS:** `https://geoserver.iphan.gov.br/geoserver/wfs`
- **Camadas confirmadas em teste:** `SICG:bem_poligono` (polígonos) e `SICG:Bem_Protecao` (pontos com metadados).
- **Baixar feições em GeoJSON (testado com HTTP 200):**
  ```
  https://geoserver.iphan.gov.br/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=SICG:bem_poligono&outputFormat=application/json&bbox=-49.35,-16.75,-49.20,-16.60,EPSG:4326
  ```
- **Complemento:** ficha do bem no SICG (https://sicg.iphan.gov.br), código **GO-5208707-BI-CU-00001**.

### 5.2 INDE
- **Para que serve:** catálogo nacional de geosserviços federais.
- **Visualizador:** https://visualizador.inde.gov.br/
- **Catálogo:** https://inde.gov.br/CatalogoGeoservicos

### 5.3 SIEG (Sistema Estadual de Geoinformação de Goiás)
- **Para que serve:** bases estaduais (hidrografia, sistema viário, limites, imagens).
- **Acesso:** https://www.sieg.go.gov.br, com downloads e serviços WMS/WFS (consulte a URL atual dos serviços no portal).

---

## 6. Legislação e atos oficiais

### 6.1 Querido Diário (Open Knowledge Brasil) — Testado ✅
- **Para que serve:** busca no **Diário Oficial de Goiânia**: decretos, alvarás, licitações, notificações sobre vazios urbanos (LC 371/2024), eventos.
- **Endpoint funcional (corrigido após teste):** `https://queridodiario.ok.org.br/api/gazettes?territory_ids=5208707&querystring=Vila+Nova&sort_by=descending_date&size=20`
  - *(Atenção: o subdomínio `api.queridodiario.ok.org.br` falhou com erro de SSL; use sempre `queridodiario.ok.org.br/api/`.)*
- **Resultado do teste:** **9.085 edições** de Goiânia disponíveis, atualizadas até **27/11/2026** (7.894 edições citando "Vila Nova").
- **Limites:** uso justo (cerca de 60 requisições por minuto).

### 6.2 ~~LexML~~ (Descartada após teste)
- **Resultado do teste:** `https://www.lexml.gov.br/busca/SRU` retornou tela HTML `"Verificação de segurança — Senado Federal"` (bloqueio anti-bot). Não usar no protótipo.

### 6.3 Leis municipais de Goiânia (sem API)
Baixe os PDFs e indexe para busca semântica (pgvector):
- **LC 349/2022:** Plano Diretor, com texto e volume de mapas (portal da Câmara Municipal)
- **LC 363/2023:** Parcelamento do solo
- **LC 364/2023:** Código de Obras e Edificações
- **LC 371/2024:** Vazios urbanos e PEUC
- **LC 373/2024:** Outorga Onerosa
- **Código de Posturas**
- **Normas técnicas do CBMGO** para eventos temporários

---

## 7. Inteligência artificial (planos gratuitos)

| Serviço | Uso no protótipo | Observação |
|---|---|---|
| **Gemini API (Google AI Studio)** | Modelo principal com chamada de ferramentas; embeddings | Plano gratuito com limites por minuto e por dia; contexto longo, bom para PDFs. **Atenção:** no plano gratuito, os dados enviados podem ser usados para melhorar o produto, então não envie dados sensíveis |
| **Groq** | Respostas rápidas com modelos abertos (Llama, Qwen) | Plano gratuito com limite de requisições |
| **OpenRouter (modelos `:free`)** | Testar vários modelos com a mesma API | Modelos gratuitos com limite diário |
| **Ollama (local)** | Rodar modelos e embeddings sem custo nem envio de dados | Exige uma máquina razoável (16 GB de RAM ou mais) |
| **Embeddings abertos** (`bge-m3`, `multilingual-e5`) | Indexar as leis em português | Rodam localmente via `sentence-transformers` ou Ollama |

**Recomendação para o protótipo:** use a **Gemini API** (plano gratuito) como modelo principal e o **`bge-m3` local** para os embeddings das leis. Coloque o **LiteLLM** como camada intermediária, para trocar de modelo sem reescrever código.

---

## 8. Coleta cidadã

### 8.1 KoboToolbox API
- **Para que serve:** formulários offline para contagem de pedestres pelo método Gehl, percepção de segurança e mapeamento colaborativo. As respostas vêm georreferenciadas.
- **Endpoint:** `https://kf.kobotoolbox.org/api/v2/assets/{uid}/data/?format=json`
- **Precisa:** conta gratuita e token (o servidor humanitário também é gratuito para ONGs).

---

## 9. Frontend e visualização (sem chave)

| Ferramenta | Função |
|---|---|
| **MapLibre GL JS** | Mapa interativo vetorial |
| **OpenFreeMap** (`https://tiles.openfreemap.org/styles/liberty`) | Mapa de fundo gratuito, sem chave |
| **deck.gl** (`H3HexagonLayer`) | Visualizar os hexágonos e os mapas de calor |
| **Martin** ou **pg_tileserv** | Servir as camadas do PostGIS como tiles vetoriais |

---

## 10. Stack recomendada para o protótipo (tudo gratuito)

```
Docker Compose
├── PostgreSQL 16 + PostGIS + h3-pg + pgvector
├── Martin (tiles vetoriais)
├── API FastAPI (Python)
│   ├── coletores: ibge.py, osm.py, clima.py, iphan.py, diario.py, aop.py
│   ├── indices: ipa.py, iau.py
│   └── ferramentas da IA: perfil_local, ranking_ipa, checar_patrimonio,
│       isocrona, clima_janela, buscar_legislacao, buscar_diario_oficial
├── LiteLLM → Gemini API (plano gratuito) / Ollama
└── Frontend: MapLibre + deck.gl + chat
```

**Bibliotecas Python:** `requests`, `geopandas`, `shapely`, `h3`, `geobr`, `aopdata`, `duckdb`, `basedosdados`, `earthengine-api`, `sentence-transformers`, `fastapi`, `litellm`, `psycopg`.

---

## 11. Ordem sugerida de integração

1. [ ] Limite municipal (IBGE) e grade H3 na resolução 9
2. [ ] Censo 2022 por setor, redistribuído para os hexágonos
3. [ ] OSM e Overture: estabelecimentos, praças, equipamentos culturais, pontos de ônibus
4. [ ] `aopdata`: acessibilidade de base
5. [ ] Open-Meteo: conforto climático por mês e hora
6. [ ] IPHAN WFS: poligonais de patrimônio
7. [ ] Cálculo do IPA e do IAU no PostGIS
8. [ ] Mapa com MapLibre e deck.gl
9. [ ] Leis indexadas (pgvector) e ferramenta `buscar_legislacao`
10. [ ] Querido Diário
11. [ ] Chat de IA com chamada de ferramentas
12. [ ] Opcionais: Earth Engine (ilha de calor), OpenRouteService, KoboToolbox

---

## 12. Dados importantes que não têm API gratuita (pedir pela LAI em paralelo)

| Dado | Órgão | Uso |
|---|---|---|
| Zoneamento, lotes e uso do solo em vetor | SEPLANH | Substituir CNEFE e OSM pelo dado oficial |
| GTFS atualizado | CMTC | Isócronas por transporte público |
| Bilhetagem por ponto e por hora | CMTC / RedeMob | Fluxo real de pessoas |
| Ocorrências georreferenciadas | SSP-GO | Camada de segurança |
| Alvarás de eventos (últimos 3 anos) | Prefeitura | Histórico de eventos |
| Imóveis notificados pela LC 371/2024 | SEPLANH | Vazios urbanos |
| Strava Metro | Parceria (gratuita para órgãos públicos) | Fluxos de bicicleta e corrida |

---

## 13. Cuidados

- **Cache primeiro:** baixe e guarde no PostGIS. A plataforma nunca deve depender de uma API externa em tempo real para responder ao usuário.
- **Atribuição:** OSM (ODbL), Overture, IBGE, IPHAN e Open-Meteo exigem crédito na interface.
- **Data de cada camada:** mostre a data de atualização no mapa.
- **IA sem números inventados:** todo número deve vir de uma ferramenta, e toda resposta deve citar a fonte.
- **LGPD:** só dados agregados; nenhum dado pessoal nos prompts enviados a APIs gratuitas de IA.
- **Endpoints mudam:** teste cada fonte antes de cada demonstração e tenha uma alternativa (Open-Meteo ↔ NASA POWER, Overpass ↔ Overture, Earth Engine ↔ Copernicus).
