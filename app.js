/**
 * app.js — Gestão Técnica Pro (Suporte Técnico)
 * Arquitetura SPA Integrada ao Supabase Database (suporte-tecnico)
 * Gerenciamento em tempo real de: Chamados, Categorias Customizadas, Status Customizados e Analytics.
 */

'use strict';

// ==========================================================================
// 1. Configuração e Inicialização do Supabase Client
// ==========================================================================

const SUPABASE_URL = 'https://srdreqmgqdhtuoqrsnhd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNyZHJlcW1ncWRodHVvcXJzbmhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc0MTY2MjcsImV4cCI6MjEwMjk5MjYyN30.Bp5yq-bucAn2atrU5eY8e7og3J36L_henDcD6m10nVI';

// Fallback inicial enquanto o Supabase carrega
let supabaseClient = null;
if (window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// ==========================================================================
// 2. Camada de Acesso a Dados (Supabase + Cache Local Reativo)
// ==========================================================================

let state = {
  categories: [],
  statuses: [],
  tickets: [],
  users: [],
  currentUser: null,
  isLoading: false
};

const DataService = {
  async fetchAll() {
    state.isLoading = true;
    try {
      if (!supabaseClient && window.supabase) {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      }

      if (!supabaseClient) {
        console.warn('Supabase não disponível no momento. Utilizando dados locais.');
        return;
      }

      // Buscar Categorias, Status, Chamados e Usuários em paralelo
      const [catsRes, statsRes, tixRes, usersRes] = await Promise.all([
        supabaseClient.from('categorias').select('*').order('name'),
        supabaseClient.from('status').select('*').order('created_at'),
        supabaseClient.from('chamados').select('*').order('created_at', { ascending: false }),
        supabaseClient.from('usuarios').select('*').order('name')
      ]);

      if (catsRes.data) state.categories = catsRes.data;
      if (statsRes.data) {
        state.statuses = statsRes.data.map(s => ({
          ...s,
          text: s.text_color || s.color
        }));
      }
      if (tixRes.data) {
        state.tickets = tixRes.data.map(t => ({
          ...t,
          category: t.category_id,
          status: t.status_id,
          createdAt: t.created_at
        }));
      }
      if (usersRes.data) {
        state.users = usersRes.data;
      }
    } catch (err) {
      console.error('Erro ao sincronizar dados com o Supabase:', err);
      showToast('Falha na conexão com Supabase.', 'error');
    } finally {
      state.isLoading = false;
    }
  },

  async createTicket(ticket) {
    if (!supabaseClient) return null;
    const { data, error } = await supabaseClient.from('chamados').insert([{
      id: ticket.id,
      title: ticket.title,
      requester: ticket.requester,
      location: ticket.location,
      category_id: ticket.category,
      priority: ticket.priority,
      status_id: ticket.status || 'pendente',
      description: ticket.description,
      technician: ticket.technician || 'Técnico N1'
    }]).select();

    if (error) {
      console.error('Erro ao salvar chamado:', error);
      throw error;
    }
    await this.fetchAll();
    return data;
  },

  async updateTicket(id, updates) {
    if (!supabaseClient) return null;
    const payload = {
      updated_at: new Date().toISOString()
    };
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.requester !== undefined) payload.requester = updates.requester;
    if (updates.location !== undefined) payload.location = updates.location;
    if (updates.category !== undefined) payload.category_id = updates.category;
    if (updates.priority !== undefined) payload.priority = updates.priority;
    if (updates.status !== undefined) payload.status_id = updates.status;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.technician !== undefined) payload.technician = updates.technician;

    const { data, error } = await supabaseClient.from('chamados').update(payload).eq('id', id).select();

    if (error) {
      console.error('Erro ao atualizar chamado:', error);
      throw error;
    }
    await this.fetchAll();
    return data;
  },

  async deleteTicket(id) {
    if (!supabaseClient) return null;
    const { error } = await supabaseClient.from('chamados').delete().eq('id', id);
    if (error) {
      console.error('Erro ao excluir chamado:', error);
      throw error;
    }
    await this.fetchAll();
  },

  async deleteAllTickets() {
    if (!supabaseClient) return null;
    // Exclui todos os registros da tabela de chamados usando neq com id nulo ou id not equal a vazio
    const { error } = await supabaseClient.from('chamados').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (error) {
      console.error('Erro ao excluir todos os chamados:', error);
      throw error;
    }
    await this.fetchAll();
  },

  async createCategory(cat) {
    if (!supabaseClient) return null;
    const { error } = await supabaseClient.from('categorias').insert([{
      id: cat.id,
      name: cat.name,
      icon: cat.icon,
      color: cat.color
    }]);

    if (error) {
      console.error('Erro ao cadastrar categoria:', error);
      throw error;
    }
    await this.fetchAll();
  },

  async deleteCategory(id) {
    if (!supabaseClient) return null;
    const { error } = await supabaseClient.from('categorias').delete().eq('id', id);
    if (error) {
      console.error('Erro ao remover categoria:', error);
      throw error;
    }
    await this.fetchAll();
  },

  async createStatus(stat) {
    if (!supabaseClient) return null;
    const { error } = await supabaseClient.from('status').insert([{
      id: stat.id,
      name: stat.name,
      color: stat.color,
      bg: `${stat.color}20`,
      text_color: stat.color
    }]);

    if (error) {
      console.error('Erro ao cadastrar status:', error);
      throw error;
    }
    await this.fetchAll();
  },

  async deleteStatus(id) {
    if (!supabaseClient) return null;
    const { error } = await supabaseClient.from('status').delete().eq('id', id);
    if (error) {
      console.error('Erro ao remover status:', error);
      throw error;
    }
    await this.fetchAll();
  },

  // Gerenciamento de Usuários (Supabase)
  async createUser(user) {
    if (!supabaseClient) return null;
    const { data, error } = await supabaseClient.from('usuarios').insert([{
      id: user.id || `usr_${Date.now()}`,
      username: user.username,
      password: user.password,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role || 'cliente',
      avatar_url: user.avatar_url || null
    }]).select();

    if (error) {
      console.error('Erro ao cadastrar usuário:', error);
      throw error;
    }
    await this.fetchAll();
    return data;
  },

  async updateUser(id, updates) {
    if (!supabaseClient) return null;
    const payload = {
      updated_at: new Date().toISOString()
    };
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.username !== undefined) payload.username = updates.username;
    if (updates.password !== undefined && updates.password) payload.password = updates.password;
    if (updates.email !== undefined) payload.email = updates.email;
    if (updates.phone !== undefined) payload.phone = updates.phone;
    if (updates.role !== undefined) payload.role = updates.role;
    if (updates.avatar_url !== undefined) payload.avatar_url = updates.avatar_url;

    const { data, error } = await supabaseClient.from('usuarios').update(payload).eq('id', id).select();
    if (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
    await this.fetchAll();

    // Se o usuário logado for o editado, sincroniza na sessão
    if (state.currentUser && state.currentUser.id === id) {
      state.currentUser = { ...state.currentUser, ...payload };
      localStorage.setItem('gestao_tech_auth_user', JSON.stringify(state.currentUser));
      AuthService.applyUserRoleUI();
    }
    return data;
  },

  async deleteUser(id) {
    if (!supabaseClient) return null;
    if (state.currentUser && state.currentUser.id === id) {
      throw new Error('Você não pode excluir seu próprio usuário logado.');
    }
    const { error } = await supabaseClient.from('usuarios').delete().eq('id', id);
    if (error) {
      console.error('Erro ao excluir usuário:', error);
      throw error;
    }
    await this.fetchAll();
  }
};

// ==========================================================================
// 3. Utilitários de Interface e Notificações (Toast)
// ==========================================================================

function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="material-symbols-outlined">${type === 'success' ? 'check_circle' : 'error'}</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('is-visible'));

  setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function timeAgo(dateString) {
  if (!dateString) return 'recente';
  const diff = Math.floor((new Date() - new Date(dateString)) / 60000);
  if (diff < 1) return 'agora mesmo';
  if (diff < 60) return `há ${diff} min`;
  const hours = Math.floor(diff / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  return `há ${days} d`;
}

// ==========================================================================
// 4. Módulo de Autenticação e Controle de Acesso Baseado em Perfis (RBAC)
// ==========================================================================

const AuthService = {
  getStoredUser() {
    const raw = localStorage.getItem('gestao_tech_auth_user');
    return raw ? JSON.parse(raw) : null;
  },

  async login(username, password) {
    if (!state.users || state.users.length === 0) {
      await DataService.fetchAll();
    }

    const user = state.users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
    if (!user) {
      throw new Error('Usuário não encontrado.');
    }

    if (user.password !== password.trim()) {
      throw new Error('Senha incorreta.');
    }

    state.currentUser = user;
    localStorage.setItem('gestao_tech_auth_user', JSON.stringify(user));
    this.applyUserRoleUI();
    return user;
  },

  logout() {
    state.currentUser = null;
    localStorage.removeItem('gestao_tech_auth_user');
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('appLayout').style.display = 'none';
    showToast('Sessão encerrada com sucesso.');
  },

  checkSession() {
    const stored = this.getStoredUser();
    if (stored) {
      state.currentUser = stored;
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('appLayout').style.display = 'flex';
      this.applyUserRoleUI();
      return true;
    } else {
      document.getElementById('loginScreen').style.display = 'flex';
      document.getElementById('appLayout').style.display = 'none';
      return false;
    }
  },

  applyUserRoleUI() {
    const user = state.currentUser;
    if (!user) return;

    const role = user.role || 'cliente';

    // Sidebar & Header Profile UI
    const sideName = document.getElementById('sidebarUserName');
    const sideStatus = document.getElementById('sidebarUserStatusText');
    const headName = document.getElementById('headerUserName');
    const headBadge = document.getElementById('headerUserRoleBadge');

    const roleLabels = {
      admin: 'Administrador',
      tecnico: 'Técnico',
      cliente: 'Cliente'
    };

    if (sideName) sideName.textContent = user.name;
    if (sideStatus) sideStatus.textContent = `Online • ${roleLabels[role] || role}`;
    if (headName) headName.textContent = user.name;
    if (headBadge) {
      headBadge.className = `badge-role badge-role--${role}`;
      headBadge.textContent = roleLabels[role] || role;
    }

    // Avatares
    const hasPhoto = Boolean(user.avatar_url);
    const sideImg = document.getElementById('sidebarAvatarImg');
    const sideIcon = document.getElementById('sidebarAvatarIcon');
    if (sideImg && sideIcon) {
      if (hasPhoto) {
        sideImg.src = user.avatar_url;
        sideImg.style.display = 'block';
        sideIcon.style.display = 'none';
      } else {
        sideImg.style.display = 'none';
        sideIcon.style.display = 'block';
      }
    }

    const headImg = document.getElementById('headerAvatarImg');
    const headIcon = document.getElementById('headerAvatarIcon');
    if (headImg && headIcon) {
      if (hasPhoto) {
        headImg.src = user.avatar_url;
        headImg.style.display = 'block';
        headIcon.style.display = 'none';
      } else {
        headImg.style.display = 'none';
        headIcon.style.display = 'block';
      }
    }

    // Configurações Profile Card
    const confName = document.getElementById('configUserNameTitle');
    if (confName) confName.textContent = user.name;
    const confBadge = document.getElementById('configUserRoleBadge');
    if (confBadge) {
      confBadge.className = `badge-role badge-role--${role}`;
      confBadge.textContent = roleLabels[role] || role;
    }
    const confEmail = document.getElementById('configUserEmailText');
    if (confEmail) {
      confEmail.innerHTML = `
        <span class="material-symbols-outlined" style="font-size: 16px;">mail</span>
        <span>${user.email || 'Sem e-mail'}</span>
      `;
    }
    const confPhone = document.getElementById('configUserPhoneText');
    if (confPhone) {
      confPhone.innerHTML = `
        <span class="material-symbols-outlined" style="font-size: 16px;">call</span>
        <span>${user.phone || 'Não informado'}</span>
      `;
    }
    const confImg = document.getElementById('configAvatarImg');
    const confIcon = document.getElementById('configAvatarIcon');
    if (confImg && confIcon) {
      if (hasPhoto) {
        confImg.src = user.avatar_url;
        confImg.style.display = 'block';
        confIcon.style.display = 'none';
      } else {
        confImg.style.display = 'none';
        confIcon.style.display = 'block';
      }
    }

    // Controle de Visibilidade de Menus / Nav
    const navPainel = document.getElementById('navLinkPainelGeral');
    const navChamados = document.getElementById('navLinkMeusChamados');
    const navRelatorios = document.getElementById('navLinkRelatorios');
    const navConfig = document.getElementById('navLinkConfiguracoes');

    // Regras de Navegação
    if (role === 'cliente') {
      // Cliente: Visualiza somente Meus Chamados e Configurações (Perfil e Senha)
      if (navPainel) navPainel.style.display = 'none';
      if (navRelatorios) navRelatorios.style.display = 'none';
      if (navChamados) navChamados.style.display = 'flex';
      if (navConfig) navConfig.style.display = 'flex';

      if (!window.location.hash || window.location.hash === '#painel-geral' || window.location.hash === '#relatorios') {
        window.location.hash = '#meus-chamados';
      }
    } else {
      // Admin e Técnico veem todas as abas
      if (navPainel) navPainel.style.display = 'flex';
      if (navChamados) navChamados.style.display = 'flex';
      if (navRelatorios) navRelatorios.style.display = 'flex';
      if (navConfig) navConfig.style.display = 'flex';
    }

    // Controle de Seções no Painel de Configurações
    const secUsers = document.getElementById('sectionConfigUsers');
    const secTickets = document.getElementById('sectionConfigTickets');
    const secProfile = document.getElementById('sectionConfigProfile');
    const secSecurity = document.getElementById('sectionConfigSecurity');
    const secCategories = document.getElementById('sectionConfigCategories');
    const secStatuses = document.getElementById('sectionConfigStatuses');
    const secBranding = document.getElementById('sectionConfigBranding');
    const secHelpInfo = document.getElementById('sectionConfigHelpInfo');
    const profileRoleGroup = document.getElementById('profileRoleGroup');

    if (role === 'admin') {
      // Administrador: Acesso Total
      if (secUsers) secUsers.style.display = 'block';
      if (secTickets) secTickets.style.display = 'block';
      if (secProfile) secProfile.style.display = 'block';
      if (secSecurity) secSecurity.style.display = 'block';
      if (secCategories) secCategories.style.display = 'block';
      if (secStatuses) secStatuses.style.display = 'block';
      if (secBranding) secBranding.style.display = 'block';
      if (secHelpInfo) secHelpInfo.style.display = 'block';
      if (profileRoleGroup) profileRoleGroup.style.display = 'block';
    } else if (role === 'tecnico') {
      // Técnico: Desabilita Sistema, Categorias, Status, Usuários, Gestão e Ajuda; Mantém Perfil e Senha
      if (secUsers) secUsers.style.display = 'none';
      if (secTickets) secTickets.style.display = 'none';
      if (secProfile) secProfile.style.display = 'block';
      if (secSecurity) secSecurity.style.display = 'block';
      if (secCategories) secCategories.style.display = 'none';
      if (secStatuses) secStatuses.style.display = 'none';
      if (secBranding) secBranding.style.display = 'none';
      if (secHelpInfo) secHelpInfo.style.display = 'none';
      if (profileRoleGroup) profileRoleGroup.style.display = 'block';
    } else if (role === 'cliente') {
      // Cliente: Altera somente perfil e senha
      if (secUsers) secUsers.style.display = 'none';
      if (secTickets) secTickets.style.display = 'none';
      if (secProfile) secProfile.style.display = 'block';
      if (secSecurity) secSecurity.style.display = 'block';
      if (secCategories) secCategories.style.display = 'none';
      if (secStatuses) secStatuses.style.display = 'none';
      if (secBranding) secBranding.style.display = 'none';
      if (secHelpInfo) secHelpInfo.style.display = 'none';
      if (profileRoleGroup) profileRoleGroup.style.display = 'block';
    }
  }
};

// ==========================================================================
// 5. Roteador SPA & Navegação
// ==========================================================================

function navigateToView(viewId) {
  const user = state.currentUser;
  if (!user) {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('appLayout').style.display = 'none';
    return;
  }

  // Proteção de rota para Cliente
  if (user.role === 'cliente' && (viewId === 'view-painel-geral' || viewId === 'view-relatorios')) {
    viewId = 'view-meus-chamados';
    window.location.hash = '#meus-chamados';
  }

  document.querySelectorAll('.app-view').forEach(view => {
    view.classList.remove('is-visible');
  });

  const targetView = document.getElementById(viewId);
  if (targetView) {
    targetView.classList.add('is-visible');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.sidebar__nav-item').forEach(link => {
    link.classList.toggle('is-active', link.getAttribute('data-view') === viewId);
  });

  // Exibir a barra de pesquisa do cabeçalho SOMENTE nas telas de Visão Geral e Meus Chamados
  const headerSearch = document.getElementById('headerSearchContainer');
  if (headerSearch) {
    if (viewId === 'view-painel-geral' || viewId === 'view-meus-chamados') {
      headerSearch.style.display = 'flex';
    } else {
      headerSearch.style.display = 'none';
    }
  }

  if (viewId === 'view-painel-geral') renderDashboard();
  if (viewId === 'view-meus-chamados') renderAllTickets();
  if (viewId === 'view-relatorios') renderReports();
  if (viewId === 'view-configuracoes') renderConfigPanel();
}

function handleHashChange() {
  const hash = window.location.hash.replace('#', '') || 'painel-geral';
  const viewMap = {
    'painel-geral': 'view-painel-geral',
    'meus-chamados': 'view-meus-chamados',
    'relatorios': 'view-relatorios',
    'configuracoes': 'view-configuracoes'
  };

  let targetViewId = viewMap[hash] || 'view-painel-geral';
  const user = state.currentUser;
  if (user && user.role === 'cliente' && (targetViewId === 'view-painel-geral' || targetViewId === 'view-relatorios')) {
    targetViewId = 'view-meus-chamados';
  }

  navigateToView(targetViewId);
}

window.addEventListener('hashchange', handleHashChange);

// ==========================================================================
// 6. Renderizador: Painel Geral (Dashboard)
// ==========================================================================

let dashboardCurrentStatusFilter = 'todos';

function renderDashboard() {
  const allTickets = state.tickets;
  const categories = state.categories;
  const statuses = state.statuses;

  // Preencher dinamicamente o combo de status (caso ainda não tenha as opções)
  const statusSelect = document.getElementById('dashboardStatusFilterSelect');
  if (statusSelect) {
    const currentVal = statusSelect.value || dashboardCurrentStatusFilter;
    let optionsHtml = `<option value="todos">Todos os Status (${allTickets.length})</option>`;
    statuses.forEach(st => {
      const count = allTickets.filter(t => t.status === st.id).length;
      optionsHtml += `<option value="${st.id}" ${st.id === currentVal ? 'selected' : ''}>${st.name} (${count})</option>`;
    });
    statusSelect.innerHTML = optionsHtml;
    statusSelect.value = dashboardCurrentStatusFilter;

    // Listener de mudança (apenas uma vez)
    statusSelect.onchange = (e) => {
      dashboardCurrentStatusFilter = e.target.value;
      renderDashboard();
    };
  }

  // Filtragem dos chamados para o painel se um status estiver selecionado
  const filteredTickets = dashboardCurrentStatusFilter === 'todos'
    ? allTickets
    : allTickets.filter(t => t.status === dashboardCurrentStatusFilter);

  const abertos = allTickets.filter(t => t.status === 'pendente' || t.status === 'aberto' || t.status === 'aguardando').length;
  const emAtendimento = allTickets.filter(t => t.status === 'em_andamento').length;
  const concluidos = allTickets.filter(t => t.status === 'concluido' || t.status === 'resolvido').length;
  const criticos = allTickets.filter(t => t.priority === 'critica' && t.status !== 'concluido').length;

  document.getElementById('metric-abertos-val').textContent = abertos;
  document.getElementById('metric-em-atendimento-val').textContent = emAtendimento;
  document.getElementById('metric-concluidos-val').textContent = concluidos;
  document.getElementById('metric-criticos-val').textContent = criticos;

  const tbody = document.getElementById('recentTicketsTableBody');
  tbody.innerHTML = '';

  const recents = [...filteredTickets].slice(0, 5);
  if (recents.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 24px; color: var(--color-on-surface-variant);">
          Nenhum chamado encontrado para o status selecionado.
        </td>
      </tr>
    `;
    return;
  }

  recents.forEach(ticket => {
    const cat = categories.find(c => c.id === ticket.category) || { name: ticket.category, color: '#1e293b', icon: 'confirmation_number' };
    const stat = statuses.find(s => s.id === ticket.status) || { name: ticket.status, bg: '#e0e3e5', text: '#191c1e' };

    const tr = document.createElement('tr');
    tr.className = 'ticket-row';
    tr.innerHTML = `
      <td>
        <div class="ticket-row__accent" style="background-color: ${cat.color};"></div>
        <span class="ticket-id">#${ticket.id}</span>
      </td>
      <td>
        <div class="ticket-subject">
          <div class="ticket-subject__icon-wrap" style="color: ${cat.color};">
            <span class="material-symbols-outlined">${cat.icon}</span>
          </div>
          <div>
            <p class="ticket-subject__title">${ticket.title}</p>
            <p class="ticket-subject__meta">${ticket.requester} • ${ticket.location || 'Geral'}</p>
          </div>
        </div>
      </td>
      <td>
        <span class="badge-category" style="background-color: ${cat.color}20; color: ${cat.color};">
          <span class="badge-category__dot" style="background-color: ${cat.color};"></span>
          ${cat.name}
        </span>
      </td>
      <td>
        <span class="badge-priority badge-priority--${ticket.priority}">
          ${ticket.priority.toUpperCase()}
        </span>
      </td>
      <td>
        <span class="badge-status" style="background-color: ${stat.color ? stat.color + '20' : stat.bg}; color: ${stat.color || stat.text};">
          <span class="badge-status__pulse" style="background-color: ${stat.color || stat.text};"></span>
          ${stat.name}
        </span>
      </td>
      <td>
        <div class="action-btn-group">
          <button class="action-btn" title="Editar Chamado" onclick="openTicketDetailsModal('${ticket.id}')">
            <span class="material-symbols-outlined">edit_note</span>
          </button>
          <button class="action-btn" title="Excluir Chamado" style="color: var(--color-error);" onclick="deleteTicketDirect('${ticket.id}')">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================================================
// 7. Renderizador: Meus Chamados (Filtrado para Cliente)
// ==========================================================================

let currentTicketStatusFilter = 'todos';
let currentTicketSearchQuery = '';

function renderAllTickets() {
  const user = state.currentUser;
  let tickets = state.tickets;

  // Se o usuário for cliente, exibe somente seus próprios chamados
  if (user && user.role === 'cliente') {
    tickets = tickets.filter(t => 
      t.requester && (
        t.requester.toLowerCase() === user.name.toLowerCase() ||
        t.requester.toLowerCase().includes(user.username.toLowerCase())
      )
    );
  }

  const categories = state.categories;
  const statuses = state.statuses;

  const filterContainer = document.getElementById('ticketsStatusFilter');
  filterContainer.innerHTML = `
    <button class="filter-tab ${currentTicketStatusFilter === 'todos' ? 'filter-tab--active' : 'filter-tab--inactive'}" data-stat="todos" type="button">
      Todos (${tickets.length})
    </button>
  `;

  statuses.forEach(st => {
    const count = tickets.filter(t => t.status === st.id).length;
    const isActive = currentTicketStatusFilter === st.id;
    const btn = document.createElement('button');
    btn.className = `filter-tab ${isActive ? 'filter-tab--active' : 'filter-tab--inactive'}`;
    btn.textContent = `${st.name} (${count})`;
    btn.type = 'button';
    btn.onclick = () => {
      currentTicketStatusFilter = st.id;
      renderAllTickets();
    };
    filterContainer.appendChild(btn);
  });

  const btnTodos = filterContainer.querySelector('[data-stat="todos"]');
  if (btnTodos) {
    btnTodos.onclick = () => {
      currentTicketStatusFilter = 'todos';
      renderAllTickets();
    };
  }

  const tbody = document.getElementById('allTicketsTableBody');
  tbody.innerHTML = '';

  const filtered = tickets.filter(t => {
    const matchStatus = currentTicketStatusFilter === 'todos' || t.status === currentTicketStatusFilter;
    const q = currentTicketSearchQuery.toLowerCase();
    const matchQuery = !q || t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.requester.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 32px; color: var(--color-on-surface-variant);">
          Nenhum chamado encontrado.
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(ticket => {
    const cat = categories.find(c => c.id === ticket.category) || { name: ticket.category, color: '#1e293b', icon: 'confirmation_number' };
    const stat = statuses.find(s => s.id === ticket.status) || { name: ticket.status, bg: '#e0e3e5', text: '#191c1e' };

    const tr = document.createElement('tr');
    tr.className = 'ticket-row';
    tr.innerHTML = `
      <td>
        <div class="ticket-row__accent" style="background-color: ${cat.color};"></div>
        <span class="ticket-id">#${ticket.id}</span>
      </td>
      <td>
        <div class="ticket-subject">
          <div class="ticket-subject__icon-wrap" style="color: ${cat.color};">
            <span class="material-symbols-outlined">${cat.icon}</span>
          </div>
          <div>
            <p class="ticket-subject__title">${ticket.title}</p>
            <p class="ticket-subject__meta">${ticket.requester} • ${ticket.location || 'Geral'}</p>
          </div>
        </div>
      </td>
      <td>
        <span class="badge-category" style="background-color: ${cat.color}20; color: ${cat.color};">
          <span class="badge-category__dot" style="background-color: ${cat.color};"></span>
          ${cat.name}
        </span>
      </td>
      <td>
        <span class="badge-priority badge-priority--${ticket.priority}">
          ${ticket.priority.toUpperCase()}
        </span>
      </td>
      <td>
        <span class="badge-status" style="background-color: ${stat.color ? stat.color + '20' : stat.bg}; color: ${stat.color || stat.text};">
          <span class="badge-status__pulse" style="background-color: ${stat.color || stat.text};"></span>
          ${stat.name}
        </span>
      </td>
      <td>
        <div class="action-btn-group">
          <button class="action-btn" title="Editar Chamado" onclick="openTicketDetailsModal('${ticket.id}')">
            <span class="material-symbols-outlined">edit_note</span>
          </button>
          <button class="action-btn" title="Excluir Chamado" style="color: var(--color-error);" onclick="deleteTicketDirect('${ticket.id}')">
            <span class="material-symbols-outlined">delete</span>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById('filterTicketsInput')?.addEventListener('input', (e) => {
  currentTicketSearchQuery = e.target.value;
  renderAllTickets();
});

// ==========================================================================
// 8. Renderizador: Relatórios & Analytics
// ==========================================================================

function renderReports() {
  const tickets = state.tickets;
  const categories = state.categories;
  const statuses = state.statuses;
  const total = tickets.length || 1;

  document.getElementById('reportTotalTickets').textContent = tickets.length;
  const concluidos = tickets.filter(t => t.status === 'concluido' || t.status === 'resolvido').length;
  const resRate = Math.round((concluidos / total) * 100);
  document.getElementById('reportResolutionRate').textContent = `${resRate}%`;
  const criticos = tickets.filter(t => t.priority === 'critica' && t.status !== 'concluido').length;
  document.getElementById('reportCriticalTickets').textContent = criticos;

  // Gráficos
  const catBars = document.getElementById('chartCategoryBars');
  catBars.innerHTML = '';
  categories.forEach(cat => {
    const count = tickets.filter(t => t.category === cat.id).length;
    const pct = Math.round((count / total) * 100);

    const item = document.createElement('div');
    item.className = 'chart-bar-item';
    item.innerHTML = `
      <div class="chart-bar-item__header">
        <span>${cat.name}</span>
        <strong>${count} (${pct}%)</strong>
      </div>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="width: ${pct}%; background-color: ${cat.color};"></div>
      </div>
    `;
    catBars.appendChild(item);
  });

  const statBars = document.getElementById('chartStatusBarBars');
  statBars.innerHTML = '';
  statuses.forEach(st => {
    const count = tickets.filter(t => t.status === st.id).length;
    const pct = Math.round((count / total) * 100);

    const item = document.createElement('div');
    item.className = 'chart-bar-item';
    item.innerHTML = `
      <div class="chart-bar-item__header">
        <span>${st.name}</span>
        <strong>${count} (${pct}%)</strong>
      </div>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="width: ${pct}%; background-color: ${st.color || '#1e293b'};"></div>
      </div>
    `;
    statBars.appendChild(item);
  });

  const prioBars = document.getElementById('chartPriorityBars');
  prioBars.innerHTML = '';
  const priorities = [
    { id: 'critica', name: 'Crítica', color: '#ba1a1a' },
    { id: 'alta', name: 'Alta', color: '#d97706' },
    { id: 'media', name: 'Média', color: '#2563eb' },
    { id: 'baixa', name: 'Baixa', color: '#475569' }
  ];

  priorities.forEach(prio => {
    const count = tickets.filter(t => t.priority === prio.id).length;
    const pct = Math.round((count / total) * 100);

    const item = document.createElement('div');
    item.className = 'chart-bar-item';
    item.innerHTML = `
      <div class="chart-bar-item__header">
        <span>${prio.name}</span>
        <strong>${count} (${pct}%)</strong>
      </div>
      <div class="chart-bar-track">
        <div class="chart-bar-fill" style="width: ${pct}%; background-color: ${prio.color};"></div>
      </div>
    `;
    prioBars.appendChild(item);
  });
}

document.getElementById('btnExportData')?.addEventListener('click', () => {
  const data = {
    exportDate: new Date().toISOString(),
    totalTickets: state.tickets.length,
    tickets: state.tickets
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `relatorio-suporte-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Relatório exportado com sucesso!');
});

// ==========================================================================
// 9. Renderizador: Configurações & Gerenciamento de Usuários
// ==========================================================================

function renderConfigPanel() {
  const user = state.currentUser;
  if (!user) return;

  // 1. Gerenciamento de Usuários (Se for Admin)
  if (user.role === 'admin') {
    const userList = document.getElementById('userManagementList');
    if (userList) {
      userList.innerHTML = '';
      state.users.forEach(u => {
        const item = document.createElement('div');
        item.className = 'management-item';
        item.innerHTML = `
          <div class="management-item__info">
            <div class="management-item__color-preview" style="background-color: var(--color-surface-container);">
              <span class="material-symbols-outlined" style="font-size: 16px;">person</span>
            </div>
            <div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span class="management-item__name">${u.name}</span>
                <span class="badge-role badge-role--${u.role}">${u.role}</span>
              </div>
              <span class="management-item__meta" style="display: block;">
                Login: <code>${u.username}</code> • E-mail: ${u.email || '-'} • Tel: ${u.phone || '-'}
              </span>
            </div>
          </div>
          <div style="display: flex; gap: 6px;">
            <button class="action-btn" title="Editar Usuário" onclick="openEditUserAdminModal('${u.id}')">
              <span class="material-symbols-outlined">edit</span>
            </button>
            ${u.id !== user.id ? `
              <button class="btn-icon-danger" title="Remover Usuário" onclick="deleteUserDirect('${u.id}')">
                <span class="material-symbols-outlined">delete</span>
              </button>
            ` : ''}
          </div>
        `;
        userList.appendChild(item);
      });
    }
  }

  // 2. Lista de Categorias
  const catList = document.getElementById('categoryManagementList');
  if (catList) {
    catList.innerHTML = '';
    state.categories.forEach(cat => {
      const usageCount = state.tickets.filter(t => t.category === cat.id).length;
      const item = document.createElement('div');
      item.className = 'management-item';
      item.innerHTML = `
        <div class="management-item__info">
          <div class="management-item__color-preview" style="background-color: ${cat.color};">
            <span class="material-symbols-outlined" style="font-size: 16px;">${cat.icon}</span>
          </div>
          <div>
            <span class="management-item__name">${cat.name}</span>
            <span class="management-item__meta" style="display: block;">Chave: <code>${cat.id}</code> • ${usageCount} chamados</span>
          </div>
        </div>
        <button class="btn-icon-danger" title="Remover Categoria" onclick="deleteCategory('${cat.id}')">
          <span class="material-symbols-outlined">delete</span>
        </button>
      `;
      catList.appendChild(item);
    });
  }

  // 3. Lista de Status
  const statusList = document.getElementById('statusManagementList');
  if (statusList) {
    statusList.innerHTML = '';
    state.statuses.forEach(st => {
      const usageCount = state.tickets.filter(t => t.status === st.id).length;
      const item = document.createElement('div');
      item.className = 'management-item';
      item.innerHTML = `
        <div class="management-item__info">
          <div class="management-item__color-preview" style="background-color: ${st.color || '#1e293b'};">
            <span class="material-symbols-outlined" style="font-size: 16px;">check</span>
          </div>
          <div>
            <span class="management-item__name">${st.name}</span>
            <span class="management-item__meta" style="display: block;">Chave: <code>${st.id}</code> • ${usageCount} chamados</span>
          </div>
        </div>
        <button class="btn-icon-danger" title="Remover Status" onclick="deleteStatus('${st.id}')">
          <span class="material-symbols-outlined">delete</span>
        </button>
      `;
      statusList.appendChild(item);
    });
  }

  // 4. Total de Chamados no Painel de Gerenciamento de Chamados
  const totalTicketsEl = document.getElementById('configTotalTicketsCount');
  if (totalTicketsEl) {
    totalTicketsEl.textContent = state.tickets.length;
  }

  // 5. Preencher Formulário de Informações de Ajuda
  HelpInfoService.populateForm();
}

// Modal de Exclusão Global de Chamados (Exclusivo Admin)
const modalConfirmDeleteAllTickets = document.getElementById('modalConfirmDeleteAllTickets');

function openDeleteAllTicketsModal() {
  const user = state.currentUser;
  if (!user || user.role !== 'admin') {
    showToast('Apenas administradores podem executar esta ação.', 'error');
    return;
  }
  if (state.tickets.length === 0) {
    showToast('Não há chamados para excluir.', 'error');
    return;
  }
  const userInput = document.getElementById('deleteAllAdminUsername');
  const passInput = document.getElementById('deleteAllAdminPassword');
  if (userInput) userInput.value = user.username || '';
  if (passInput) passInput.value = '';
  modalConfirmDeleteAllTickets?.classList.add('is-active');
}

function closeDeleteAllTicketsModal() {
  modalConfirmDeleteAllTickets?.classList.remove('is-active');
  const passInput = document.getElementById('deleteAllAdminPassword');
  if (passInput) passInput.value = '';
}

document.getElementById('btnOpenDeleteAllTicketsModal')?.addEventListener('click', openDeleteAllTicketsModal);
document.getElementById('btnCloseModalDeleteAll')?.addEventListener('click', closeDeleteAllTicketsModal);
document.getElementById('btnCancelModalDeleteAll')?.addEventListener('click', closeDeleteAllTicketsModal);

document.getElementById('formConfirmDeleteAllTickets')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const usernameInput = document.getElementById('deleteAllAdminUsername').value.trim();
  const passwordInput = document.getElementById('deleteAllAdminPassword').value.trim();

  // Validação das credenciais do administrador informado
  const adminUser = state.users.find(u => 
    u.username.toLowerCase() === usernameInput.toLowerCase() && u.role === 'admin'
  );

  if (!adminUser || adminUser.password !== passwordInput) {
    showToast('Nome de usuário ou senha de Administrador incorretos!', 'error');
    return;
  }

  try {
    await DataService.deleteAllTickets();
    showToast('Todos os chamados foram excluídos com sucesso!', 'success');
    closeDeleteAllTicketsModal();
    renderConfigPanel();
    handleHashChange();
  } catch (err) {
    console.error(err);
    showToast('Erro ao excluir todos os chamados.', 'error');
  }
});
document.getElementById('formAddUser')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('newUserName').value.trim();
  const username = document.getElementById('newUserUsername').value.trim();
  const password = document.getElementById('newUserPassword').value.trim();
  const email = document.getElementById('newUserEmail').value.trim();
  const phone = document.getElementById('newUserPhone').value.trim();
  const role = document.getElementById('newUserRole').value;

  if (!name || !username || !password) return;

  if (state.users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    showToast('Nome de usuário já cadastrado!', 'error');
    return;
  }

  try {
    await DataService.createUser({
      name,
      username,
      password,
      email,
      phone,
      role
    });
    showToast(`Usuário "${name}" cadastrado com sucesso!`);
    e.target.reset();
    renderConfigPanel();
  } catch (err) {
    showToast('Erro ao cadastrar usuário.', 'error');
  }
});

// Modal de Edição de Usuário (Admin)
const modalEditUserAdmin = document.getElementById('modalEditUserAdmin');

window.openEditUserAdminModal = function(userId) {
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('editUserId').value = user.id;
  document.getElementById('editUserName').value = user.name;
  document.getElementById('editUserUsername').value = user.username;
  document.getElementById('editUserPassword').value = '';
  document.getElementById('editUserEmail').value = user.email || '';
  document.getElementById('editUserPhone').value = user.phone || '';
  document.getElementById('editUserRole').value = user.role || 'cliente';

  modalEditUserAdmin.classList.add('is-active');
};

function closeEditUserModal() {
  modalEditUserAdmin?.classList.remove('is-active');
}

document.getElementById('btnCloseModalEditUser')?.addEventListener('click', closeEditUserModal);
document.getElementById('btnCancelModalEditUser')?.addEventListener('click', closeEditUserModal);

document.getElementById('formEditUserAdmin')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editUserId').value;
  const name = document.getElementById('editUserName').value.trim();
  const username = document.getElementById('editUserUsername').value.trim();
  const password = document.getElementById('editUserPassword').value.trim();
  const email = document.getElementById('editUserEmail').value.trim();
  const phone = document.getElementById('editUserPhone').value.trim();
  const role = document.getElementById('editUserRole').value;

  const updates = { name, username, email, phone, role };
  if (password) updates.password = password;

  try {
    await DataService.updateUser(id, updates);
    showToast('Usuário atualizado com sucesso!');
    closeEditUserModal();
    renderConfigPanel();
  } catch (err) {
    showToast('Erro ao atualizar usuário.', 'error');
  }
});

window.deleteUserDirect = async function(userId) {
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  if (!confirm(`Deseja realmente remover o usuário "${user.name}" (${user.username})?`)) return;

  try {
    await DataService.deleteUser(userId);
    showToast('Usuário removido com sucesso!');
    renderConfigPanel();
  } catch (err) {
    showToast(err.message || 'Erro ao remover usuário.', 'error');
  }
};

document.getElementById('btnDeleteUserModal')?.addEventListener('click', async () => {
  const id = document.getElementById('editUserId').value;
  if (!id) return;
  await window.deleteUserDirect(id);
  closeEditUserModal();
});

// Troca de Senha (Segurança & Acesso)
document.getElementById('formChangePassword')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const currentPass = document.getElementById('inputCurrentPassword').value.trim();
  const newPass = document.getElementById('inputNewPassword').value.trim();
  const user = state.currentUser;

  if (!user) return;

  if (user.password !== currentPass) {
    showToast('Senha atual incorreta.', 'error');
    return;
  }

  if (newPass.length < 4) {
    showToast('A nova senha deve ter no mínimo 4 caracteres.', 'error');
    return;
  }

  try {
    await DataService.updateUser(user.id, { password: newPass });
    showToast('Senha atualizada com sucesso!');
    e.target.reset();
  } catch (err) {
    showToast('Erro ao atualizar senha.', 'error');
  }
});

// Formulários Categorias & Status
document.getElementById('formAddCategory')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('catNameInput').value.trim();
  const key = document.getElementById('catKeyInput').value.trim().toLowerCase().replace(/\s+/g, '_');
  const icon = document.getElementById('catIconInput').value;
  const color = document.getElementById('catColorInput').value;

  if (!name || !key) return;

  if (state.categories.some(c => c.id === key)) {
    showToast('Já existe uma categoria com esta chave!', 'error');
    return;
  }

  try {
    await DataService.createCategory({ id: key, name, icon, color });
    showToast(`Categoria "${name}" salva!`);
    e.target.reset();
    renderConfigPanel();
  } catch (err) {
    showToast('Erro ao cadastrar categoria no banco.', 'error');
  }
});

document.getElementById('formAddStatus')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('statusNameInput').value.trim();
  const key = document.getElementById('statusKeyInput').value.trim().toLowerCase().replace(/\s+/g, '_');
  const color = document.getElementById('statusColorInput').value;

  if (!name || !key) return;

  if (state.statuses.some(s => s.id === key)) {
    showToast('Já existe um status com esta chave!', 'error');
    return;
  }

  try {
    await DataService.createStatus({ id: key, name, color });
    showToast(`Status "${name}" salvo!`);
    e.target.reset();
    renderConfigPanel();
  } catch (err) {
    showToast('Erro ao cadastrar status no banco.', 'error');
  }
});

window.deleteCategory = async function(catId) {
  if (state.categories.length <= 1) {
    showToast('Você deve manter ao menos uma categoria.', 'error');
    return;
  }
  const hasTickets = state.tickets.some(t => t.category === catId);
  if (hasTickets) {
    showToast('Não é possível remover categoria com chamados vinculados.', 'error');
    return;
  }
  if (!confirm(`Deseja realmente remover a categoria "${catId}"?`)) return;

  try {
    await DataService.deleteCategory(catId);
    showToast('Categoria removida.');
    renderConfigPanel();
  } catch (err) {
    showToast('Erro ao excluir categoria.', 'error');
  }
};

window.deleteStatus = async function(statusId) {
  if (state.statuses.length <= 1) {
    showToast('Você deve manter ao menos um status operacional.', 'error');
    return;
  }
  if (!confirm(`Deseja realmente remover o status "${statusId}" no Supabase?`)) return;

  try {
    await DataService.deleteStatus(statusId);
    showToast('Status operacional removido.');
    renderConfigPanel();
  } catch (err) {
    showToast('Erro ao excluir status.', 'error');
  }
};

// ==========================================================================
// 10. Modais de Chamado (Criação e Edição)
// ==========================================================================

const modalNewTicket = document.getElementById('modalNewTicket');
const modalTicketDetails = document.getElementById('modalTicketDetails');

function populateCategorySelect(selectElement, selectedId = null) {
  if (!selectElement) return;
  selectElement.innerHTML = '';
  state.categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.id;
    opt.textContent = `${cat.name}`;
    if (selectedId && cat.id === selectedId) opt.selected = true;
    selectElement.appendChild(opt);
  });
}

function populateStatusSelect(selectElement, selectedId = null) {
  if (!selectElement) return;
  selectElement.innerHTML = '';
  state.statuses.forEach(st => {
    const opt = document.createElement('option');
    opt.value = st.id;
    opt.textContent = st.name;
    if (selectedId && st.id === selectedId) opt.selected = true;
    selectElement.appendChild(opt);
  });
}

function populateTechnicianSelect(selectElement, selectedTechnician = null) {
  if (!selectElement) return;
  selectElement.innerHTML = '';

  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = '— Não atribuído —';
  selectElement.appendChild(defaultOpt);

  // Filtra apenas usuários que possuem cargo/perfil de suporte ('tecnico' ou 'admin')
  const supportUsers = state.users.filter(u => u.role === 'tecnico' || u.role === 'admin');

  supportUsers.forEach(u => {
    const opt = document.createElement('option');
    opt.value = u.name;
    opt.textContent = `${u.name} (${u.role === 'admin' ? 'Admin' : 'Suporte'})`;
    if (selectedTechnician && (u.name.toLowerCase() === selectedTechnician.toLowerCase() || selectedTechnician.includes(u.name))) {
      opt.selected = true;
    }
    selectElement.appendChild(opt);
  });

  // Se houver um técnico previamente atribuído que não esteja na lista, adiciona-o como opção legada
  if (selectedTechnician && !Array.from(selectElement.options).some(o => o.value === selectedTechnician)) {
    const legacyOpt = document.createElement('option');
    legacyOpt.value = selectedTechnician;
    legacyOpt.textContent = `${selectedTechnician} (Designado)`;
    legacyOpt.selected = true;
    selectElement.appendChild(legacyOpt);
  }
}

function openNewTicketModal() {
  populateCategorySelect(document.getElementById('ticketCategory'));
  const user = state.currentUser;
  const requesterInput = document.getElementById('ticketRequester');
  if (requesterInput && user) {
    requesterInput.value = user.name;
  }
  modalNewTicket.classList.add('is-active');
}

function closeNewTicketModal() {
  modalNewTicket.classList.remove('is-active');
  document.getElementById('formNewTicket')?.reset();
}

document.querySelectorAll('.btn-open-modal-ticket').forEach(b => b.addEventListener('click', openNewTicketModal));
document.getElementById('btnOpenNewTicketHeader')?.addEventListener('click', openNewTicketModal);
document.getElementById('btnCloseModalTicket')?.addEventListener('click', closeNewTicketModal);
document.getElementById('btnCancelModalTicket')?.addEventListener('click', closeNewTicketModal);

document.getElementById('formNewTicket')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('ticketTitle').value.trim();
  const requester = document.getElementById('ticketRequester').value.trim();
  const location = document.getElementById('ticketLocation').value.trim();
  const category = document.getElementById('ticketCategory').value;
  const priority = document.getElementById('ticketPriority').value;
  const description = document.getElementById('ticketDescription').value.trim();

  const newTicketId = `TK-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    await DataService.createTicket({
      id: newTicketId,
      title,
      requester,
      location,
      category,
      priority,
      status: 'pendente',
      description,
      technician: state.currentUser?.role === 'tecnico' ? state.currentUser.name : 'Técnico N1'
    });

    showToast(`Chamado #${newTicketId} criado com sucesso!`);
    closeNewTicketModal();
    handleHashChange();
  } catch (err) {
    showToast('Erro ao registrar chamado no banco de dados.', 'error');
  }
});

window.openTicketDetailsModal = function(ticketId) {
  const ticket = state.tickets.find(t => t.id === ticketId);
  if (!ticket) return;

  const user = state.currentUser;

  document.getElementById('detailTicketId').textContent = `#${ticket.id}`;
  document.getElementById('editTicketDbId').value = ticket.id;
  document.getElementById('editTicketTitle').value = ticket.title;
  document.getElementById('editTicketRequester').value = ticket.requester;
  document.getElementById('editTicketLocation').value = ticket.location || '';
  
  const prioritySelect = document.getElementById('editTicketPriority');
  if (prioritySelect) {
    prioritySelect.value = ticket.priority;
    // REGRA: Usuário com cargo de suporte (técnico) não pode alterar prioridade, somente o Administrador pode
    if (user && user.role === 'tecnico') {
      prioritySelect.disabled = true;
      prioritySelect.title = 'Apenas Administradores podem alterar a prioridade do chamado.';
      prioritySelect.style.opacity = '0.7';
      prioritySelect.style.cursor = 'not-allowed';
    } else {
      prioritySelect.disabled = false;
      prioritySelect.title = '';
      prioritySelect.style.opacity = '1';
      prioritySelect.style.cursor = 'default';
    }
  }

  document.getElementById('editTicketDescription').value = ticket.description || '';

  populateCategorySelect(document.getElementById('editTicketCategory'), ticket.category);
  populateStatusSelect(document.getElementById('detailStatusSelect'), ticket.status);
  populateTechnicianSelect(document.getElementById('editTicketTechnician'), ticket.technician);

  modalTicketDetails.classList.add('is-active');
};

function closeTicketDetailsModal() {
  modalTicketDetails.classList.remove('is-active');
}

document.getElementById('btnCloseModalDetails')?.addEventListener('click', closeTicketDetailsModal);
document.getElementById('btnCancelModalDetails')?.addEventListener('click', closeTicketDetailsModal);

document.getElementById('formEditTicket')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editTicketDbId').value;
  const currentTicket = state.tickets.find(t => t.id === id);

  const updates = {
    title: document.getElementById('editTicketTitle').value.trim(),
    requester: document.getElementById('editTicketRequester').value.trim(),
    location: document.getElementById('editTicketLocation').value.trim(),
    category: document.getElementById('editTicketCategory').value,
    status: document.getElementById('detailStatusSelect').value,
    technician: document.getElementById('editTicketTechnician').value.trim(),
    description: document.getElementById('editTicketDescription').value.trim()
  };

  // Se for admin, pode atualizar prioridade normalmente. Se for técnico, preserva a prioridade original.
  if (state.currentUser?.role === 'admin') {
    updates.priority = document.getElementById('editTicketPriority').value;
  } else if (currentTicket) {
    updates.priority = currentTicket.priority;
  }

  try {
    await DataService.updateTicket(id, updates);
    showToast(`Chamado #${id} atualizado no Supabase!`);
    closeTicketDetailsModal();
    handleHashChange();
  } catch (err) {
    showToast('Erro ao atualizar chamado no banco de dados.', 'error');
  }
});

window.deleteTicketDirect = async function(ticketId) {
  if (!confirm(`Deseja realmente excluir o chamado #${ticketId}?`)) return;

  try {
    await DataService.deleteTicket(ticketId);
    showToast(`Chamado #${ticketId} excluído.`);
    handleHashChange();
  } catch (err) {
    showToast('Erro ao excluir chamado.', 'error');
  }
};

document.getElementById('btnDeleteTicketModal')?.addEventListener('click', async () => {
  const id = document.getElementById('editTicketDbId').value;
  if (!id) return;
  await window.deleteTicketDirect(id);
  closeTicketDetailsModal();
});

// ==========================================================================
// 11. Drawer Mobile & Busca Global
// ==========================================================================

const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const btnHamburger = document.getElementById('btnHamburger');

function openDrawer() {
  sidebar?.classList.add('is-open');
  sidebarOverlay?.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  sidebar?.classList.remove('is-open');
  sidebarOverlay?.classList.remove('visible');
  document.body.style.overflow = '';
}

btnHamburger?.addEventListener('click', openDrawer);
sidebarOverlay?.addEventListener('click', closeDrawer);

function executeGlobalSearch() {
  const input = document.getElementById('globalSearchInput');
  const val = input ? input.value.trim() : '';
  currentTicketSearchQuery = val;
  window.location.hash = '#meus-chamados';
  const filterInput = document.getElementById('filterTicketsInput');
  if (filterInput) filterInput.value = val;
  renderAllTickets();
}

document.getElementById('globalSearchInput')?.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    executeGlobalSearch();
  }
});

document.getElementById('btnHeaderSearchSubmit')?.addEventListener('click', () => {
  executeGlobalSearch();
});

// ==========================================================================
// 12. Gerenciador de Perfil e Foto do Usuário Logado
// ==========================================================================

const modalUserProfile = document.getElementById('modalUserProfile');
let tempModalAvatarUrl = null;

function openProfileModal() {
  const user = state.currentUser;
  if (!user) return;

  tempModalAvatarUrl = user.avatar_url;
  document.getElementById('inputUserName').value = user.name || '';
  document.getElementById('inputUserEmail').value = user.email || '';
  document.getElementById('inputUserPhone').value = user.phone || '';
  document.getElementById('inputUserRole').value = user.role || 'cliente';
  document.getElementById('inputUrlAvatar').value = user.avatar_url && !user.avatar_url.startsWith('data:') ? user.avatar_url : '';
  document.getElementById('inputFileAvatar').value = '';

  updateModalPreview(user.avatar_url);
  modalUserProfile.classList.add('is-active');
}

function closeProfileModal() {
  modalUserProfile.classList.remove('is-active');
}

function updateModalPreview(url) {
  const img = document.getElementById('modalAvatarPreviewImg');
  const icon = document.getElementById('modalAvatarPreviewIcon');
  if (url) {
    img.src = url;
    img.style.display = 'block';
    icon.style.display = 'none';
  } else {
    img.style.display = 'none';
    icon.style.display = 'block';
  }
}

document.getElementById('sidebarUserTrigger')?.addEventListener('click', openProfileModal);
document.getElementById('btnUserMenu')?.addEventListener('click', openProfileModal);
document.getElementById('btnOpenPhotoModalConfig')?.addEventListener('click', openProfileModal);
document.getElementById('btnTriggerUploadConfig')?.addEventListener('click', openProfileModal);
document.getElementById('btnCloseModalProfile')?.addEventListener('click', closeProfileModal);
document.getElementById('btnCancelModalProfile')?.addEventListener('click', closeProfileModal);

document.getElementById('inputFileAvatar')?.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('Por favor selecione um arquivo de imagem válido.', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    tempModalAvatarUrl = event.target.result;
    updateModalPreview(tempModalAvatarUrl);
  };
  reader.readAsDataURL(file);
});

document.getElementById('inputUrlAvatar')?.addEventListener('input', (e) => {
  const url = e.target.value.trim();
  if (url) {
    tempModalAvatarUrl = url;
    updateModalPreview(url);
  }
});

document.getElementById('formUserProfile')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = state.currentUser;
  if (!user) return;

  const name = document.getElementById('inputUserName').value.trim() || user.name;
  const email = document.getElementById('inputUserEmail').value.trim() || user.email;
  const phone = document.getElementById('inputUserPhone').value.trim();
  const roleInput = document.getElementById('inputUserRole');
  const role = user.role === 'admin' ? (roleInput?.value.trim() || user.role) : user.role;

  try {
    await DataService.updateUser(user.id, {
      name,
      email,
      phone,
      role,
      avatar_url: tempModalAvatarUrl
    });

    closeProfileModal();
    showToast('Perfil atualizado com sucesso!');
    handleHashChange();
  } catch (err) {
    showToast('Erro ao atualizar perfil.', 'error');
  }
});

async function removeUserPhoto() {
  const user = state.currentUser;
  if (!user) return;

  tempModalAvatarUrl = null;
  try {
    await DataService.updateUser(user.id, { avatar_url: null });
    updateModalPreview(null);
    showToast('Foto de perfil removida.');
    handleHashChange();
  } catch (err) {
    showToast('Erro ao remover foto.', 'error');
  }
}

document.getElementById('btnResetAvatarModal')?.addEventListener('click', async () => {
  await removeUserPhoto();
  closeProfileModal();
});

document.getElementById('btnRemovePhotoConfig')?.addEventListener('click', async () => {
  if (confirm('Deseja realmente remover sua foto de perfil?')) {
    await removeUserPhoto();
  }
});

// ==========================================================================
// 13. Gerenciador de Identidade Visual e Textos do Sistema (Branding)
// ==========================================================================

const BrandingService = {
  getBranding() {
    const raw = localStorage.getItem('gestao_tech_system_branding');
    return raw ? JSON.parse(raw) : {
      title: 'Painel de Operações',
      subtitle: 'Monitoramento em tempo real da infraestrutura e requisições de serviço.',
      imageUrl: null
    };
  },

  applyBrandingUI() {
    const branding = this.getBranding();

    const titleElem = document.getElementById('systemMainTitle');
    if (titleElem) titleElem.textContent = branding.title || 'Painel de Operações';
    const subElem = document.getElementById('systemMainSubtitle');
    if (subElem) subElem.textContent = branding.subtitle || 'Monitoramento em tempo real da infraestrutura e requisições de serviço.';

    const heroWrap = document.getElementById('heroBrandImgWrap');
    const heroImg = document.getElementById('heroBrandImg');
    if (heroWrap && heroImg) {
      if (branding.imageUrl) {
        heroImg.src = branding.imageUrl;
        heroWrap.style.display = 'flex';
      } else {
        heroWrap.style.display = 'none';
      }
    }

    const inputTitle = document.getElementById('inputSystemTitle');
    if (inputTitle) inputTitle.value = branding.title || '';
    const inputSubtitle = document.getElementById('inputSystemSubtitle');
    if (inputSubtitle) inputSubtitle.value = branding.subtitle || '';
    const inputUrl = document.getElementById('inputUrlSystemImage');
    if (inputUrl) inputUrl.value = branding.imageUrl && !branding.imageUrl.startsWith('data:') ? branding.imageUrl : '';

    this.updatePreview(branding.imageUrl);
  },

  updatePreview(url) {
    const previewImg = document.getElementById('brandingPreviewImg');
    const placeholder = document.getElementById('brandingPreviewPlaceholder');
    if (previewImg && placeholder) {
      if (url) {
        previewImg.src = url;
        previewImg.style.display = 'block';
        placeholder.style.display = 'none';
      } else {
        previewImg.style.display = 'none';
        placeholder.style.display = 'block';
      }
    }
  },

  resizeImage(file, maxWidth = 280, maxHeight = 140) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;

          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          resolve(canvas.toDataURL('image/png', 0.92));
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

let tempBrandingImageUrl = null;

document.getElementById('inputFileSystemImage')?.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    tempBrandingImageUrl = await BrandingService.resizeImage(file);
    BrandingService.updatePreview(tempBrandingImageUrl);
  } catch (err) {
    showToast('Erro ao processar imagem.', 'error');
  }
});

document.getElementById('inputUrlSystemImage')?.addEventListener('input', (e) => {
  const url = e.target.value.trim();
  tempBrandingImageUrl = url || null;
  BrandingService.updatePreview(tempBrandingImageUrl);
});

document.getElementById('btnRemoveSystemImage')?.addEventListener('click', () => {
  tempBrandingImageUrl = null;
  const inputUrl = document.getElementById('inputUrlSystemImage');
  if (inputUrl) inputUrl.value = '';
  const inputFile = document.getElementById('inputFileSystemImage');
  if (inputFile) inputFile.value = '';
  BrandingService.updatePreview(null);
  showToast('Imagem removida do formulário.');
});

document.getElementById('formSystemBranding')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('inputSystemTitle').value.trim() || 'Painel de Operações';
  const subtitle = document.getElementById('inputSystemSubtitle').value.trim() || 'Monitoramento em tempo real da infraestrutura e requisições de serviço.';

  const current = BrandingService.getBranding();
  const finalImage = tempBrandingImageUrl !== null ? tempBrandingImageUrl : current.imageUrl;

  localStorage.setItem('gestao_tech_system_branding', JSON.stringify({
    title,
    subtitle,
    imageUrl: finalImage
  }));

  BrandingService.applyBrandingUI();
  showToast('Identidade do sistema atualizada com sucesso!');
});

// ==========================================================================
// 13.1 Gerenciador de Informações de Ajuda (Suporte ao Usuário)
// ==========================================================================

const HelpInfoService = {
  getHelpInfo() {
    const raw = localStorage.getItem('gestao_tech_help_info');
    return raw ? JSON.parse(raw) : {
      title: 'Suporte & Ajuda',
      email: '',
      site: '',
      phone: ''
    };
  },

  saveHelpInfo(info) {
    localStorage.setItem('gestao_tech_help_info', JSON.stringify(info));
    this.applyHelpInfoUI();
  },

  populateForm() {
    const info = this.getHelpInfo();
    const inputTitle = document.getElementById('inputHelpTitle');
    const inputEmail = document.getElementById('inputHelpEmail');
    const inputSite = document.getElementById('inputHelpSite');
    const inputPhone = document.getElementById('inputHelpPhone');
    const charCount = document.getElementById('helpTitleCharCount');

    if (inputTitle) {
      inputTitle.value = info.title || '';
      if (charCount) charCount.textContent = (info.title || '').length;
    }
    if (inputEmail) inputEmail.value = info.email || '';
    if (inputSite) inputSite.value = info.site || '';
    if (inputPhone) inputPhone.value = info.phone || '';
  },

  applyHelpInfoUI() {
    const info = this.getHelpInfo();
    const titleEl = document.getElementById('helpInfoTitleText');
    const emailRow = document.getElementById('helpInfoEmailRow');
    const emailLink = document.getElementById('helpInfoEmailLink');
    const siteRow = document.getElementById('helpInfoSiteRow');
    const siteLink = document.getElementById('helpInfoSiteLink');
    const phoneRow = document.getElementById('helpInfoPhoneRow');
    const phoneLink = document.getElementById('helpInfoPhoneLink');
    const emptyMsg = document.getElementById('helpInfoEmptyMsg');

    if (titleEl) {
      titleEl.textContent = info.title && info.title.trim() ? info.title.substring(0, 20) : 'Suporte & Ajuda';
    }

    let hasAnyInfo = false;

    if (emailRow && emailLink) {
      if (info.email && info.email.trim()) {
        emailLink.textContent = info.email.trim();
        emailLink.href = `mailto:${info.email.trim()}`;
        emailRow.style.display = 'flex';
        hasAnyInfo = true;
      } else {
        emailRow.style.display = 'none';
      }
    }

    if (siteRow && siteLink) {
      if (info.site && info.site.trim()) {
        siteLink.textContent = info.site.trim().replace(/^https?:\/\//, '');
        siteLink.href = info.site.trim().startsWith('http') ? info.site.trim() : `https://${info.site.trim()}`;
        siteRow.style.display = 'flex';
        hasAnyInfo = true;
      } else {
        siteRow.style.display = 'none';
      }
    }

    if (phoneRow && phoneLink) {
      if (info.phone && info.phone.trim()) {
        phoneLink.textContent = info.phone.trim();
        phoneLink.href = `tel:${info.phone.trim().replace(/[^\d+]/g, '')}`;
        phoneRow.style.display = 'flex';
        hasAnyInfo = true;
      } else {
        phoneRow.style.display = 'none';
      }
    }

    if (emptyMsg) {
      emptyMsg.style.display = hasAnyInfo ? 'none' : 'block';
    }
  }
};

// Contador de caracteres do título de ajuda (máx 20)
document.getElementById('inputHelpTitle')?.addEventListener('input', (e) => {
  const countEl = document.getElementById('helpTitleCharCount');
  if (countEl) countEl.textContent = e.target.value.length;
});

// Formulário de salvar Informações de Ajuda
document.getElementById('formHelpInfo')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = (document.getElementById('inputHelpTitle')?.value || '').trim().substring(0, 20);
  const email = (document.getElementById('inputHelpEmail')?.value || '').trim();
  const site = (document.getElementById('inputHelpSite')?.value || '').trim();
  const phone = (document.getElementById('inputHelpPhone')?.value || '').trim();

  HelpInfoService.saveHelpInfo({ title, email, site, phone });
  showToast('Informações de ajuda salvas com sucesso!');
});

// Toggle do Popover de Ajuda ao clicar no botão (?)
const btnHelpInfo = document.getElementById('btnHelpInfo');
const helpInfoPopover = document.getElementById('helpInfoPopover');

btnHelpInfo?.addEventListener('click', (e) => {
  e.stopPropagation();
  HelpInfoService.applyHelpInfoUI();
  const isVisible = helpInfoPopover?.style.display === 'block';
  if (helpInfoPopover) {
    helpInfoPopover.style.display = isVisible ? 'none' : 'block';
  }
  btnHelpInfo.classList.toggle('is-active', !isVisible);
});

// Fechar o popover ao clicar fora
document.addEventListener('click', (e) => {
  if (helpInfoPopover && !helpInfoPopover.contains(e.target) && e.target !== btnHelpInfo && !btnHelpInfo?.contains(e.target)) {
    helpInfoPopover.style.display = 'none';
    btnHelpInfo?.classList.remove('is-active');
  }
});

// ==========================================================================
// 14. Eventos de Login e Logout
// ==========================================================================

document.getElementById('formLogin')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const user = await AuthService.login(username, password);
    showToast(`Bem-vindo, ${user.name}!`);
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appLayout').style.display = 'flex';
    handleHashChange();
  } catch (err) {
    showToast(err.message || 'Falha no login.', 'error');
  }
});

document.getElementById('btnLogout')?.addEventListener('click', () => {
  if (confirm('Deseja realmente sair do sistema?')) {
    AuthService.logout();
  }
});

// ==========================================================================
// 15. Inicialização da Aplicação com Sincronização Supabase
// ==========================================================================

document.addEventListener('DOMContentLoaded', async () => {
  await DataService.fetchAll();
  BrandingService.applyBrandingUI();
  HelpInfoService.applyHelpInfoUI();
  const isAuthenticated = AuthService.checkSession();
  if (isAuthenticated) {
    handleHashChange();
  }
});
