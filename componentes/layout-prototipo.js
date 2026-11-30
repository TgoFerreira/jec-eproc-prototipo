(() => {
  const seletor = document.querySelector('#jec-layout');
  const lateral = document.querySelector('.jec-prototipo__lateral');
  const modulos = lateral.querySelector('.jec-painel-processual__modulos');
  const [partes, lembretes, dados, assuntos] = modulos.children;
  const antes = document.querySelector('.jec-layout__antes-barra');
  const depois = document.querySelector('.jec-layout__depois-barra');
  const barra = document.querySelector('.jec-barra');
  const coluna = barra.closest('main');
  const rolagemEventos = coluna.querySelector('.jec-eventos__rolagem');
  const localizadores = document.querySelector('.jec-localizadores');
  const menu = document.querySelector('#jec-menu-nativo');
  const alternarMenu = document.querySelector('[aria-controls="jec-menu-nativo"]');

  alternarMenu.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    alternarMenu.setAttribute('aria-expanded', String(!menu.hidden));
  });

  rolagemEventos.addEventListener('focusin', (evento) => {
    if (evento.target === rolagemEventos || !evento.target.matches(':focus-visible') ||
        getComputedStyle(barra).position !== 'sticky') return;

    // O foco nativo pode manter um link dentro da área rolável, mas atrás da barra fixa.
    const topo = evento.target.getBoundingClientRect().top;
    const limite = barra.getBoundingClientRect().bottom;
    if (topo < limite) coluna.scrollTop -= limite - topo + 2;
  });

  seletor.addEventListener('change', () => {
    const modo = seletor.value;
    const hibrido = modo === 'hibrido';
    for (const painel of document.querySelectorAll(':popover-open')) painel.hidePopover();
    if (hibrido) {
      modulos.append(partes, lembretes, dados, assuntos);
      barra.after(localizadores);
    } else if (modo === 'horizontal') {
      antes.append(partes, localizadores, dados);
      depois.append(lembretes, assuntos);
    } else {
      antes.append(localizadores, partes, lembretes, dados, assuntos);
    }
    lateral.hidden = !hibrido;
    antes.hidden = !antes.firstElementChild;
    depois.hidden = !depois.firstElementChild;
    document.body.dataset.layout = modo;
  });
})();
