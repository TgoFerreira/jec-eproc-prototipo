const operacaoLocalizadores = (() => {
  const campo = document.querySelector('#jec-incluir-localizador');
  const faixa = campo.closest('.jec-localizadores');
  const lista = faixa.querySelector('.jec-localizadores__lista');
  const retorno = faixa.querySelector('.jec-localizadores__retorno');
  const simularFalha = document.querySelector('#jec-falhar-operacao');

  return {
    get pendente() {
      return campo.readOnly;
    },
    informar(componente = '', mensagem = '') {
      retorno.dataset.cmp = componente;
      retorno.classList.toggle('jec-retorno--erro', componente === 'CMP-028');
      retorno.textContent = mensagem;
    },
    async confirmar() {
      const falhou = simularFalha.checked;
      campo.readOnly = true;
      lista.setAttribute('aria-busy', 'true');
      await new Promise((resolver) => setTimeout(resolver, 200));
      campo.readOnly = false;
      lista.removeAttribute('aria-busy');
      return !falhou;
    },
  };
})();
