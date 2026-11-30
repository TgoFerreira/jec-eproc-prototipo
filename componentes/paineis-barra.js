(() => {
  const barra = document.querySelector('.jec-barra');
  let acionadorHover;
  let painelHover;
  let abertura;

  function fixarPainel() {
    acionadorHover = undefined;
    painelHover = undefined;
  }

  function fecharHover() {
    painelHover.hidePopover();
    fixarPainel();
  }

  for (const acionador of barra.querySelectorAll('.jec-barra__estrela, .jec-barra__consulta')) {
    const painel = acionador.popoverTargetElement;
    acionador.addEventListener('pointerenter', (evento) => {
      if (evento.pointerType !== 'mouse' || evento.buttons || painel.matches(':popover-open')) return;
      // Evita trocar de painel ao cruzar outro acionador em uma barra empilhada.
      abertura = setTimeout(() => {
        if (!acionador.matches(':hover') || document.querySelector('dialog:modal')) return;
        painel.showPopover({ source: acionador });
        acionadorHover = acionador;
        painelHover = painel;
      }, 120);
    });
    acionador.addEventListener('pointerleave', () => clearTimeout(abertura));

    acionador.addEventListener('click', (evento) => {
      clearTimeout(abertura);
      // O primeiro clique fixa o painel já aberto pelo ponteiro.
      if (painelHover !== painel) return;
      evento.preventDefault();
      fixarPainel();
    });

    painel.addEventListener('focusin', () => {
      if (painelHover === painel) fixarPainel();
    });

    painel.addEventListener('beforetoggle', (evento) => {
      if (evento.newState === 'closed' && painelHover === painel) fixarPainel();
    });
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') clearTimeout(abertura);
  });
  document.querySelector('#jec-layout').addEventListener('change', () => clearTimeout(abertura));

  document.addEventListener('pointermove', (evento) => {
    if (!painelHover || evento.pointerType !== 'mouse') return;
    if (painelHover.contains(evento.target) || acionadorHover.contains(evento.target)) return;

    // A barra pode ocupar várias linhas. A passagem entre o acionador e
    // o painel continua ativa mesmo quando não há elemento ligando os dois.
    const origem = acionadorHover.getBoundingClientRect();
    const destino = painelHover.getBoundingClientRect();
    const [superior, inferior] = origem.top < destino.top ? [origem, destino] : [destino, origem];
    if (evento.clientY >= superior.bottom && evento.clientY <= inferior.top &&
        evento.clientX >= Math.min(origem.left, destino.left) &&
        evento.clientX <= Math.max(origem.right, destino.right)) return;

    fecharHover();
  });

  document.addEventListener('pointerout', (evento) => {
    if (painelHover && evento.pointerType === 'mouse' && !evento.relatedTarget) fecharHover();
  });
})();
