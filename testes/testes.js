/**
 * Testes automatizados das funções de algoritmos.js
 * Execução: node testes/testes.js
 */
const assert = require('assert');
const A = require('../js/algoritmos.js');

let aprovados = 0, reprovados = 0;
function teste(descricao, fn) {
  try { fn(); aprovados++; console.log('  OK   ' + descricao); }
  catch (e) { reprovados++; console.log('  FALHA ' + descricao + ' -> ' + e.message); }
}

console.log('Cadeias de caracteres');
teste('normalizarNome padroniza maiúsculas e preposições', () =>
  assert.strictEqual(A.normalizarNome('  ana   PAULA de souza '), 'Ana Paula de Souza'));
teste('formatarTelefone celular (11 dígitos)', () =>
  assert.strictEqual(A.formatarTelefone('11987654321'), '(11) 98765-4321'));
teste('formatarTelefone fixo (10 dígitos)', () =>
  assert.strictEqual(A.formatarTelefone('(11)3456-7890'), '(11) 3456-7890'));
teste('telefoneValido rejeita número curto', () => assert.strictEqual(A.telefoneValido('9876'), false));
teste('emailValido', () => { assert.ok(A.emailValido('a@b.com')); assert.ok(!A.emailValido('a@b')); });

console.log('Pesquisa');
const clientes = [{ id: 1, nome: 'Ana Paula' }, { id: 3, nome: 'João Pedro' }, { id: 5, nome: 'Mariana' },
  { id: 8, nome: 'Rafael' }, { id: 13, nome: 'Beatriz' }];
teste('pesquisaSequencial ignora acentos e maiúsculas', () =>
  assert.deepStrictEqual(A.pesquisaSequencial(clientes, 'nome', 'JOAO').map(c => c.id), [3]));
teste('pesquisaSequencial com vários resultados', () =>
  assert.deepStrictEqual(A.pesquisaSequencial(clientes, 'nome', 'a').length, 5));
teste('pesquisaBinaria recursiva encontra todos os ids', () =>
  clientes.forEach((c, i) => assert.strictEqual(A.pesquisaBinaria(clientes, c.id), i)));
teste('pesquisaBinaria devolve -1 para id inexistente', () =>
  [0, 2, 4, 14].forEach(id => assert.strictEqual(A.pesquisaBinaria(clientes, id), -1)));
teste('pesquisaBinariaIterativa equivale à recursiva', () =>
  [1, 2, 8, 13, 99].forEach(id => assert.strictEqual(A.pesquisaBinariaIterativa(clientes, id), A.pesquisaBinaria(clientes, id))));

console.log('Ordenação');
const ags = [
  { id: 1, data: '2026-12-02', hora: '10:00' }, { id: 2, data: '2026-12-01', hora: '15:00' },
  { id: 3, data: '2026-12-01', hora: '09:00' }, { id: 4, data: '2026-12-03', hora: '08:00' }];
teste('ordenarPorInsercao por data/hora', () =>
  assert.deepStrictEqual(A.ordenarPorInsercao(ags, A.comparadores.porDataHora).map(a => a.id), [3, 2, 1, 4]));
teste('ordenarPorIntercalacao por nome', () =>
  assert.deepStrictEqual(A.ordenarPorIntercalacao(clientes, A.comparadores.porNome).map(c => c.id), [1, 13, 3, 5, 8]));
teste('ordenação não altera o vetor original', () => {
  const copia = JSON.stringify(ags); A.ordenarPorInsercao(ags, A.comparadores.porDataHora);
  assert.strictEqual(JSON.stringify(ags), copia);
});
teste('inserção e intercalação produzem o mesmo resultado (200 números aleatórios)', () => {
  const v = Array.from({ length: 200 }, (_, i) => ({ id: Math.floor(Math.random() * 1000) }));
  assert.deepStrictEqual(A.ordenarPorInsercao(v, A.comparadores.porId), A.ordenarPorIntercalacao(v, A.comparadores.porId));
});

console.log('Regras de negócio');
const servicos = [{ id: 1, nome: 'Corte', duracao: 30, preco: 45 }, { id: 2, nome: 'Coloração', duracao: 90, preco: 120 }];
const agenda = [{ id: 10, data: '2026-12-01', hora: '10:00', servicoId: 2, status: 'agendado' }];
teste('existeConflito detecta sobreposição (10:00-11:30 x 11:00)', () =>
  assert.strictEqual(A.existeConflito(agenda, { data: '2026-12-01', hora: '11:00', servicoId: 1 }, servicos), true));
teste('existeConflito permite horário adjacente (11:30)', () =>
  assert.strictEqual(A.existeConflito(agenda, { data: '2026-12-01', hora: '11:30', servicoId: 1 }, servicos), false));
teste('existeConflito ignora agendamento cancelado', () => {
  const canc = [{ ...agenda[0], status: 'cancelado' }];
  assert.strictEqual(A.existeConflito(canc, { data: '2026-12-01', hora: '10:00', servicoId: 1 }, servicos), false);
});
teste('gerarHorarios 08:00-18:00 a cada 30 min gera 20 posições', () => {
  const h = A.gerarHorarios('08:00', '18:00', 30);
  assert.strictEqual(h.length, 20); assert.strictEqual(h[0], '08:00'); assert.strictEqual(h[19], '17:30');
});
teste('montarMatrizSemanal ocupa 3 células para serviço de 90 min', () => {
  const h = A.gerarHorarios('08:00', '18:00', 30);
  const m = A.montarMatrizSemanal(agenda, servicos, ['2026-12-01', '2026-12-02'], h, 30);
  const ocupadas = m.reduce((t, linha) => t + linha.filter(Boolean).length, 0);
  assert.strictEqual(ocupadas, 3);
  assert.strictEqual(m[h.indexOf('10:00')][0].id, 10);
});

console.log('Estatísticas');
const historico = [
  { servicoId: 1, status: 'concluido', valor: 45 }, { servicoId: 1, status: 'concluido', valor: 45 },
  { servicoId: 2, status: 'concluido', valor: 120 }, { servicoId: 2, status: 'cancelado', valor: 120 },
  { servicoId: 1, status: 'agendado', valor: 45 }];
const e = A.calcularEstatisticas(historico, servicos);
teste('contadores', () => { assert.strictEqual(e.total, 5); assert.strictEqual(e.concluidos, 3);
  assert.strictEqual(e.cancelados, 1); assert.strictEqual(e.pendentes, 1); });
teste('acumulador de faturamento e média (ticket médio)', () => {
  assert.strictEqual(e.faturamento, 210); assert.strictEqual(e.ticketMedio, 70); });
teste('maior e menor (serviço mais e menos realizado)', () => {
  assert.strictEqual(e.maisRealizado.id, 1); assert.strictEqual(e.menosRealizado.id, 2); });
teste('taxa de cancelamento', () => assert.strictEqual(e.taxaCancelamento, 20));
teste('somaRecursiva confere com o acumulador iterativo', () =>
  assert.strictEqual(A.somaRecursiva([45, 45, 120]), e.faturamento));
teste('formatarMoeda', () => assert.strictEqual(A.formatarMoeda(1234.5), 'R$ 1.234,50'));

console.log('\nResultado: ' + aprovados + ' aprovados, ' + reprovados + ' reprovados.');
process.exit(reprovados ? 1 : 0);
