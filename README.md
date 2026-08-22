# 🛠️ Suporte IT — Gestão Técnica Pro

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Status](https://img.shields.io/badge/status-active-success.svg)

Plataforma corporativa moderna e completa para **Suporte Técnico (ITSM)** e **Gerenciamento de Infraestrutura de TI**, construída com arquitetura SPA (Single Page Application) e integrada em tempo real ao **Supabase Database**.

Desenvolvido por: **[@Thiago2001web](https://github.com/Thiago2001web)**

---

## 📸 Visão Geral da Solução

O **Suporte IT** resolve o fluxo completo de atendimento técnico, desde a abertura de chamados pelos usuários finais até a triagem, atribuição e resolução pela equipe de suporte especializado.

### ✨ Funcionalidades Principais

- 📊 **Painel Geral (Dashboard Operacional):**
  - Métricas e KPIs em tempo real (Abertos, Em Atendimento, Peças Pendentes e Concluídos).
  - Tabela dinâmica de chamados recentes com **filtro por status em estilo combo/dropdown no canto superior direito**.
- 🔍 **Sistema de Pesquisa Inteligente:**
  - Busca global ativa nas telas de Visão Geral e Meus Chamados.
  - Filtro instantâneo por título ou nome do solicitante com acionamento por botão de lupa 🔍 ou tecla `Enter`.
- 🎫 **Gestão Completa de Chamados:**
  - Cadastro rápido, alteração de status e exclusão individual com confirmação.
  - Seletor de designação **"Atribuído a"** filtrando exclusivamente usuários com cargo de suporte (`tecnico` ou `admin`).
- 🔐 **Controle de Acesso Baseado em Perfis (RBAC):**
  - **Administrador:** Acesso irrestrito (criação e edição de usuários, categorias, status, identidade visual e limpeza global de chamados com autenticação de segurança).
  - **Técnico (Suporte):** Atendimento e atualização de status, com bloqueio seguro na alteração de prioridade.
  - **Cliente:** Abertura e acompanhamento apenas dos seus próprios chamados.
- ❓ **Central de Informações de Ajuda:**
  - Botão de interrogação `(?)` no topo direito com popover dinâmico contendo canais de suporte (E-mail, Site e Telefone/Ramal).
- 🎨 **Personalização de Marca (Branding):**
  - Upload de logomarca corporativa e personalização de títulos/subtítulos do sistema.

---

## 🏗️ Arquitetura & Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| **Frontend UI** | HTML5 Semântico, Vanilla CSS Moderno (Design Tokens, Grid/Flexbox, Glassmorphism, Micro-interações) |
| **Lógica & Roteamento** | JavaScript Moderno (ES6+), SPA Hash Router |
| **Banco de Dados & Realtime** | [Supabase](https://supabase.com) (PostgreSQL em Nuvem) |
| **Hospedagem & CI/CD** | [Vercel](https://vercel.com) com suporte a `vercel.json` |

---

## 🔒 Segurança & Variáveis de Ambiente

> **Nota de Segurança:**  
> A chave utilizada no cliente (`SUPABASE_ANON_KEY`) é pública por design do Supabase e possui permissões controladas por Row Level Security (RLS) no PostgreSQL. Chaves administrativas ou de serviço (`service_role`) **nunca** devem ser expostas no frontend.

Para consultar o modelo de configuração, veja o arquivo [.env.example](.env.example).

---

## 🚀 Como Executar Localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/Thiago2001web/suporte-tecnico.git
   ```
2. Acesse a pasta do projeto:
   ```bash
   cd suporte-tecnico
   ```
3. Execute através de um servidor HTTP estático (ex: Node.js):
   ```bash
   npx -y serve . -p 3000
   ```
4. Acesse no navegador: `http://localhost:3000`

---

## 🌐 Deploy na Vercel

1. Faça um fork ou envie o repositório para o seu GitHub.
2. Acesse o painel da [Vercel](https://vercel.com).
3. Importe o repositório `Thiago2001web/suporte-tecnico`.
4. O arquivo `vercel.json` já cuida de todas as rotas e redirects automaticamente.
5. Clique em **Deploy**.

---

## 👤 Autor

**Thiago Silva**  
GitHub: [@Thiago2001web](https://github.com/Thiago2001web)
