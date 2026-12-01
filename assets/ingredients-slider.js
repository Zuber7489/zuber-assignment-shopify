/**
 * Initializes the Kalyntika-style Masque Ingredients tab and slider interactions.
 * Safe to run multiple times on Shopify Theme Editor section reloads.
 */
(function () {
  function setCenterImagesHeight(section) {
    const row1 = section.querySelector('.masque-row1');
    const row2 = section.querySelector('.masque-row2');
    const center = section.querySelector('.masque-tabs-center');
    const panels = section.querySelectorAll('.masque-tabs-center .masque-panel');
    const images = section.querySelectorAll('.masque-tabs-center img');

    if (!row1 || !row2 || !center) return;

    const isMobile = window.innerWidth <= 768;
    let totalHeight = row1.getBoundingClientRect().height + row2.getBoundingClientRect().height;

    if (isMobile) {
      totalHeight -= 170;
    }

    center.style.height = `${totalHeight}px`;

    panels.forEach((panel) => {
      panel.style.height = `${totalHeight}px`;
    });

    images.forEach((img) => {
      img.style.width = 'auto';
      img.style.height = 'auto';
      img.style.objectFit = 'contain';
    });
  }

  function initMasqueSection(section) {
    if (!section || section.dataset.masqueInitialized === 'true') return;
    section.dataset.masqueInitialized = 'true';

    const tabs = section.querySelectorAll('.masque-tab');
    const centerPanels = section.querySelectorAll('.masque-tabs-center .masque-panel');
    const descPanels = section.querySelectorAll('.masque-tabs-right .masque-panel');
    const sliderPanels = section.querySelectorAll('.masque-content .masque-panel');

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const index = Number(tab.dataset.tab);

        tabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        centerPanels.forEach((p) => p.classList.remove('active'));
        descPanels.forEach((p) => p.classList.remove('active'));
        sliderPanels.forEach((p) => p.classList.remove('active'));

        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        centerPanels[index]?.classList.add('active');
        descPanels[index]?.classList.add('active');
        sliderPanels[index]?.classList.add('active');

        const activeTrack = sliderPanels[index]?.querySelector('.masque-track');
        if (activeTrack) {
          activeTrack.style.transform = 'translateX(0)';
        }

        window.setTimeout(() => {
          setCenterImagesHeight(section);
        }, 60);
      });
    });

    const row1 = section.querySelector('.masque-row1');
    const row2 = section.querySelector('.masque-row2');
    if (typeof ResizeObserver !== 'undefined') {
      const resizeObserver = new ResizeObserver(() => {
        setCenterImagesHeight(section);
      });
      if (row1) resizeObserver.observe(row1);
      if (row2) resizeObserver.observe(row2);
    }

    setCenterImagesHeight(section);
    window.addEventListener('resize', () => {
      setCenterImagesHeight(section);
    });

    section.querySelectorAll('.masque-slider').forEach((slider) => {
      const track = slider.querySelector('.masque-track');
      if (!track) return;

      const slides = Array.from(track.querySelectorAll('.masque-slide:not(.static)')).map((slide) => {
        const img = slide.querySelector('img');
        const text = slide.querySelector('.slide_text');
        return {
          img: img ? img.getAttribute('src') || img.src : '',
          alt: img ? img.getAttribute('alt') || '' : '',
          text: text ? text.innerHTML : '',
        };
      });

      if (slides.length < 3) return;

      let index = 0;
      const slot1 = track.querySelector('.slot-1');
      const slot2 = track.querySelector('.slot-2');
      const slot4 = track.querySelector('.slot-4');

      function renderSlide(slot, slide) {
        if (!slot) return;
        if (!slide) {
          slot.innerHTML = '';
          return;
        }
        slot.innerHTML = `<img src="${slide.img}" height="auto" width="auto" alt="${slide.alt.replace(/"/g, '&quot;')}" loading="lazy" /><div class="slide_text">${slide.text}</div>`;
      }

      function render() {
        const s1 = slides[index % slides.length];
        const s2 = slides[(index + 1) % slides.length];
        const s3 = slides[(index + 2) % slides.length];
        renderSlide(slot1, s1);
        renderSlide(slot2, s2);
        renderSlide(slot4, s3);
      }

      slider.querySelector('.next')?.addEventListener('click', () => {
        index = (index + 1) % slides.length;
        render();
      });

      slider.querySelector('.prev')?.addEventListener('click', () => {
        index = (index - 1 + slides.length) % slides.length;
        render();
      });

      render();
    });
  }

  function initAll(root) {
    (root || document).querySelectorAll('.masque-tabs').forEach(initMasqueSection);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initAll(document));
  } else {
    initAll(document);
  }

  document.addEventListener('shopify:section:load', (event) => {
    initAll(event.target);
  });
})();
