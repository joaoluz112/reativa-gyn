# Reativa GYN: MVP para o hackathon "Redesenho urbano de espaços subutilizados"

> **Recorte expandido (corredor contínuo Leste Botafogo → Campus Samambaia):**
> - **Polo 1 — Leste da Marginal Botafogo:** Setor Leste Vila Nova, Setor Leste Universitário e Negrão de Lima.
> - **Polo 2 — Região do Campus Samambaia (UFG):** Vila Itatiaia, Chácaras Califórnia, Residencial Alice Barbosa, Vila Jardim Pompéia, Parque das Flores, Jardim Guanabara, e os bairros de transição **Santa Genoveva** e **Setor Jaó**.
>
> **Nome provisório:** *Reativa GYN*. Alternativas: *Ocupa Botafogo*, *Vizinha*.

> [!NOTE]
> As afirmações sobre os bairros (infraestrutura instalada, proximidade do Centro e das universidades, acesso pela Marginal e pelo Eixo Anhanguera) são **hipóteses de produto**. Confirme com os dados do próprio MVP antes do pitch. Use números reais só onde os tiver medido.

---

## 1. Proposta de valor

### Pitch de elevador (cerca de 45 segundos)

> "Goiânia gastou décadas construindo infraestrutura no eixo que vai da região leste da Marginal Botafogo até o Campus Samambaia da UFG: asfalto, rede de água e esgoto, transporte e milhares de estudantes circulando todo dia. Mesmo assim, há galpões fechados e ruas apagadas à noite em bairros como Vila Nova e Setor Leste Universitário, e uma forte carência de comércio e serviços ao redor da Vila Itatiaia e do Samambaia, enquanto a cidade continua se espalhando para a periferia e pagando para levar infraestrutura nova até lá.
>
> O **Reativa GYN** é um **match inteligente entre pessoas, negócios e espaços ociosos**. Ele cruza o perfil de quem quer morar ou empreender com dados abertos e com informações colaborativas dos moradores. A recomendação vem acompanhada de **prós e contras transparentes** (fluxo de dia e de noite, iluminação, estacionamento, incentivos), de um **Selo de Prontidão** que diz se o imóvel está pronto ou precisa de retrofit, e de um mecanismo que **prioriza quem já é do bairro** e incentiva o uso compartilhado.
>
> O resultado: ocupamos a cidade que já existe, geramos renda local e reduzimos a pressão por expansão urbana, **sem expulsar quem está lá**."

### Impacto em três dimensões

| Dimensão | Problema | Como a plataforma resolve | Métrica de impacto |
|---|---|---|---|
| **Urbana** | Infraestrutura instalada e ociosa; expansão para a periferia | Direciona demanda para áreas já servidas | Imóveis ociosos reativados; m² ocupados |
| **Econômica** | Empreendedor escolhe o ponto "no escuro"; proprietário não encontra inquilino | Match por lacuna de oferta, com dados transparentes | Negócios abertos; tempo médio de vacância |
| **Social** | Medo de gentrificação; insegurança percebida; vizinhança desconectada | Prioridade para quem é local, uso compartilhado, contratação no bairro | Percentual de novos negócios com donos ou funcionários do bairro |

### Diferenciais diante de um portal imobiliário comum

1. **Recomenda o lugar, não só o imóvel:** "onde o seu negócio faz falta".
2. **Mostra os contras:** a confiança vem da transparência, inclusive sobre o que é ruim.
3. **Diz de onde vem cada dado:** cada informação aparece marcada como *Oficial*, *Estimado* ou *Colaborativo*.
4. **Mede seu próprio risco de gentrificação** e muda as recomendações quando ele sobe.

---

## 2. Escopo do MVP para o hackathon

### Prioridades (método MoSCoW)

| Prioridade | Funcionalidade | Por quê |
|---|---|---|
| **Must (obrigatório)** | Mapa da região com hexágonos coloridos pelo **score de Match** | Maior impacto visual na demo |
| **Must** | Formulário de perfil (Cidadão ou Empresa) → **top 3 áreas recomendadas** | Coração da proposta |
| **Must** | **Card de prós e contras** por área, com marcação de origem do dado | Camada de confiança |
| **Must** | **5 a 8 imóveis de exemplo** com **Selo de Prontidão** | Mostra a funcionalidade anti-gargalo |
| **Should (desejável)** | **Explicação gerada por IA** ("Por que esta área para você?") | Efeito "uau" com pouco código |
| **Should** | **Botão "Reportar imóvel ocioso ou carência"** que grava no banco e aparece no mapa ao vivo | Prova que a camada colaborativa funciona |
| **Should** | Alternância **dia/noite** no mapa (fluxo e iluminação) | Responde à objeção "é perigoso à noite" |
| **Could (se sobrar tempo)** | **Termômetro de Gentrificação** por área | Antecipa a principal crítica |
| **Could** | Galpão compartilhado: imóvel dividido em módulos com vagas | Mostra o modelo anti-gentrificação |
| **Won't (visão de futuro)** | Login completo, verificação de corretores pelo CRECI, integração com cartório e IPTU, dados de fluxo em tempo real, painel para a Prefeitura, contratos | Mencionar só no slide de roadmap |

### Plano de horas (equipe de 4 pessoas, cerca de 12 horas)

| Horas | Dados (1 pessoa) | Backend e IA (1) | Frontend (1) | Produto e pitch (1) |
|---|---|---|---|---|
| 0–1 | Recorte do polígono e grade H3 | Criar o projeto Supabase | Esqueleto do app com o mapa | Definir personas e roteiro da demo |
| 1–4 | Baixar dados do OSM e do IBGE; montar a base simulada (mock) | Calcular os scores e expor a API | Hexágonos no mapa e formulário de perfil | Pesquisar incentivos e referências |
| 4–7 | Montar os imóveis de exemplo com selo | Integrar a explicação por IA | Cards de prós e contras e de imóvel | Fazer os slides |
| 7–9 | Ajustar pesos e validar coerência | Endpoint do reporte colaborativo | Modal de reporte e modo noturno | Ensaio 1 |
| 9–11 | Termômetro de Gentrificação | Correções | Polimento visual | Ensaio 2 e respostas às críticas |
| 11–12 | **Congelar o código** | **Fazer deploy** | **Testar no celular** | **Ensaio final** |

### Roteiro da demo (3 minutos)

1. **(0:00) O problema:** foto de um galpão fechado na Vila Nova + "a infraestrutura já está paga".
2. **(0:30) Persona Empresa:** "Ana tem uma padaria artesanal e quer abrir a segunda loja". Ela preenche o perfil e o mapa acende.
3. **(1:00) Match:** top 3 áreas. Ela clica na primeira e abre o card de prós e contras, com as marcações *Oficial*, *Estimado* e *Colaborativo*. Depois troca para o modo **noite**.
4. **(1:30) Imóvel:** galpão com selo **Amarelo (retrofit leve)** e opção de **uso compartilhado** com mais dois negócios. A IA explica a recomendação.
5. **(2:00) Camada colaborativa:** alguém da plateia reporta um imóvel ocioso pelo celular, e ele **aparece no mapa ao vivo**.
6. **(2:30) Gentrificação:** o termômetro mostra como a plataforma prioriza quem é local.
7. **(2:50) Fechamento:** impacto e próximos passos (piloto com a Prefeitura e associações de moradores).

> [!TIP]
> O momento de maior efeito é o **reporte ao vivo da plateia**. Deixe um QR Code no slide e teste a conexão antes de apresentar.

---

## 3. Jornada do usuário

### Perfil Cidadão (morar e/ou trabalhar)

```mermaid
flowchart TD
    A["Entrada: quero morar ou trabalhar na região"] --> B["Perfil: profissão, onde trabalha, modo de transporte, orçamento, prioridades"]
    B --> C["Mapa com score de Match por hexágono"]
    C --> D["Top 3 áreas com o motivo de cada uma"]
    D --> E["Card de prós e contras: tempo até o trabalho, iluminação, fluxo à noite, serviços"]
    E --> F["Imóveis disponíveis com Selo de Prontidão"]
    F --> G{"Interessou?"}
    G -->|Sim| H["Contato com proprietário ou corretor local"]
    G -->|Não| I["Ajusta as prioridades e o mapa recalcula"]
    H --> J["Convite para contribuir: reportar carências do bairro"]
```

**Perguntas do perfil (no máximo 6, para a demo andar rápido):**
1. O que você busca? Morar, trabalhar como autônomo, ou os dois.
2. Profissão ou serviço que você oferece (ex.: cabeleireira, desenvolvedor, costureira).
3. Onde você trabalha ou estuda (ponto no mapa).
4. Como você se desloca (a pé, bicicleta, ônibus, carro).
5. Faixa de orçamento.
6. O que mais pesa para você: segurança, silêncio, vida noturna, estacionamento, perto do trabalho.

**Como funciona o match para o profissional autônomo:** a lógica é a mesma da empresa. Uma cabeleireira recebe as áreas onde há muitos moradores e poucos salões por perto.

### Perfil Empresa (empreender)

```mermaid
flowchart TD
    A["Entrada: quero abrir ou expandir um negócio"] --> B["Perfil: segmento, porte, área necessária, horário, público-alvo, orçamento"]
    B --> C["Mapa de lacuna de oferta: onde o segmento falta"]
    C --> D["Top 3 áreas"]
    D --> E["Card de prós e contras: fluxo diurno e noturno, concorrência, estacionamento, acesso viário, incentivos"]
    E --> F["Imóveis com Selo de Prontidão e opção de espaço compartilhado"]
    F --> G["Ecossistema local: fornecedores e mão de obra do bairro"]
    G --> H["Manifestação de interesse"]
```

### Perfil Colaborador (morador ou corretor): a jornada que alimenta a base

1. Abre o app, sem login no MVP.
2. Toca em **"Reportar"** e escolhe: imóvel ocioso, carência (ex.: "falta farmácia"), problema (ex.: "rua escura").
3. Marca o ponto no mapa, adiciona foto opcional e responde 3 perguntas sobre o estado do imóvel.
4. O reporte aparece no mapa com o selo *Colaborativo – não verificado*.
5. **Na visão de futuro:** confirmações de outros usuários e de corretores verificados promovem o reporte a *Verificado*.

---

## 4. Arquitetura e estratégia de dados

### Princípio: transparência sobre a origem de cada dado

Em vez de esconder que parte dos dados é simulada, **exponha isso como funcionalidade**. Cada informação na interface leva uma destas marcações:

| Marcação | Significado | Exemplos no MVP |
|---|---|---|
| 🟢 **Oficial** | Veio de uma fonte pública ou API real | População (IBGE), estabelecimentos (OSM/Overture), patrimônio (IPHAN), clima (Open-Meteo), acessibilidade (IPEA) |
| 🟡 **Estimado** | Calculado a partir de dados indiretos ou simulado de forma calibrada | Fluxo por hora, nível de iluminação, demanda por profissão |
| 🔵 **Colaborativo** | Reportado por moradores ou corretores | Imóveis ociosos, carências, pontos escuros |

**Por que isso funciona como defesa:** a crítica "seus dados são falsos" vira "nossa plataforma é a única que diz de onde vem cada dado".

### Arquitetura do protótipo

```mermaid
flowchart LR
    subgraph Prep["Preparação offline (notebook Python)"]
        A1["IBGE: malha e Censo 2022"] --> P["Recorte da área + grade H3 (resolução 9)"]
        A2["OSM / Overture: estabelecimentos"] --> P
        A3["IPEA aopdata: acessibilidade"] --> P
        A4["Open-Meteo: clima"] --> P
        A5["IPHAN WFS: patrimônio"] --> P
        A6["Base simulada calibrada: fluxo, iluminação, imóveis"] --> P
        P --> J["hexagonos.geojson + imoveis.json"]
    end
    subgraph App["Aplicação"]
        J --> F["Frontend: Next.js + MapLibre + deck.gl"]
        F --> S["Score de Match calculado no navegador"]
        F --> API["Rota /api/explicar"]
        API --> LLM["Gemini API (plano gratuito)"]
        F <--> SB["Supabase: reportes colaborativos em tempo real"]
    end
```

**Por que essa arquitetura serve para um hackathon:**
- **Sem backend geográfico pesado:** todo o cruzamento é feito antes, num notebook, e o app só lê arquivos GeoJSON estáticos. Nada quebra durante a demo.
- **Score calculado no navegador:** os pesos do perfil mudam e o mapa recalcula na hora, o que é visualmente forte.
- **Supabase** (plano gratuito) entrega banco, armazenamento de fotos e **tempo real** (*realtime*) sem precisar escrever servidor. É isso que faz o reporte da plateia aparecer ao vivo.
- **IA só para explicar:** o modelo recebe os números já calculados e redige a justificativa. Ele não inventa dados.

### Stack (tudo gratuito)

| Camada | Ferramenta |
|---|---|
| Preparação de dados | Python, `geopandas`, `h3`, `geobr`, `aopdata`, `requests` (Overpass e Open-Meteo) |
| Frontend | Next.js ou Vite + React, MapLibre GL JS, deck.gl (`H3HexagonLayer`), Tailwind |
| Mapa de fundo | OpenFreeMap (sem chave) |
| Banco colaborativo | Supabase (Postgres + tempo real + armazenamento) |
| IA | Gemini API, plano gratuito do Google AI Studio |
| Deploy | Vercel ou Netlify (gratuitos) |

### Modelo de dados mínimo

```
hexagono (h3_id, bairro, populacao, renda_media, acess_onibus, acess_pe,
          poi_por_categoria{...}, fluxo_dia, fluxo_noite, iluminacao,
          estacionamento, conforto_termico, patrimonio, risco_gentrificacao,
          fonte_por_campo{...})

imovel   (id, h3_id, tipo, area_m2, aluguel_estimado, selo_conservacao,
          selo_regularizacao, compartilhavel, modulos_livres, fotos[], fonte)

reporte  (id, tipo[imovel_ocioso|carencia|problema], lat, lon, descricao,
          foto_url, estado_imovel, criado_em, status[nao_verificado|verificado])

negocio_local (id, nome, categoria, h3_id, fornece[], contrata)   -- simulado no MVP
```

### Fórmulas

**1. Score de Match para a Empresa (e para o profissional autônomo)**

$$
Match = 0{,}35\,L + 0{,}20\,F + 0{,}15\,A + 0{,}15\,P + 0{,}15\,C
$$

- **L, lacuna de oferta:** demanda potencial dividida pela oferta existente. Na prática, é a população (ou o fluxo) num raio de 500 m dividida pelo número de estabelecimentos daquela categoria no mesmo raio. Depois normaliza de 0 a 1.
- **F, fluxo** no horário de funcionamento informado (dia ou noite).
- **A, acesso:** pontos de ônibus, vias arteriais, estacionamento.
- **P, prontidão:** existe imóvel compatível em área e orçamento, e com que selo.
- **C, confiança:** iluminação, percepção de segurança, conforto térmico.

Os pesos mudam conforme as prioridades marcadas no perfil.

**2. Score de Match para o Cidadão que vai morar**

$$
Match = 0{,}30\,T + 0{,}25\,S + 0{,}20\,O + 0{,}15\,C + 0{,}10\,P
$$

- **T:** tempo até o trabalho ou estudo (isócrona do IPEA ou do OpenRouteService).
- **S:** serviços do dia a dia a até 10 minutos (mercado, farmácia, saúde).
- **O:** orçamento compatível com os imóveis disponíveis.
- **C:** confiança (iluminação, fluxo noturno).
- **P:** prontidão do imóvel.

**3. Selo de Prontidão do imóvel**

O selo tem duas dimensões, mostradas lado a lado:

| Conservação | Critério (checklist de 6 itens: telhado, elétrica, hidráulica, piso, acessibilidade, fachada) |
|---|---|
| 🟢 **Pronto para uso** | 6 de 6 itens em bom estado |
| 🟡 **Retrofit leve** | 4 ou 5 itens ok, com custo estimado de até R\$ 300/m² |
| 🟠 **Retrofit pesado** | 3 itens ok ou menos, ou problema estrutural |

| Regularização | Critério |
|---|---|
| ✅ **Regular** | Matrícula em ordem, habite-se e IPTU em dia |
| ⚠️ **Pendente** | Falta um documento (ex.: habite-se) |
| ❓ **Não informado** | Ainda não verificado |

**Faixa de custo:** cada selo vem com uma estimativa de custo e prazo de adequação. No MVP, use uma tabela simulada por m² e deixe claro que é uma **ordem de grandeza**.

**4. Termômetro de Gentrificação (risco de expulsão de moradores)**

$$
RG = 0{,}4\,V + 0{,}3\,\Delta A + 0{,}3\,N
$$

- **V:** vulnerabilidade social dos moradores atuais (renda e proporção de inquilinos, pelo Censo).
- **ΔA:** variação do aluguel anunciado (simulada no MVP; na visão de futuro, vem do ITBI e de anúncios).
- **N:** proporção de novos entrantes de fora do bairro.

**Quando RG passa de 0,6**, a plataforma faz três coisas: **reduz o destaque da área** para entrantes de alto padrão, **prioriza** perfis locais e modelos compartilhados, e mostra um alerta.

### Estratégia realista para cada dado

| Dado | Fonte no MVP | Marcação | Como deixar a base simulada crível (atualizado após testes reais) |
|---|---|---|---|
| Recorte e população | IBGE (malha + Censo 2022) + polígonos de bairro do OSM (Nominatim) | 🟢 | Dado real (testado ✅; os 3 bairros do Polo 1 e 7 setores do Polo 2 têm `boundary=administrative` pronto no OSM) |
| Estabelecimentos por categoria | Overpass (OSM) + Overture | 🟢 | Dado real (testado ✅): 538 POIs no Polo 1 e 482 POIs no Polo 2 — revela lacunas fortes (ex.: no entorno do Campus Samambaia há apenas 1 padaria, 1 lavanderia e 1 salão mapeados) |
| Acessibilidade ao transporte | `aopdata` (IPEA) + pontos de ônibus do OSM (100 no Polo 1; 34 no Polo 2) | 🟢 | Dado real (testado ✅) |
| Clima e conforto | Open-Meteo (reserva: NASA POWER) | 🟢 | Dado real (testado ✅: ago/2024 com 350 h abaixo de 30% de umidade) |
| Patrimônio | WFS do IPHAN (`SICG:bem_poligono` e `SICG:Bem_Protecao`) | 🟢 | Dado real (testado ✅; mostra se o imóvel exige anuência) |
| Atos municipais recentes | Querido Diário (`queridodiario.ok.org.br/api/gazettes`, cód. `5208707`) | 🟢 | Dado real (testado ✅: 9.085 edições atualizadas até 27/11/2026) |
| Endereço por CEP | BrasilAPI v2 (com lat/lon) + Photon | 🟢 | Dado real (testado ✅; acelera o reporte colaborativo) |
| **Fluxo por hora (dia e noite)** | Base simulada | 🟡 | **Calibrada por categoria de POI** (e não por `opening_hours`, que só existe em 4%–8% dos POIs do OSM): escolas, clínicas, bancos e escritórios puxam fluxo diurno; bares, restaurantes, igrejas e campi universitários (UFG/PUC) puxam fluxo noturno + proximidade de pontos de ônibus |
| **Iluminação** | `lit=yes` do OSM (sinal parcial: 7%–9% das vias) + luzes noturnas VIIRS (Earth Engine) + relatos | 🟡/🔵 | Como o OSM cobre menos de 10% das vias com `lit`, combine com satélite e reportes de rua escura |
| Estacionamento | `amenity=parking` do OSM (34 no Polo 1; 57 no Polo 2) + largura das vias | 🟡 | Indicador indireto real |
| Segurança | Simulada, com relatos colaborativos | 🟡/🔵 | Diga que a fonte oficial (SSP-GO) foi pedida pela LAI |
| Imóveis ociosos | 6 a 10 simulados (nos 2 polos) + reportes ao vivo | 🔵 | Use endereços genéricos e fotos autorizadas |
| Incentivos fiscais | Lista manual | 🟡 | Ex.: Simples Nacional e MEI, instrumentos do Plano Diretor (LC 349/2022), e o efeito da LC 371/2024, já que o IPTU progressivo sobre imóveis ociosos **motiva o proprietário a alugar**. Marque como "a validar com a Prefeitura" |
| Fornecedores e mão de obra locais | Estabelecimentos do OSM no bairro + base simulada | 🟢/🟡 | Filtrar por categorias complementares ao negócio |

### Prompt da explicação por IA (rota `/api/explicar`)

```text
Você é um consultor urbano de Goiânia. Explique em até 5 frases, em português simples,
por que a área {bairro} combina com o perfil abaixo. Use APENAS os dados fornecidos.
Cite 2 prós e 1 contra. Indique a origem de cada dado (Oficial, Estimado ou Colaborativo).
Se o risco de gentrificação for maior que 0,6, sugira um modelo de uso compartilhado.

Perfil: {perfil_json}
Dados da área: {hexagono_json}
Imóvel: {imovel_json}
```

---

## 5. Defesa contra críticas

### "Isso vai gentrificar a Vila Nova e expulsar os moradores."

- **O risco é medido e muda o comportamento da plataforma.** O Termômetro de Gentrificação reduz automaticamente o destaque de áreas em risco para entrantes de alto padrão.
- **Quem é local tem prioridade.** Moradores e negócios do bairro recebem um bônus no score e aparecem primeiro como fornecedores e como fonte de mão de obra.
- **O uso compartilhado reduz a barreira de entrada.** Um galpão dividido em módulos permite que três pequenos negócios paguem o aluguel que uma rede pagaria sozinha.
- **O alvo são imóveis ociosos, não ocupados.** Reativar um galpão fechado não desaloja ninguém; o vazio é que degrada o entorno.
- **A plataforma se conecta às políticas públicas existentes:** ZEIS, locação social e o Plano Diretor.

### "Os imóveis são velhos e degradados. Ninguém quer."

- **É exatamente o problema que o Selo de Prontidão resolve.** O que afasta o interessado é a **incerteza** sobre o estado do imóvel, não o imóvel em si. O selo transforma "imóvel velho" em "retrofit leve, cerca de R\$ X por m², Y semanas".
- **O retrofit tem precedentes.** O reuso de edifícios e galpões antigos já foi usado em vários centros urbanos, inclusive no Brasil, como estratégia de requalificação. Escolha 1 ou 2 casos que vocês consigam detalhar com segurança.
- **O proprietário tem motivo para agir.** A LC 371/2024 (vazios urbanos e PEUC) e o IPTU progressivo aumentam o custo de manter o imóvel fechado. A plataforma é a saída mais barata para ele.

### "Os dados de fluxo e segurança são inventados."

- **Toda informação traz a origem.** Nada simulado se passa por oficial.
- **Os dados simulados são calibrados com dados reais** (horário dos estabelecimentos, pontos de ônibus, luz noturna por satélite). São estimativas metodológicas, não números chutados.
- **A arquitetura está pronta para o dado real.** Bilhetagem da CMTC, ocorrências da SSP-GO e zoneamento da SEPLANH já foram pedidos (ou podem ser pedidos) pela LAI, e entram no mesmo formato.
- **A camada colaborativa melhora com o uso.** Cada reporte deixa a base mais precisa.

### "Por que alguém usaria isso em vez do OLX ou do Zap Imóveis?"

- Portais imobiliários mostram **imóveis**; o Reativa mostra **onde o seu negócio faz falta** e por quê.
- Portais escondem os pontos fracos; o Reativa **mostra os contras**.
- **O modelo de negócio não depende de comissão de aluguel**, o que alinha os incentivos com o bairro. Opções: assinatura para empresas, licença de dados agregados para a Prefeitura, parceria com o Sebrae.

### "Como isso se sustenta depois do hackathon?"

| Fase | Ação | Parceiro possível |
|---|---|---|
| **0 a 3 meses** | Piloto em 1 bairro, com associação de moradores e corretores locais | Associação de moradores, CRECI-GO |
| **3 a 6 meses** | Integrar dados oficiais obtidos pela LAI | Prefeitura (SEPLANH), CMTC |
| **6 a 12 meses** | Painel de vacância para a Prefeitura, alinhado à LC 371/2024 | Prefeitura, universidades (UFG, PUC Goiás) |
| **12 meses em diante** | Expansão para outros eixos (Centro, Campinas, corredores do BRT) | Sebrae, programas de inovação do estado |

---

## Checklist final para a entrega

- [ ] Polígono do recorte unificado (Polo 1: Vila Nova, Leste Universitário, Negrão de Lima + Polo 2: Vila Itatiaia, Chácaras Califórnia, Alice Barbosa, Jardim Pompéia, Parque das Flores, Santa Genoveva, Setor Jaó, Jardim Guanabara) conferido
- [ ] `hexagonos.geojson` com todos os campos e a fonte de cada um
- [ ] 5 a 8 imóveis de exemplo com selo e fotos
- [ ] 2 personas prontas (Ana, da padaria; Lucas, desenvolvedor que quer morar perto do trabalho)
- [ ] QR Code do reporte ao vivo testado
- [ ] Explicação da IA testada com 3 perfis diferentes
- [ ] Deploy publicado e uma gravação de tela como reserva, caso a internet falhe
- [ ] Slide com as respostas às 5 críticas
