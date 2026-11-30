const lembretesDoProcesso = (() => {
  const modulo = document.querySelector('[data-cmp~="CMP-010"]');
  const lista = modulo.querySelector('.jec-lembretes__lista');
  const incluir = modulo.querySelector('[data-lembrete="incluir"]');
  const retorno = document.querySelector('#jec-retorno-lembrete');
  const dialogo = document.querySelector('#jec-editar-lembrete');
  const formulario = dialogo.querySelector('form');
  const titulo = dialogo.querySelector('h2');
  const texto = formulario.elements.texto;
  const confirmacao = dialogo.querySelector('#jec-confirmar-exclusao-lembrete');
  const cancelar = formulario.querySelector('[type="button"]');
  const enviar = formulario.querySelector('[type="submit"]');
  let acionador;

  function inserir(conteudo) {
    const item = document.createElement('li');
    item.className = 'jec-lembretes__item';
    item.innerHTML = `
      <div class="jec-lembretes__metadados"><time datetime="2026-11-27">27/11/2026</time></div>
      <p></p>
      <div class="jec-lembretes__acoes">
        <button type="button" data-lembrete="editar" aria-label="Editar lembrete" aria-haspopup="dialog">Editar</button>
        <button type="button" data-lembrete="excluir" aria-label="Excluir lembrete" aria-haspopup="dialog">Excluir</button>
      </div>`;
    item.querySelector('p').textContent = conteudo;
    lista.prepend(item);
  }

  modulo.addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-lembrete]');
    if (!botao || dialogo.open) return;
    acionador = botao;
    const operacao = botao.dataset.lembrete;
    const excluir = operacao === 'excluir';
    const conteudo = botao.closest('li')?.querySelector('p').textContent ?? '';
    titulo.textContent = `${operacao[0].toUpperCase()}${operacao.slice(1)} lembrete`;
    texto.value = conteudo;
    texto.setCustomValidity('');
    texto.disabled = excluir;
    texto.closest('label').hidden = excluir;
    confirmacao.hidden = !excluir;
    confirmacao.textContent = excluir ? `Excluir o lembrete “${conteudo}”?` : '';
    if (excluir) dialogo.dataset.cmp = 'CMP-027';
    else delete dialogo.dataset.cmp;
    if (excluir) dialogo.setAttribute('aria-describedby', confirmacao.id);
    else dialogo.removeAttribute('aria-describedby');
    enviar.textContent = excluir ? 'Excluir lembrete' : 'Salvar lembrete';
    dialogo.showModal();
    (excluir ? cancelar : texto).focus();
  });

  function fechar(destino) {
    dialogo.close();
    acionador = undefined;
    destino.focus();
  }

  function cancelarEdicao(evento) {
    evento.preventDefault();
    fechar(acionador);
    retorno.textContent = 'Operação cancelada.';
  }

  cancelar.addEventListener('click', cancelarEdicao);
  dialogo.addEventListener('cancel', cancelarEdicao);
  texto.addEventListener('input', () => texto.setCustomValidity(''));
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const operacao = acionador.dataset.lembrete;
    const item = acionador.closest('li');
    const conteudo = texto.value.trim();
    if (operacao === 'excluir') {
      item.remove();
      fechar(incluir);
      retorno.textContent = 'Lembrete excluído.';
      return;
    }
    if (!conteudo) {
      texto.setCustomValidity('Digite o texto do lembrete.');
      texto.reportValidity();
      return;
    }
    if (operacao === 'editar') {
      const descricao = item.querySelector('p');
      if (descricao.textContent !== conteudo) descricao.textContent = conteudo;
      retorno.textContent = 'Lembrete atualizado.';
    } else {
      inserir(conteudo);
      retorno.textContent = 'Lembrete incluído.';
    }
    fechar(acionador);
  });

  document.querySelector('#jec-layout').addEventListener('change', () => {
    if (dialogo.open) fechar(document.querySelector('#jec-layout'));
  });

  return { inserir };
})();
