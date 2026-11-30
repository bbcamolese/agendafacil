/**
 * AgendaFácil - Módulo de algoritmos
 * ----------------------------------------------------------------------------
 * Funções puras (sem acesso à interface) que implementam os conteúdos do
 * Projeto Integrador: Programação WEB:
 *  - estruturas básicas (variáveis, laços, contadores, acumuladores, flags);
 *  - estruturas de dados (vetores, matrizes, cadeias de caracteres, registros);
 *  - pesquisa sequencial e pesquisa binária;
 *  - métodos de ordenação (inserção e intercalação/merge sort);
 *  - procedimentos e funções, recursivos e não recursivos.
 *
 * O arquivo funciona no navegador (objeto global "Algoritmos") e no Node.js
 * (module.exports), o que permite executar os testes automatizados.
 */
(function (raiz) {
  'use strict';

  /* ======================================================================
   * 1. CADEIAS DE CARACTERES (strings)
   * ====================================================================== */

  /** Remove espaços extras e coloca a inicial de cada palavra em maiúscula. */
  function normalizarNome(nome) {
    const preposicoes = ['da', 'de', 'do', 'das', 'dos', 'e'];
    const palavras = String(nome || '').trim().toLowerCase().split(/\s+/);
    let resultado = [];
    for (let i = 0; i < palavras.length; i++) {          // laço iterativo
      const p = palavras[i];
      if (p === '') continue;
      if (i > 0 && preposicoes.indexOf(p) !== -1) {
        resultado.push(p);                                  // preposição em minúscula
      } else {
        resultado.push(p.charAt(0).toUpperCase() + p.slice(1));
      }
    }
    return resultado.join(' ');
  }

  /** Remove acentos para permitir comparação e busca sem diferenciar acentuação. */
  function semAcentos(texto) {
    return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  /** Mantém apenas os dígitos de uma cadeia. */
  function somenteDigitos(texto) {
    let digitos = '';
    const s = String(texto || '');
    for (let i = 0; i < s.length; i++) {
      const c = s.charAt(i);
      if (c >= '0' && c <= '9') digitos += c;              // decisão com expressão lógica
    }
    return digitos;
  }

  /** Formata um telefone brasileiro: (11) 98765-4321 ou (11) 3456-7890. */
  function formatarTelefone(texto) {
    const d = somenteDigitos(texto);
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return d;
  }

  /** Valida telefone (10 ou 11 dígitos) e e-mail simples. */
  function telefoneValido(texto) {
    const n = somenteDigitos(texto).length;
    return n === 10 || n === 11;
  }
  function emailValido(email) {
    if (!email) return true; // e-mail é opcional
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /* ======================================================================
   * 2. DATAS E HORÁRIOS (apoio)
   * ====================================================================== */

  /** Converte "HH:MM" em minutos desde 00:00. */
  function horaParaMinutos(hora) {
    const partes = String(hora).split(':');
    return parseInt(partes[0], 10) * 60 + parseInt(partes[1], 10);
  }

  /** Converte minutos em "HH:MM". */
  function minutosParaHora(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  /** Chave ordenável "AAAA-MM-DD HH:MM" de um agendamento. */
  function chaveDataHora(ag) {
    return ag.data + ' ' + ag.hora;
  }

  /* ======================================================================
   * 3. PESQUISA EM VETORES
   * ====================================================================== */

  /**
   * Pesquisa sequencial: percorre o vetor de registros e devolve todos os
   * elementos cujo campo contém o termo (sem diferenciar acentos/maiúsculas).
   */
  function pesquisaSequencial(vetor, campo, termo) {
    const alvo = semAcentos(termo);
    const encontrados = [];
    for (let i = 0; i < vetor.length; i++) {
      if (semAcentos(vetor[i][campo]).indexOf(alvo) !== -1) {
        encontrados.push(vetor[i]);
      }
    }
    return encontrados;
  }

  /**
   * Pesquisa binária RECURSIVA sobre um vetor ORDENADO pelo campo "id".
   * Devolve o índice do elemento ou -1 quando não existe.
   */
  function pesquisaBinaria(vetor, id, inicio, fim) {
    if (inicio === undefined) { inicio = 0; fim = vetor.length - 1; }
    if (inicio > fim) return -1;                           // caso base: não encontrado
    const meio = Math.floor((inicio + fim) / 2);
    if (vetor[meio].id === id) return meio;                // caso base: encontrado
    if (vetor[meio].id < id) return pesquisaBinaria(vetor, id, meio + 1, fim);
    return pesquisaBinaria(vetor, id, inicio, meio - 1);
  }

  /** Versão ITERATIVA da pesquisa binária (para comparação no artigo). */
  function pesquisaBinariaIterativa(vetor, id) {
    let inicio = 0;
    let fim = vetor.length - 1;
    while (inicio <= fim) {
      const meio = Math.floor((inicio + fim) / 2);
      if (vetor[meio].id === id) return meio;
      if (vetor[meio].id < id) inicio = meio + 1; else fim = meio - 1;
    }
    return -1;
  }

  /* ======================================================================
   * 4. ORDENAÇÃO
   * ====================================================================== */

  /**
   * Ordenação por INSERÇÃO (método básico). Recebe uma função de comparação
   * e devolve um NOVO vetor ordenado (o original não é alterado).
   */
  function ordenarPorInsercao(vetor, comparar) {
    const v = vetor.slice();
    for (let i = 1; i < v.length; i++) {
      const atual = v[i];
      let j = i - 1;
      while (j >= 0 && comparar(v[j], atual) > 0) {
        v[j + 1] = v[j];                                   // desloca para a direita
        j--;
      }
      v[j + 1] = atual;
    }
    return v;
  }

  /** Ordenação por INTERCALAÇÃO (merge sort) - procedimento RECURSIVO. */
  function ordenarPorIntercalacao(vetor, comparar) {
    if (vetor.length <= 1) return vetor.slice();           // caso base
    const meio = Math.floor(vetor.length / 2);
    const esquerda = ordenarPorIntercalacao(vetor.slice(0, meio), comparar);
    const direita = ordenarPorIntercalacao(vetor.slice(meio), comparar);
    const resultado = [];
    let i = 0, j = 0;
    while (i < esquerda.length && j < direita.length) {
      if (comparar(esquerda[i], direita[j]) <= 0) resultado.push(esquerda[i++]);
      else resultado.push(direita[j++]);
    }
    while (i < esquerda.length) resultado.push(esquerda[i++]);
    while (j < direita.length) resultado.push(direita[j++]);
    return resultado;
  }

  /** Funções de comparação reutilizáveis. */
  const comparadores = {
    porDataHora: function (a, b) {
      const ka = chaveDataHora(a), kb = chaveDataHora(b);
      return ka < kb ? -1 : (ka > kb ? 1 : 0);
    },
    porNome: function (a, b) {
      return semAcentos(a.nome).localeCompare(semAcentos(b.nome));
    },
    porId: function (a, b) { return a.id - b.id; }
  };

  /* ======================================================================
   * 5. REGRAS DE NEGÓCIO
   * ====================================================================== */

  /**
   * Verifica conflito de horário usando um SINALIZADOR (flag).
   * Dois atendimentos conflitam se estão na mesma data e seus intervalos
   * [inicio, inicio + duração) se sobrepõem. Cancelados são ignorados.
   */
  function existeConflito(agendamentos, novo, servicos) {
    let conflito = false;                                  // flag
    const durNovo = duracaoDoServico(servicos, novo.servicoId);
    const iniNovo = horaParaMinutos(novo.hora);
    const fimNovo = iniNovo + durNovo;
    let i = 0;
    while (i < agendamentos.length && !conflito) {
      const ag = agendamentos[i];
      if (ag.id !== novo.id && ag.data === novo.data && ag.status !== 'cancelado') {
        const ini = horaParaMinutos(ag.hora);
        const fim = ini + duracaoDoServico(servicos, ag.servicoId);
        if (iniNovo < fim && ini < fimNovo) conflito = true;
      }
      i++;
    }
    return conflito;
  }

  function duracaoDoServico(servicos, servicoId) {
    for (let i = 0; i < servicos.length; i++) {
      if (servicos[i].id === servicoId) return servicos[i].duracao;
    }
    return 0;
  }

  /** Gera o vetor de horários de atendimento (ex.: 08:00 às 18:00 a cada 30 min). */
  function gerarHorarios(abertura, fechamento, intervalo) {
    const horarios = [];
    for (let m = horaParaMinutos(abertura); m < horaParaMinutos(fechamento); m += intervalo) {
      horarios.push(minutosParaHora(m));
    }
    return horarios;
  }

  /**
   * Monta a MATRIZ da agenda semanal: linhas = horários, colunas = dias.
   * Cada célula contém o agendamento que ocupa aquele horário ou null.
   */
  function montarMatrizSemanal(agendamentos, servicos, dias, horarios, intervalo) {
    const matriz = [];
    for (let l = 0; l < horarios.length; l++) {            // inicialização da matriz
      matriz[l] = [];
      for (let c = 0; c < dias.length; c++) matriz[l][c] = null;
    }
    for (let k = 0; k < agendamentos.length; k++) {
      const ag = agendamentos[k];
      if (ag.status === 'cancelado') continue;
      const c = dias.indexOf(ag.data);
      if (c === -1) continue;
      const ini = horaParaMinutos(ag.hora);
      const fim = ini + duracaoDoServico(servicos, ag.servicoId);
      for (let l = 0; l < horarios.length; l++) {
        const h = horaParaMinutos(horarios[l]);
        if (h >= ini && h < fim) matriz[l][c] = ag;          // célula ocupada
      }
    }
    return matriz;
  }

  /* ======================================================================
   * 6. ESTATÍSTICAS (contadores, acumuladores, média, maior e menor)
   * ====================================================================== */

  function calcularEstatisticas(agendamentos, servicos) {
    let total = 0, concluidos = 0, cancelados = 0, pendentes = 0;   // contadores
    let faturamento = 0;                                            // acumulador
    const qtdPorServico = {};

    for (let i = 0; i < agendamentos.length; i++) {
      const ag = agendamentos[i];
      total++;
      if (ag.status === 'concluido') {
        concluidos++;
        faturamento += ag.valor;
        qtdPorServico[ag.servicoId] = (qtdPorServico[ag.servicoId] || 0) + 1;
      } else if (ag.status === 'cancelado') {
        cancelados++;
      } else {
        pendentes++;
      }
    }

    const ticketMedio = concluidos > 0 ? faturamento / concluidos : 0;  // média

    // maior e menor valores (serviço mais e menos realizado)
    let maisRealizado = null, menosRealizado = null;
    let maior = -Infinity, menor = Infinity;
    for (let i = 0; i < servicos.length; i++) {
      const q = qtdPorServico[servicos[i].id] || 0;
      if (q > maior) { maior = q; maisRealizado = servicos[i]; }
      if (q < menor) { menor = q; menosRealizado = servicos[i]; }
    }

    const taxaCancelamento = total > 0 ? (cancelados / total) * 100 : 0;

    return {
      total: total, concluidos: concluidos, cancelados: cancelados, pendentes: pendentes,
      faturamento: faturamento, ticketMedio: ticketMedio, taxaCancelamento: taxaCancelamento,
      maisRealizado: maisRealizado, qtdMais: maior === -Infinity ? 0 : maior,
      menosRealizado: menosRealizado, qtdMenos: menor === Infinity ? 0 : menor
    };
  }

  /**
   * Soma RECURSIVA de valores de um vetor (usada para conferir o acumulador
   * iterativo e para ilustrar recursividade no artigo).
   */
  function somaRecursiva(valores, i) {
    if (i === undefined) i = 0;
    if (i >= valores.length) return 0;                     // caso base
    return valores[i] + somaRecursiva(valores, i + 1);
  }

  /** Formata um número como moeda brasileira. */
  function formatarMoeda(valor) {
    return 'R$ ' + Number(valor || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  const Algoritmos = {
    normalizarNome: normalizarNome, semAcentos: semAcentos, somenteDigitos: somenteDigitos,
    formatarTelefone: formatarTelefone, telefoneValido: telefoneValido, emailValido: emailValido,
    horaParaMinutos: horaParaMinutos, minutosParaHora: minutosParaHora, chaveDataHora: chaveDataHora,
    pesquisaSequencial: pesquisaSequencial, pesquisaBinaria: pesquisaBinaria,
    pesquisaBinariaIterativa: pesquisaBinariaIterativa,
    ordenarPorInsercao: ordenarPorInsercao, ordenarPorIntercalacao: ordenarPorIntercalacao,
    comparadores: comparadores, existeConflito: existeConflito, duracaoDoServico: duracaoDoServico,
    gerarHorarios: gerarHorarios, montarMatrizSemanal: montarMatrizSemanal,
    calcularEstatisticas: calcularEstatisticas, somaRecursiva: somaRecursiva, formatarMoeda: formatarMoeda
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Algoritmos;
  else raiz.Algoritmos = Algoritmos;
})(typeof window !== 'undefined' ? window : this);
