# UNITEL INTELLIGENCE — Telecom Data Analytics

Plataforma analítica interativa desenvolvida em **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Recharts**, **Framer Motion** e **SheetJS (`xlsx`)** que transforma registos reais de comunicações (`data/Teste_H_Unitel.xlsx`) numa experiência visual luminosa (**Light Mode**) de inteligência operacional, padrões de utilização e análise financeira.

---

## Stack Tecnológica

- **Framework:** Next.js `15.3.2` (App Router, `force-dynamic` SSR na página inicial)
- **UI & Linguagem:** React `19.1.0`, TypeScript `5.8.3`
- **Estilização:** Tailwind CSS `4.1.7` (`@tailwindcss/postcss`), `class-variance-authority`, `clsx`, `tailwind-merge`
- **Componentes Primitivos:** Radix UI (`@radix-ui/react-select`, `@radix-ui/react-tabs`, `@radix-ui/react-separator`, `@radix-ui/react-slot`, `@radix-ui/react-popover`, `@radix-ui/react-tooltip`)
- **Visualização de Dados:** Recharts `2.15.3`
- **Animações & Micro-interações:** Framer Motion `12.12.1`
- **Ícones:** Lucide React `0.511.0`
- **Ingestão de Dados:** SheetJS `xlsx` `0.18.5`

---

## Arquitectura do Projecto

```text
data/
  Teste_H_Unitel.xlsx                     # Planilha fonte com os registos de comunicações

src/
  app/
    globals.css                           # Tokens do tema Light Mode, superfícies glass-panel/surface-card e grelhas
    layout.tsx                            # RootLayout com fontes Inter + Geist Mono e metadados PT
    loading.tsx                           # Estado de carregamento (Skeleton)
    page.tsx                              # Server Component: carrega e processa o ficheiro Excel no servidor

  types/
    communications.ts                     # Contratos TypeScript (registos, filtros, KPIs, séries e insights)

  lib/
    data-loader.ts                        # Leitura server-side do Excel com cache baseada em mtimeMs
    data-processing.ts                    # Detecção dinâmica de cabeçalho, normalização, preservação de formatos e mascaramento
    analytics.ts                          # Funções puras para filtragem, KPIs, séries diárias/horárias, rubricas e insights
    formatters.ts                         # Formatação pt-PT (AOA/Kz, UTT, datas, percentagens, volumes KB/MB/GB) e mascaramento
    utils.ts                              # Utilitário cn() para composição de classes Tailwind

  components/
    layout/
      AmbientBackdrop.tsx                 # Fundo atmosférico reactivo com malha de pontos e luzes com paralaxe no scroll
      Navbar.tsx                          # Barra fixa com progresso de leitura, indicador spring de secção activa e menu mobile
      Footer.tsx                          # Rodapé com informação da fonte de dados e nota de privacidade
    hero/
      HeroSection.tsx                     # Hero com paralaxe no scroll, CTAs e faixa de telemetria real
      TelecomNetworkVisual.tsx            # Constelação SVG interactiva com inclinação 3D ao cursor e nós clicáveis
    dashboard/
      UnitelIntelligenceApp.tsx           # Orquestrador client-side de estado, filtros globais e memoização analítica
      GlobalFilterBar.tsx                 # Barra sticky de filtros (período, presets, origem, rubrica e chips removíveis)
      ExecutiveOverview.tsx               # Grelha de 6 KPIs principais com barras proporcionais e SpotlightCard
      AnimatedCounter.tsx                 # Contador numérico animado com easing cúbico (requestAnimationFrame)
    analytics/
      CommunicationAnalytics.tsx          # Secção de visualizações analíticas
      ChartTooltip.tsx                    # Tooltip reutilizável em vidro fosco para gráficos Recharts
      TemporalEvolutionChart.tsx          # Evolução diária (Comunicações vs. Valor AOA) + média móvel de 4 dias (MM4)
      RubricaDistributionChart.tsx        # Distribuição por rubrica (vista barras horizontais / donut) com filtro por clique
      HourlyDistributionChart.tsx         # Distribuição nas 24 horas + resumo por faixas (Manhã, Tarde, Noite/Madrugada)
      FinancialDistributionChart.tsx      # Resumo financeiro e distribuição em AOA por rubrica (> 0 Kz vs. 0 Kz)
      OriginActivityChart.tsx             # Comparação por linha de origem (gráfico + cartões clicáveis para filtrar)
    insights/
      InsightsSection.tsx                 # Descobertas automáticas com filtragem animada por categoria
    records/
      RecordsTable.tsx                    # Tabela pesquisável, ordenável, paginada, exportação CSV e Inspector lateral
    ui/
      SpotlightCard.tsx                   # Cartão interactivo com halo luminoso que segue o cursor e realces de borda
      badge.tsx, button.tsx, card.tsx, input.tsx, select.tsx, separator.tsx, skeleton.tsx, table.tsx, tabs.tsx
```

---

## Pipeline de Dados & Privacidade

1. **Carregamento (`src/lib/data-loader.ts`)**:
   - Procura `Teste_H_Unitel.xlsx` em `data/`, raiz do projecto ou `public/data/`.
   - Lê a primeira folha via SheetJS (`XLSX.read` / `sheet_to_json` em modo matriz) e mantém cache em memória indexada pelo `mtimeMs` do ficheiro.
2. **Processamento & Preservação (`src/lib/data-processing.ts`)**:
   - Localiza automaticamente a linha de cabeçalho contendo `Origem` e `Rubrica` (nas primeiras 20 linhas).
   - **Mascaramento parcial (`maskPhoneNumber`)**: números telefónicos são mascarados (ex.: `938126768` → `938 126 ***`), mantendo chaves internas (`ORIG-01`, `DEST-001`) para agregação rigorosa. Identificadores não numéricos de serviço (ex.: `ter.ao.co`) são preservados como `destinoIsService = true`.
   - **Preservação de formatos de duração (`parseDurationField`)**:
     - `time`: durações `HH:MM:SS` convertidas em segundos apenas para ordenação, preservando `duracaoRaw`.
     - `data_kb`: volumes em KB (ex.: `1024 KB`) guardados em `duracaoKb` sem serem tratados como tempo de chamada.
     - `message`: contagens de mensagens (ex.: `1 msg`).
     - `no_amount`: registos `"No amount"`.
3. **Motor Analítico (`src/lib/analytics.ts`)**:
   - Calcula em tempo real sobre os registos filtrados: `computeOverviewKPIs`, `computeDailyActivity` (com média móvel de 4 dias `MM4`, marcação de pico e mínimo), `computeRubricaDistribution`, `computeHourlyActivity` (24 buckets horários), `computeOriginActivity` e `computeInsights` (até 8 descobertas automáticas nas categorias `volume`, `temporal`, `rede` e `financeiro`).

---

## Experiência Visual (Light Mode Imersivo)

- **Design System Claro:** Fundo porcelana (`#F7F8FC`), texto principal em ardósia (`slate-900`), acentos da marca Unitel (`#FF6B00` / `#EA580C`) e superfícies translúcidas (`glass-panel` e `surface-card`) com bordas suaves e sombras em camadas.
- **Imersão & Micro-interações:**
  - `AmbientBackdrop`: pontos arquitectónicos e gradientes difusos com paralaxe suave controlada pelo scroll.
  - `Navbar`: barra de progresso de leitura contínua na base do cabeçalho e indicador animado (`layoutId="active-nav-pill"`) sincronizado via `IntersectionObserver`.
  - `TelecomNetworkVisual`: painel 3D interactivo (`rotateX`/`rotateY` ao mover o cursor) onde os 4 nós de origem mostram métricas ao passar o rato e filtram todo o dashboard ao clicar.
  - `SpotlightCard`: halo radial que acompanha o cursor sobre os cartões de KPIs e Insights, com barras de destaque alinhadas à borda superior externa do cartão.
  - **Inspector Lateral de Registos (`RecordsTable`)**: ao clicar em qualquer linha da tabela, abre-se um painel lateral (*drawer*) com o fluxo `Origem → Destino`, metadados completos e botões de filtragem rápida para o dashboard.

---

## Executar Localmente

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

### Scripts Disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Next.js |
| `npm run build` | Gera a build estática (`out/`) optimizada para produção e valida TypeScript |
| `npm run start` | Executa a build de produção |
| `npm run lint` | Executa a verificação ESLint (`next lint`) |

---

## Publicação no GitHub Pages

O projecto está configurado para exportação estática (`output: "export"` em `next.config.ts`) e publicação automática via **GitHub Actions** (`.github/workflows/deploy.yml`).

1. No repositório do GitHub, aceda a **Settings → Pages**.
2. Em **Build and deployment → Source**, seleccione **GitHub Actions**.
3. Faça `push` para a branch `main` (ou execute o workflow manualmente em **Actions → Deploy to GitHub Pages**).
4. O workflow detecta automaticamente o `base_path` do repositório (`/Unitel-Inteligence`) através de `actions/configure-pages@v5`, gera a pasta `out/` e publica o site.
