const minutasDoProcesso = (() => {
  const painel = document.querySelector('#consulta-minutas');
  const retorno = painel.querySelector('[role="status"]');
  const formulario = document.querySelector('#jec-formulario-minuta').content.firstElementChild.cloneNode(true);
  const campo = formulario.elements.texto;
  let edicao;

  function encerrarEdicao(restaurarFoco = false) {
    if (!edicao) return;
    const { editar } = edicao;
    editar.hidden = false;
    if (restaurarFoco) editar.focus();
    formulario.remove();
    edicao = undefined;
  }

  function habilitarEdicao(minuta) {
    const descricao = minuta.querySelector('p');
    const editar = document.createElement('button');
    editar.type = 'button';
    editar.textContent = 'Editar minuta';
    minuta.append(editar);
    editar.addEventListener('click', () => {
      encerrarEdicao();
      edicao = { descricao, editar };
      campo.value = descricao.textContent;
      campo.setCustomValidity('');
      retorno.textContent = '';
      editar.hidden = true;
      minuta.append(formulario);
      campo.focus();
    });
    minuta.addEventListener('toggle', () => {
      if (!minuta.open && edicao?.editar === editar) encerrarEdicao();
    });
  }

  formulario.querySelector('[type="button"]').addEventListener('click', () => encerrarEdicao(true));
  campo.addEventListener('input', () => campo.setCustomValidity(''));
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const texto = campo.value.trim();
    if (!texto) {
      campo.setCustomValidity('Digite o texto da minuta.');
      campo.reportValidity();
      return;
    }
    edicao.descricao.textContent = texto;
    encerrarEdicao(true);
    retorno.textContent = 'Minuta fictícia atualizada.';
  });
  painel.addEventListener('beforetoggle', (evento) => {
    // O popover precisa encontrar o foco dentro do painel para devolvê-lo ao acionador.
    if (evento.newState === 'closed') encerrarEdicao(formulario.contains(document.activeElement));
  });

  habilitarEdicao(painel.querySelector('details'));
  return {
    inserir(nome, texto) {
      const minuta = document.createElement('details');
      minuta.className = 'jec-painel-barra__consulta';
      const resumo = document.createElement('summary');
      resumo.textContent = `${nome} · Em elaboração (simulação)`;
      const conteudo = document.createElement('p');
      conteudo.textContent = texto;
      minuta.append(resumo, conteudo);
      habilitarEdicao(minuta);
      retorno.before(minuta);
    },
  };
})();

(() => {
  const informacoes = document.querySelector('#consulta-informacoes');
  const lista = informacoes.querySelector('dl');
  informacoes.addEventListener('beforetoggle', (evento) => {
    if (evento.newState !== 'open') return;
    const campos = document.querySelectorAll('[data-cmp~="CMP-011"] [data-informacao-adicional]');
    lista.replaceChildren(...Array.from(campos, (campo) => {
      const item = document.createElement('div');
      for (const filho of campo.children) item.append(filho.cloneNode(true));
      return item;
    }));
  });

  const certidao = document.querySelector('#consulta-acoes details');
  const texto = certidao.querySelector('p').textContent;
  certidao.querySelector('[download]').href = `data:text/plain;charset=utf-8,${encodeURIComponent(texto)}`;
})();
