/* 
   AutoMesh — Loader + Interactive Script
    */

/* 
   1. HTML Includes
    */
async function loadIncludes() {
  const placeholders = [...document.querySelectorAll('[data-include]')];
  if (!placeholders.length) return;

  // Busca todos em paralelo para velocidade
  const htmls = await Promise.all(
    placeholders.map(el =>
      fetch(el.getAttribute('data-include'))
        .then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}: ${el.getAttribute('data-include')}`);
          return r.text();
        })
        .catch(err => {
          console.error('[AutoMesh] Falha ao carregar seção:', err);
          return `<div style="padding:2rem;color:#dc2626;font-family:monospace;font-size:.8rem">
                    Erro ao carregar: ${el.getAttribute('data-include')}
                  </div>`;
        })
    )
  );

  // Injeta na ordem correta (após todos resolverem)
  placeholders.forEach((el, i) => {
    const tpl = document.createElement('template');
    tpl.innerHTML = htmls[i];
    el.replaceWith(tpl.content);
  });
}

/* 
   2. Interatividade — inicializada após o carregamento
    */
function initInteractivity() {

  /* Sidebar Toggle (mobile) */
  const menuToggle = document.getElementById('menuToggle');
  const sidebar    = document.getElementById('sidebar');
  const overlay    = document.getElementById('sidebarOverlay');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('active');
    });
  }

  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }

  // Fecha sidebar ao clicar em link (mobile)
  document.querySelectorAll('.sidebar__nav-item a').forEach(link => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  });

  /* Active Nav on Scroll */
  const sections = document.querySelectorAll('[data-section]');
  const navLinks  = document.querySelectorAll('.sidebar__nav-item a');

  if (sections.length && navLinks.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('data-section');
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });

    sections.forEach(s => observer.observe(s));
  }

  /* Expandable Pipeline Steps */
  document.querySelectorAll('.pipeline-step').forEach(step => {
    step.addEventListener('click', () => {
      const body = step.querySelector('.pipeline-step__body');
      const isExpanded = step.classList.contains('expanded');

      // fecha todos
      document.querySelectorAll('.pipeline-step').forEach(s => {
        s.classList.remove('expanded');
        s.querySelector('.pipeline-step__body').classList.remove('open');
      });

      // alterna o clicado
      if (!isExpanded) {
        step.classList.add('expanded');
        body.classList.add('open');
      }
    });
  });

  // Abre o primeiro step de cada seção por padrão
  document.querySelectorAll('.pipeline-steps').forEach(group => {
    const first = group.querySelector('.pipeline-step');
    if (first) {
      first.classList.add('expanded');
      first.querySelector('.pipeline-step__body').classList.add('open');
    }
  });

  /* Tabs */
  document.querySelectorAll('.tabs').forEach(tabContainer => {
    const buttons = tabContainer.querySelectorAll('.tab-btn');
    const panels  = tabContainer.querySelectorAll('.tab-panel');

    buttons.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        panels.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        panels[i].classList.add('active');
      });
    });
  });

  /* Animated Progress Bars */
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target.querySelector('.progress-bar__fill');
        if (fill) fill.style.width = fill.getAttribute('data-width');
        progressObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.progress-item').forEach(item => {
    progressObserver.observe(item);
  });

  /* Hero counter animation */
  document.querySelectorAll('[data-count]').forEach(el => {
    const target   = parseFloat(el.getAttribute('data-count'));
    const suffix   = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const start    = performance.now();

    const tick = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = target * eased;
      el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* 
   3. Entry point
    */
document.addEventListener('DOMContentLoaded', async () => {
  await loadIncludes();
  initInteractivity();
});
