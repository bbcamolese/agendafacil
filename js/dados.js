/**
 * AgendaFácil - Camada de dados
 * ----------------------------------------------------------------------------
 * Persiste os vetores de registros (clientes, serviços e agendamentos) no
 * Web Storage do navegador (localStorage), no formato JSON.
 */
(function (raiz) {
  'use strict';

  const CHAVE = 'agendafacil:v1';

  /** Estrutura inicial do "banco de dados". */
  function bancoVazio() {
    return { proximoId: 1, clientes: [], servicos: [], agendamentos: [] };
  }

  let banco = carregar();

  function carregar() {
    try {
      const json = raiz.localStorage.getItem(CHAVE);
      if (json) return JSON.parse(json);
    } catch (e) {
      console.warn('Não foi possível ler o localStorage:', e);
    }
    return bancoVazio();
  }

  function salvar() {
    try {
      raiz.localStorage.setItem(CHAVE, JSON.stringify(banco));
    } catch (e) {
      console.warn('Não foi possível gravar no localStorage:', e);
    }
  }

  function novoId() {
    const id = banco.proximoId;
    banco.proximoId = banco.proximoId + 1;
    return id;
  }

  /** Inclui ou altera um registro em uma coleção. Ids são sempre crescentes,
   *  portanto o vetor permanece ordenado por id (pré-requisito da pesquisa binária). */
  function gravar(colecao, registro) {
    const vetor = banco[colecao];
    if (registro.id) {
      const i = Algoritmos.pesquisaBinaria(vetor, registro.id);
      if (i !== -1) vetor[i] = registro;
    } else {
      registro.id = novoId();
      vetor.push(registro);
    }
    salvar();
    return registro;
  }

  function excluir(colecao, id) {
    const vetor = banco[colecao];
    const i = Algoritmos.pesquisaBinaria(vetor, id);
    if (i !== -1) {
      vetor.splice(i, 1);
      salvar();
      return true;
    }
    return false;
  }

  function buscarPorId(colecao, id) {
    const vetor = banco[colecao];
    const i = Algoritmos.pesquisaBinaria(vetor, id);
    return i === -1 ? null : vetor[i];
  }

  function listar(colecao) { return banco[colecao].slice(); }

  /** Exporta todos os dados em JSON (backup). */
  function exportar() { return JSON.stringify(banco, null, 2); }

  function importar(json) {
    const obj = JSON.parse(json);
    if (!obj || !Array.isArray(obj.clientes) || !Array.isArray(obj.servicos) || !Array.isArray(obj.agendamentos)) {
      throw new Error('Arquivo de backup inválido.');
    }
    banco = obj;
    salvar();
  }

  function limpar() { banco = bancoVazio(); salvar(); }

  /** Carrega dados de demonstração para apresentação do sistema. */
  function carregarExemplo(hojeISO) {
    banco = bancoVazio();
    const servicos = [
      { nome: 'Corte de cabelo', duracao: 30, preco: 45 },
      { nome: 'Barba', duracao: 30, preco: 30 },
      { nome: 'Corte + barba', duracao: 60, preco: 70 },
      { nome: 'Coloração', duracao: 90, preco: 120 },
      { nome: 'Hidratação', duracao: 60, preco: 80 }
    ].map(function (s) { return gravar('servicos', s); });

    const clientes = [
      ['ana paula de souza', '11987654321', 'ana.souza@email.com'],
      ['carlos eduardo lima', '11976543210', ''],
      ['beatriz santos', '1134567890', 'bia@email.com'],
      ['joão pedro alves', '11965432109', 'jp.alves@email.com'],
      ['mariana costa', '11954321098', ''],
      ['rafael oliveira', '11943210987', 'rafa@email.com']
    ].map(function (c) {
      return gravar('clientes', {
        nome: Algoritmos.normalizarNome(c[0]),
        telefone: Algoritmos.formatarTelefone(c[1]),
        email: c[2]
      });
    });

    const base = new Date(hojeISO + 'T12:00:00');
    function dia(desloc) {
      const d = new Date(base);
      d.setDate(d.getDate() + desloc);
      if (d.getDay() === 0) d.setDate(d.getDate() + 1);   // não abre aos domingos
      const m = d.getMonth() + 1, di = d.getDate();
      return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (di < 10 ? '0' : '') + di;
    }
    // [cliente, serviço, deslocamento em dias, hora, status]
    const ags = [
      [0, 0, -3, '09:00', 'concluido'], [1, 2, -3, '10:00', 'concluido'],
      [2, 3, -2, '14:00', 'concluido'], [3, 1, -2, '16:00', 'cancelado'],
      [4, 4, -1, '11:00', 'concluido'], [5, 0, -1, '15:30', 'concluido'],
      [0, 4, 0, '09:00', 'agendado'],   [3, 2, 0, '11:00', 'agendado'],
      [1, 0, 0, '14:30', 'agendado'],   [2, 1, 1, '10:00', 'agendado'],
      [5, 3, 1, '13:00', 'agendado'],   [4, 0, 2, '08:30', 'agendado'],
      [3, 0, 3, '17:00', 'agendado']
    ];
    for (let i = 0; i < ags.length; i++) {
      const a = ags[i];
      gravar('agendamentos', {
        clienteId: clientes[a[0]].id, servicoId: servicos[a[1]].id,
        data: dia(a[2]), hora: a[3], status: a[4], valor: servicos[a[1]].preco, observacao: ''
      });
    }
    salvar();
  }

  raiz.Dados = {
    gravar: gravar, excluir: excluir, buscarPorId: buscarPorId, listar: listar,
    exportar: exportar, importar: importar, limpar: limpar, carregarExemplo: carregarExemplo
  };
})(window);
