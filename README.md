# Gestão Técnica Pro — Suporte IT

Plataforma moderna e completa de **Suporte Técnico e Gerenciamento de Infraestrutura (ITSM)**, integrada em tempo real com **Supabase Database**.

---

## 🚀 Funcionalidades Principais

- 📊 **Painel Geral (Dashboard):** Visão geral em tempo real de chamados, métricas operacionais, gráficos de criticidade e distribuição por categoria/status.
- 🔍 **Busca & Filtros Globais:** Pesquisa rápida por título ou usuário solicitante, com filtro dinâmico de status em formato de combo.
- 🎫 **Gestão de Chamados:** Cadastro de novos tickets, edição detalhada, deleção individual e designação de técnicos com cargo de suporte.
- 👥 **Controle de Acesso por Perfil (RBAC):**
  - **Administrador:** Acesso completo (gestão de usuários, categorias, status, identidade visual e limpeza global de chamados com autenticação).
  - **Técnico:** Gestão e atendimento aos chamados com restrição de alteração de prioridade (somente status).
  - **Cliente:** Abertura e acompanhamento dos seus próprios chamados.
- ❓ **Informações de Ajuda Customizáveis:** Popover interativo no cabeçalho com canais de suporte (e-mail, site, telefone/ramal).
- 🎨 **Identidade Visual Personalizável:** Configuração de títulos, subtítulos e logotipo corporativo.

---

## 🛠️ Tecnologias Utilizadas

- **Frontend:** HTML5 Semântico, Vanilla CSS (Design Tokens, Grid & Flexbox, Glassmorphism, Material Symbols), JavaScript Moderno (ES6+).
- **Backend & Database:** [Supabase](https://supabase.com) (PostgreSQL em Nuvem).
- **Deploy:** Compatível nativamente com [Vercel](https://vercel.com) e [GitHub Pages](https://pages.github.com).

---

## 📦 Como Rodar Localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
   ```
2. Abra a pasta do projeto:
   ```bash
   cd "09 Suporte tecnico"
   ```
3. Inicie um servidor local (exemplo usando Node.js ou Live Server):
   ```bash
   npx serve .
   ```
4. Acesse no navegador: `http://localhost:3000`

---

## 🌐 Deploy na Vercel

1. Suba o projeto para o seu repositório no **GitHub**.
2. Acesse [vercel.com](https://vercel.com) e faça login com sua conta do GitHub.
3. Clique em **"Add New Project"** e selecione o repositório deste projeto.
4. Mantenha as configurações padrões (o arquivo `vercel.json` já está configurado).
5. Clique em **"Deploy"**. Sua aplicação estará online em poucos segundos!
