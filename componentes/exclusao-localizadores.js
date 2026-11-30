(() => {
  const modal = document.querySelector('#jec-excluir-localizador');
  const modulo = modal.closest('.jec-localizadores');
  const lista = modulo.querySelector('.jec-localizadores__lista');
  const nome = modal.querySelector('#jec-exclusao-nome strong');
  const cancelar = modal.querySelector('#jec-exclusao-cancelar');
  const confirmar = modal.querySelector('#jec-exclusao-confirmar');
  const carregamento = modal.querySelector('#jec-exclusao-carregamento');
  const campo = modulo.querySelector('.jec-localizadores__inclusao');
  let item;

  lista.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.jec-localizadores__excluir');
    if (!botao || modal.open || operacaoLocalizadores.pendente) return;

    const alvo = botao.closest('li');
    if (!localizadoresDoProcesso.podeExcluir(alvo.dataset.localizador)) return;
    item = alvo;
    nome.textContent = item.querySelector('.jec-localizadores__nome').textContent;
    operacaoLocalizadores.informar();
    modal.showModal();
  });

  cancelar.addEventListener('click', () => {
    if (!operacaoLocalizadores.pendente) modal.close();
  });
  modal.addEventListener('cancel', (evento) => {
    if (operacaoLocalizadores.pendente) evento.preventDefault();
  });
  confirmar.addEventListener('click', async () => {
    if (!modal.open || operacaoLocalizadores.pendente) return;
    confirmar.disabled = true;
    cancelar.disabled = true;
    carregamento.textContent = 'Excluindo…';
    const sucesso = await operacaoLocalizadores.confirmar();
    confirmar.disabled = false;
    cancelar.disabled = false;
    carregamento.textContent = '';
    modal.close();
    if (!sucesso) {
      operacaoLocalizadores.informar('CMP-028', 'Falha simulada na exclusão. Tente novamente.');
      return;
    }
    const botoes = Array.from(lista.querySelectorAll('.jec-localizadores__excluir:enabled'));
    const indice = botoes.indexOf(item.querySelector('.jec-localizadores__excluir'));
    item.remove();
    (botoes[indice + 1] ?? botoes[indice - 1] ?? campo).focus();
  });
})();
