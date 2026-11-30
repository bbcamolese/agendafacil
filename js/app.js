/**
 * AgendaFácil - Camada de apresentação (interface)
 * ----------------------------------------------------------------------------
 * Liga os formulários e tabelas da página às funções de "algoritmos.js"
 * e à persistência de "dados.js". Manipula o DOM com JavaScript puro.
 */
(function () {
  'use strict';

  const A = Algoritmos;
  const HORARIOS = A.gerarHorarios('08:00', '18:00', 30);   // vetor de horários
  const NOMES_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  let inicioSemana = segundaFeira(new Date());

  /* ------------------------------ utilidades ------------------------------ */
  function $(id) { return document.getElementById(id); }

  function dataISO(d) {
    const m = d.getMonth() + 1, dia = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dia < 10 ? '0' : '') + dia;
  }
  function hojeISO() { return dataISO(new Date()); }
  function dataBR(iso) { const p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function segundaFeira(d) {
    const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dow = r.getDay();
    r.setDate(r.getDate() - (dow === 0 ? 6 : dow - 1));
    return r;
  }
  function escapar(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function mensagem(id, texto, tipo) {
    const el = $(id);
    el.textContent = texto;
    el.className = 'mensagem ' + (tipo || '');
    if (texto) setTimeout(function () { if (el.textContent === texto) el.textContent = ''; }, 4000);
  }
  function nomeCliente(id) { const c = Dados.buscarPorId('clientes', id); return c ? c.nome : '(excluído)'; }
  function nomeServico(id) { const s = Dados.buscarPorId('servicos', id); return s ? s.nome : '(excluído)'; }
  const ROTULO_STATUS = { agendado: 'Agendado', concluido: 'Concluído', cancelado: 'Cancelado' };

  /* -------------------------------- abas --------------------------------- */
  function mostrarTela(nome) {
    const abas = document.querySelectorAll('.aba');
    for (let i = 0; i < abas.length; i++) abas[i].classList.toggle('ativa', abas[i].dataset.tela === nome);
    const telas = document.querySelectorAll('.tela');
    for (let i = 0; i < telas.length; i++) telas[i].classList.toggle('ativa', telas[i].id === nome);
    atualizarTudo();
  }

  /* -------------------------------- painel ------------------------------- */
  function renderizarPainel() {
    const e = A.calcularEstatisticas(Dados.listar('agendamentos'), Dados.listar('servicos'));
    const cartoes = [
      ['Total de agendamentos', e.total],
      ['Pendentes', e.pendentes],
      ['Concluídos', e.concluidos],
      ['Cancelados', e.cancelados + ' (' + e.taxaCancelamento.toFixed(1).replace('.', ',') + '%)'],
      ['Faturamento', A.formatarMoeda(e.faturamento)],
      ['Ticket médio', A.formatarMoeda(e.ticketMedio)],
      ['Serviço mais realizado', e.maisRealizado ? e.maisRealizado.nome + ' (' + e.qtdMais + ')' : '-'],
      ['Serviço menos realizado', e.menosRealizado ? e.menosRealizado.nome + ' (' + e.qtdMenos + ')' : '-']
    ];
    let html = '';
    for (let i = 0; i < cartoes.length; i++) {
      html += '<div class="cartao"><span>' + cartoes[i][0] + '</span><strong>' + escapar(cartoes[i][1]) + '</strong></div>';
    }
    $('cartoes').innerHTML = html;

    // próximos atendimentos: filtra pendentes a partir de agora e ordena por data/hora
    const agora = hojeISO() + ' ' + A.minutosParaHora(new Date().getHours() * 60 + new Date().getMinutes());
    const futuros = Dados.listar('agendamentos').filter(function (ag) {
      return ag.status === 'agendado' && A.chaveDataHora(ag) >= agora;
    });
    const ordenados = A.ordenarPorInsercao(futuros, A.comparadores.porDataHora).slice(0, 5);
    $('proximos').innerHTML = ordenados.length ? ordenados.map(function (ag) {
      return '<tr><td>' + dataBR(ag.data) + '</td><td>' + ag.hora + '</td><td>' + escapar(nomeCliente(ag.clienteId)) +
        '</td><td>' + escapar(nomeServico(ag.servicoId)) + '</td></tr>';
    }).join('') : '<tr><td colspan="4">Nenhum atendimento pendente.</td></tr>';
  }

  /* --------------------------- agenda semanal ---------------------------- */
  function renderizarAgenda() {
    const dias = [];
    for (let i = 0; i < 6; i++) {                       // segunda a sábado
      const d = new Date(inicioSemana);
      d.setDate(d.getDate() + i);
      dias.push(dataISO(d));
    }
    $('tituloSemana').textContent = dataBR(dias[0]) + ' a ' + dataBR(dias[5]);
    const matriz = A.montarMatrizSemanal(Dados.listar('agendamentos'), Dados.listar('servicos'), dias, HORARIOS, 30);
    const hoje = hojeISO();

    let html = '<thead><tr><th>Horário</th>';
    for (let c = 0; c < dias.length; c++) {
      const d = new Date(dias[c] + 'T12:00:00');
      html += '<th>' + NOMES_DIAS[d.getDay()] + '<br>' + dataBR(dias[c]).slice(0, 5) + '</th>';
    }
    html += '</tr></thead><tbody>';
    for (let l = 0; l < matriz.length; l++) {           // percorre linhas da matriz
      html += '<tr><th>' + HORARIOS[l] + '</th>';
      for (let c = 0; c < matriz[l].length; c++) {     // percorre colunas da matriz
        const ag = matriz[l][c];
        const classeHoje = dias[c] === hoje ? ' hoje' : '';
        if (ag) {
          const primeiro = ag.hora === HORARIOS[l];
          html += '<td class="ocupado' + classeHoje + '" title="' + escapar(nomeCliente(ag.clienteId) + ' - ' + nomeServico(ag.servicoId)) + '">' +
            (primeiro ? escapar(nomeCliente(ag.clienteId).split(' ')[0]) + '<br><small>' + escapar(nomeServico(ag.servicoId)) + '</small>' : '&#8942;') + '</td>';
        } else {
          html += '<td class="livre' + classeHoje + '" data-data="' + dias[c] + '" data-hora="' + HORARIOS[l] + '"></td>';
        }
      }
      html += '</tr>';
    }
    $('grade').innerHTML = html + '</tbody>';
  }

  /* ---------------------------- agendamentos ----------------------------- */
  function preencherSelects() {
    const clientes = A.ordenarPorIntercalacao(Dados.listar('clientes'), A.comparadores.porNome);
    const servicos = A.ordenarPorIntercalacao(Dados.listar('servicos'), A.comparadores.porNome);
    const selCli = $('agCliente'), selSv = $('agServico');
    const cliAtual = selCli.value, svAtual = selSv.value;
    selCli.innerHTML = '<option value="">Selecione...</option>' + clientes.map(function (c) {
      return '<option value="' + c.id + '">' + escapar(c.nome) + '</option>';
    }).join('');
    selSv.innerHTML = '<option value="">Selecione...</option>' + servicos.map(function (s) {
      return '<option value="' + s.id + '">' + escapar(s.nome) + ' - ' + A.formatarMoeda(s.preco) + ' (' + s.duracao + ' min)</option>';
    }).join('');
    selCli.value = cliAtual; selSv.value = svAtual;
    if (!$('agHora').options.length) {
      $('agHora').innerHTML = HORARIOS.map(function (h) { return '<option>' + h + '</option>'; }).join('');
    }
  }

  function salvarAgendamento(evento) {
    evento.preventDefault();
    const servicoId = parseInt($('agServico').value, 10);
    const servico = Dados.buscarPorId('servicos', servicoId);
    const id = parseInt($('agId').value, 10) || null;
    const anterior = id ? Dados.buscarPorId('agendamentos', id) : null;
    const ag = {
      id: id,
      clienteId: parseInt($('agCliente').value, 10),
      servicoId: servicoId,
      data: $('agData').value,
      hora: $('agHora').value,
      status: $('agStatus').value,
      observacao: $('agObs').value.trim(),
      // mantém o preço histórico ao editar, salvo se o serviço mudou
      valor: anterior && anterior.servicoId === servicoId ? anterior.valor : (servico ? servico.preco : 0)
    };

    // validações (decisão com expressões lógicas)
    if (!ag.clienteId || !servico || !ag.data || !ag.hora) {
      return mensagem('agMensagem', 'Preencha cliente, serviço, data e hora.', 'erro');
    }
    const fimAtendimento = A.horaParaMinutos(ag.hora) + servico.duracao;
    if (fimAtendimento > A.horaParaMinutos('18:00')) {
      return mensagem('agMensagem', 'O serviço termina após o horário de fechamento (18:00).', 'erro');
    }
    if (new Date(ag.data + 'T12:00:00').getDay() === 0) {
      return mensagem('agMensagem', 'O estabelecimento não abre aos domingos.', 'erro');
    }
    if (ag.status !== 'cancelado' && A.existeConflito(Dados.listar('agendamentos'), ag, Dados.listar('servicos'))) {
      return mensagem('agMensagem', 'Conflito: já existe atendimento neste horário.', 'erro');
    }
    Dados.gravar('agendamentos', ag);
    $('formAgendamento').reset();
    $('agId').value = '';
    mensagem('agMensagem', 'Agendamento salvo com sucesso.', 'sucesso');
    atualizarTudo();
  }

  function renderizarAgendamentos() {
    let lista = Dados.listar('agendamentos');
    const status = $('filtroStatus').value;
    const termo = $('filtroCliente').value.trim();
    if (status) lista = lista.filter(function (ag) { return ag.status === status; });
    if (termo) {
      const ids = A.pesquisaSequencial(Dados.listar('clientes'), 'nome', termo).map(function (c) { return c.id; });
      lista = lista.filter(function (ag) { return ids.indexOf(ag.clienteId) !== -1; });
    }
    lista = A.ordenarPorInsercao(lista, A.comparadores.porDataHora);
    $('listaAgendamentos').innerHTML = lista.length ? lista.map(function (ag) {
      return '<tr><td>' + ag.id + '</td><td>' + dataBR(ag.data) + '</td><td>' + ag.hora + '</td><td>' +
        escapar(nomeCliente(ag.clienteId)) + '</td><td>' + escapar(nomeServico(ag.servicoId)) + '</td><td>' +
        A.formatarMoeda(ag.valor) + '</td><td><span class="status ' + ag.status + '">' + ROTULO_STATUS[ag.status] +
        '</span></td><td>' +
        (ag.status === 'agendado' ? '<button data-acao="concluir" data-id="' + ag.id + '">Concluir</button>' : '') +
        '<button class="secundario" data-acao="editarAg" data-id="' + ag.id + '">Editar</button>' +
        '<button class="perigo" data-acao="excluirAg" data-id="' + ag.id + '">Excluir</button></td></tr>';
    }).join('') : '<tr><td colspan="8">Nenhum agendamento encontrado.</td></tr>';
  }

  function editarAgendamento(id) {
    const ag = Dados.buscarPorId('agendamentos', id);
    if (!ag) return;
    $('agId').value = ag.id; $('agCliente').value = ag.clienteId; $('agServico').value = ag.servicoId;
    $('agData').value = ag.data; $('agHora').value = ag.hora; $('agStatus').value = ag.status;
    $('agObs').value = ag.observacao || '';
    $('formAgendamento').scrollIntoView({ behavior: 'smooth' });
  }

  /* ------------------------------- clientes ------------------------------ */
  function salvarCliente(evento) {
    evento.preventDefault();
    const nome = A.normalizarNome($('clNome').value);
    const telefone = $('clTelefone').value;
    const email = $('clEmail').value.trim();
    if (nome.length < 3) return mensagem('clMensagem', 'Informe o nome completo.', 'erro');
    if (!A.telefoneValido(telefone)) return mensagem('clMensagem', 'Telefone deve ter 10 ou 11 dígitos com DDD.', 'erro');
    if (!A.emailValido(email)) return mensagem('clMensagem', 'E-mail inválido.', 'erro');

    // impede telefone duplicado (pesquisa sequencial com flag)
    const id = parseInt($('clId').value, 10) || null;
    const clientes = Dados.listar('clientes');
    let duplicado = false;
    for (let i = 0; i < clientes.length && !duplicado; i++) {
      if (clientes[i].id !== id && A.somenteDigitos(clientes[i].telefone) === A.somenteDigitos(telefone)) duplicado = true;
    }
    if (duplicado) return mensagem('clMensagem', 'Já existe cliente com este telefone.', 'erro');

    Dados.gravar('clientes', { id: id, nome: nome, telefone: A.formatarTelefone(telefone), email: email });
    $('formCliente').reset(); $('clId').value = '';
    mensagem('clMensagem', 'Cliente salvo com sucesso.', 'sucesso');
    atualizarTudo();
  }

  function renderizarClientes() {
    const termo = $('buscaNome').value.trim();
    let lista = termo ? A.pesquisaSequencial(Dados.listar('clientes'), 'nome', termo) : Dados.listar('clientes');
    lista = A.ordenarPorIntercalacao(lista, A.comparadores.porNome);
    const ags = Dados.listar('agendamentos');
    $('listaClientes').innerHTML = lista.length ? lista.map(function (c) {
      let qtd = 0;                                       // contador de atendimentos concluídos
      for (let i = 0; i < ags.length; i++) if (ags[i].clienteId === c.id && ags[i].status === 'concluido') qtd++;
      return '<tr><td>' + c.id + '</td><td>' + escapar(c.nome) + '</td><td>' + escapar(c.telefone) + '</td><td>' +
        escapar(c.email || '-') + '</td><td>' + qtd + '</td><td>' +
        '<button class="secundario" data-acao="editarCl" data-id="' + c.id + '">Editar</button>' +
        '<button class="perigo" data-acao="excluirCl" data-id="' + c.id + '">Excluir</button></td></tr>';
    }).join('') : '<tr><td colspan="6">Nenhum cliente encontrado.</td></tr>';
  }

  function buscarPorCodigo() {
    const codigo = parseInt($('buscaCodigo').value, 10);
    if (!codigo) { $('resultadoCodigo').textContent = ''; return; }
    const c = Dados.buscarPorId('clientes', codigo);   // usa pesquisa binária recursiva
    $('resultadoCodigo').textContent = c ? 'Encontrado: ' + c.nome + ' - ' + c.telefone : 'Código não encontrado.';
  }

  /* ------------------------------- serviços ------------------------------ */
  function salvarServico(evento) {
    evento.preventDefault();
    const nome = $('svNome').value.trim();
    const preco = parseFloat($('svPreco').value);
    if (nome.length < 2) return mensagem('svMensagem', 'Informe o nome do serviço.', 'erro');
    if (isNaN(preco) || preco < 0) return mensagem('svMensagem', 'Preço inválido.', 'erro');
    Dados.gravar('servicos', {
      id: parseInt($('svId').value, 10) || null, nome: nome,
      duracao: parseInt($('svDuracao').value, 10), preco: preco
    });
    $('formServico').reset(); $('svId').value = '';
    mensagem('svMensagem', 'Serviço salvo com sucesso.', 'sucesso');
    atualizarTudo();
  }

  function renderizarServicos() {
    const lista = A.ordenarPorIntercalacao(Dados.listar('servicos'), A.comparadores.porNome);
    $('listaServicos').innerHTML = lista.length ? lista.map(function (s) {
      return '<tr><td>' + s.id + '</td><td>' + escapar(s.nome) + '</td><td>' + s.duracao + ' min</td><td>' +
        A.formatarMoeda(s.preco) + '</td><td>' +
        '<button class="secundario" data-acao="editarSv" data-id="' + s.id + '">Editar</button>' +
        '<button class="perigo" data-acao="excluirSv" data-id="' + s.id + '">Excluir</button></td></tr>';
    }).join('') : '<tr><td colspan="5">Nenhum serviço cadastrado.</td></tr>';
  }

  /* ----------------------- ações das tabelas (delegação) ----------------- */
  function tratarAcao(evento) {
    const botao = evento.target.closest('button[data-acao]');
    if (!botao) return;
    const id = parseInt(botao.dataset.id, 10);
    const usados = function (campo) {
      return Dados.listar('agendamentos').some(function (ag) { return ag[campo] === id && ag.status === 'agendado'; });
    };
    switch (botao.dataset.acao) {
      case 'concluir': {
        const ag = Dados.buscarPorId('agendamentos', id);
        ag.status = 'concluido'; Dados.gravar('agendamentos', ag); break;
      }
      case 'editarAg': editarAgendamento(id); return;
      case 'excluirAg': if (confirm('Excluir este agendamento?')) Dados.excluir('agendamentos', id); break;
      case 'editarCl': {
        const c = Dados.buscarPorId('clientes', id);
        $('clId').value = c.id; $('clNome').value = c.nome; $('clTelefone').value = c.telefone; $('clEmail').value = c.email || '';
        return;
      }
      case 'excluirCl':
        if (usados('clienteId')) { alert('Cliente possui agendamentos pendentes.'); return; }
        if (confirm('Excluir este cliente?')) Dados.excluir('clientes', id);
        break;
      case 'editarSv': {
        const s = Dados.buscarPorId('servicos', id);
        $('svId').value = s.id; $('svNome').value = s.nome; $('svDuracao').value = s.duracao; $('svPreco').value = s.preco;
        return;
      }
      case 'excluirSv':
        if (usados('servicoId')) { alert('Serviço possui agendamentos pendentes.'); return; }
        if (confirm('Excluir este serviço?')) Dados.excluir('servicos', id);
        break;
    }
    atualizarTudo();
  }

  /* ------------------------------ backup --------------------------------- */
  function exportarBackup() {
    const blob = new Blob([Dados.exportar()], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'agendafacil-backup-' + hojeISO() + '.json';
    link.click();
    URL.revokeObjectURL(link.href);
  }
  function importarBackup(evento) {
    const arquivo = evento.target.files[0];
    if (!arquivo) return;
    const leitor = new FileReader();
    leitor.onload = function () {
      try { Dados.importar(leitor.result); alert('Backup importado.'); atualizarTudo(); }
      catch (e) { alert(e.message); }
    };
    leitor.readAsText(arquivo);
    evento.target.value = '';
  }

  /* ------------------------------ inicialização -------------------------- */
  function atualizarTudo() {
    preencherSelects();
    renderizarPainel();
    renderizarAgenda();
    renderizarAgendamentos();
    renderizarClientes();
    renderizarServicos();
  }

  function iniciar() {
    const abas = document.querySelectorAll('.aba');
    for (let i = 0; i < abas.length; i++) {
      abas[i].addEventListener('click', function () { mostrarTela(this.dataset.tela); });
    }
    $('formAgendamento').addEventListener('submit', salvarAgendamento);
    $('agCancelar').addEventListener('click', function () { $('agId').value = ''; });
    $('formCliente').addEventListener('submit', salvarCliente);
    $('formServico').addEventListener('submit', salvarServico);
    $('filtroStatus').addEventListener('change', renderizarAgendamentos);
    $('filtroCliente').addEventListener('input', renderizarAgendamentos);
    $('buscaNome').addEventListener('input', renderizarClientes);
    $('buscaCodigo').addEventListener('input', buscarPorCodigo);
    $('clTelefone').addEventListener('blur', function () { this.value = A.formatarTelefone(this.value); });
    document.querySelector('main').addEventListener('click', tratarAcao);
    $('grade').addEventListener('click', function (e) {
      const td = e.target.closest('td.livre');
      if (!td) return;
      mostrarTela('agendamentos');
      $('agId').value = ''; $('agData').value = td.dataset.data; $('agHora').value = td.dataset.hora;
      $('agCliente').focus();
    });
    $('semanaAnterior').addEventListener('click', function () { inicioSemana.setDate(inicioSemana.getDate() - 7); renderizarAgenda(); });
    $('semanaSeguinte').addEventListener('click', function () { inicioSemana.setDate(inicioSemana.getDate() + 7); renderizarAgenda(); });
    $('btnExemplo').addEventListener('click', function () {
      if (confirm('Substituir os dados atuais pelos dados de exemplo?')) { Dados.carregarExemplo(hojeISO()); atualizarTudo(); }
    });
    $('btnExportar').addEventListener('click', exportarBackup);
    $('arqImportar').addEventListener('change', importarBackup);
    $('btnLimpar').addEventListener('click', function () {
      if (confirm('Apagar TODOS os dados? Esta ação não pode ser desfeita.')) { Dados.limpar(); atualizarTudo(); }
    });
    $('agData').value = hojeISO();
    atualizarTudo();
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
