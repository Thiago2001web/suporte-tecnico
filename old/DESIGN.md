---
name: Gestão Técnica Pro
colors:
  surface: '#fbf8fa'
  surface-dim: '#dcd9db'
  surface-bright: '#fbf8fa'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f5f3f4'
  surface-container: '#f0edef'
  surface-container-high: '#eae7e9'
  surface-container-highest: '#e4e2e3'
  on-surface: '#1b1b1d'
  on-surface-variant: '#45474c'
  inverse-surface: '#303032'
  inverse-on-surface: '#f3f0f2'
  outline: '#75777d'
  outline-variant: '#c5c6cd'
  surface-tint: '#545f73'
  primary: '#091426'
  on-primary: '#ffffff'
  primary-container: '#1e293b'
  on-primary-container: '#8590a6'
  inverse-primary: '#bcc7de'
  secondary: '#5c5f61'
  on-secondary: '#ffffff'
  secondary-container: '#e0e3e5'
  on-secondary-container: '#626567'
  tertiary: '#001334'
  on-tertiary: '#ffffff'
  tertiary-container: '#00275b'
  on-tertiary-container: '#4c8dff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e3fb'
  primary-fixed-dim: '#bcc7de'
  on-primary-fixed: '#111c2d'
  on-primary-fixed-variant: '#3c475a'
  secondary-fixed: '#e0e3e5'
  secondary-fixed-dim: '#c4c7c9'
  on-secondary-fixed: '#191c1e'
  on-secondary-fixed-variant: '#444749'
  tertiary-fixed: '#d8e2ff'
  tertiary-fixed-dim: '#adc6ff'
  on-tertiary-fixed: '#001a42'
  on-tertiary-fixed-variant: '#004395'
  background: '#fbf8fa'
  on-background: '#1b1b1d'
  surface-variant: '#e4e2e3'
typography:
  display:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-bold:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  display-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  container-padding: 24px
  gutter: 16px
  sidebar-width: 260px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
Este sistema de design é focado em eficiência, clareza e autoridade técnica para operações de suporte em infraestrutura. A estética segue o **Minimalismo Corporativo Moderno**, priorizando a redução de ruído visual para facilitar a tomada de decisão rápida.

O objetivo é evocar uma sensação de controle e organização. O layout utiliza espaços em branco generosos, tipografia funcional e uma hierarquia clara. A interface deve parecer uma ferramenta de precisão, onde a cor é utilizada exclusivamente para sinalizar categorias e estados operacionais, nunca de forma meramente decorativa.

## Colors
A paleta é fundamentada no contraste entre o **Deep Navy (#1e293b)**, utilizado para elementos estruturais e texto principal, e o **Light Gray (#f8fafc)** para fundos de tela, garantindo frescor e legibilidade.

As cores semânticas são os pilares da categorização:
- **Azul (IT):** Tecnologia e sistemas.
- **Amarelo (Electric):** Energia e manutenção elétrica.
- **Verde (Civil):** Reparos estruturais e alvenaria.
- **Roxo (Security):** Monitoramento e controle de acesso.
- **Laranja (Telecom):** Redes e conectividade.

Utilize variações de opacidade (10-20%) dessas cores para fundos de badges e estados de hover para manter a suavidade visual.

## Typography
Utilizamos a **Inter** por sua legibilidade excepcional em telas de alta densidade e sua natureza neutra e técnica. 

A escala tipográfica é direta. Títulos de seção utilizam `headline-lg` em Deep Navy. O texto de suporte e labels de dados devem utilizar `body-md` ou `label-md` para manter a densidade de informações sem sacrificar a clareza. Para categorias e status dentro de badges, utilize `label-bold` em caixa alta (uppercase) para diferenciação imediata.

## Layout & Spacing
O sistema utiliza um **Grid Fluido de 12 colunas** para a área de conteúdo principal. O layout é estruturado por uma barra lateral fixa (`sidebar-width`) à esquerda, que abriga a navegação principal.

- **Margens:** 24px em telas desktop; 16px em mobile.
- **Gutters:** 16px constantes para separar cards de métricas e tabelas.
- **Ritmo Vertical:** Baseado em múltiplos de 4px. Elementos relacionados utilizam 8px (`stack-sm`), enquanto seções independentes utilizam 32px (`stack-lg`).

Em dispositivos móveis, o grid colapsa para 1 coluna e a barra lateral transforma-se em um menu drawer oculto.

## Elevation & Depth
A hierarquia é comunicada através de **camadas tonais** e sombras sutis. 

O fundo da aplicação utiliza o nível mais baixo (`#f8fafc`). Cards e containers de conteúdo utilizam fundo branco puro (`#ffffff`) com uma sombra ambiente extremamente difusa (Blur: 12px, Y: 4px, Opacidade: 4% de #1e293b). Isso cria uma separação clara sem parecer pesado.

Elementos interativos, como botões de ação primária, não utilizam sombras, mas sim cores sólidas de alto contraste para destacar sua funcionalidade sobre as camadas de dados.

## Shapes
Adotamos uma linguagem de formas **Soft (Nível 1)**. 

- **Cards e Modais:** `rounded-lg` (8px) para transmitir modernidade e profissionalismo.
- **Inputs e Botões:** 4px de raio, reforçando a natureza técnica e precisa da ferramenta.
- **Badges de Status:** Totalmente arredondados (pill-shaped) para se diferenciarem visualmente de elementos clicáveis retangulares.

## Components
### Botões (Buttons)
- **Primário:** Fundo Deep Navy (#1e293b), texto branco. Alto contraste para ações definitivas como "Abrir Chamado".
- **Secundário:** Borda 1px Deep Navy, fundo transparente. Para ações de suporte.

### Badges de Status
- Devem ter fundo em 15% da cor semântica e texto na cor semântica pura. Ex: Badge "Elétrica" tem fundo amarelo claro e texto amarelo escuro.

### Cards de Chamados
- Fundo branco, borda sutil de 1px em `#e2e8f0`. Devem conter o ID do chamado em `label-bold` e a categoria com a respectiva cor semântica em uma barra vertical lateral de 4px.

### Barra Lateral (Sidebar)
- Fundo Deep Navy. Itens de menu em branco com 60% de opacidade. O item ativo recebe 100% de opacidade e um indicador lateral esquerdo na cor Azul IT (#3b82f6).

### Campos de Entrada (Inputs)
- Bordas finas em cinza médio, foco (focus) sinalizado com anel de 2px em Azul IT. Labels sempre posicionadas acima do campo em `label-md`.
