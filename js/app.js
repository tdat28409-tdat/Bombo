/* ==========================================================================
   1:1 REPLICA SPA ROUTER & VIEW ENGINE — "NGHỀ XƯA NÉT MỚI" STYLE
   Theme: Di Sản Văn Hóa Dân Tộc X'tiêng — Sóc Bom Bo, Thành phố Đồng Nai
   Routes:
     #home
     #villages                (Câu Chuyện — /villages collage + stats + 6 heritage cards)
     #villages/gia-gao        (Detail page — split hero + stacked red 3D card)
     #villages/ruou-can
     #villages/cong-chieng
     #villages/nha-dai        (Nhà dài X'tiêng — ground-level, no stilts 3D diorama)
     #villages/dan-gui        (Nghề đan gùi X'tiêng — fresh lồ ô basketry 3D diorama)
     #villages/det-tho-cam    (Nghề dệt thổ cẩm X'tiêng — backstrap loom 3D diorama)
     #gioi-thieu              (Về chúng tôi — crimson hero + 5-strip + 5 core values)
     #bai-viet                (Tư liệu văn hóa — filterable stories + modal)
   Zero commerce, zero login, purely non-commercial cultural showcase.
   ========================================================================== */

(function () {
  const appMain = document.getElementById('appMain');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const storyModal = document.getElementById('storyModal');
  const storyModalBody = document.getElementById('storyModalBody');
  const storyModalClose = document.getElementById('storyModalClose');
  const dioramaModal = document.getElementById('dioramaModal');
  const dioramaModalClose = document.getElementById('dioramaModalClose');
  const modal3DTitle = document.getElementById('modal3DTitle');
  const modal3DCanvas = document.getElementById('modal3DCanvas');
  const curtainIntro = document.getElementById('curtainIntro');

  let activeDiorama = null;
  let modalDiorama = null;
  let activeStoryCat = 'all';
  let revealObserver = null;

  const DATA = window.BOMBO_DATA;
  const AUDIO = window.BOMBO_AUDIO;

  // =========================================================================
  // 1:1 OPENING CURTAIN ANIMATION (00:00–00:04 Video Intro)
  // =========================================================================
  if (curtainIntro) {
    setTimeout(() => {
      curtainIntro.classList.add('is-opening');
    }, 520);
    setTimeout(() => {
      curtainIntro.classList.add('is-done');
    }, 1520);
  }

  function getHeritageList() {
    return [
      DATA.heritages['gia-gao'],
      DATA.heritages['ruou-can'],
      DATA.heritages['cong-chieng'],
      DATA.heritages['nha-dai'],
      DATA.heritages['dan-gui'],
      DATA.heritages['det-tho-cam']
    ];
  }

  function cleanupView() {
    if (activeDiorama) {
      activeDiorama.destroy();
      activeDiorama = null;
    }
    if (AUDIO) AUDIO.stopAllSequences();
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
  }

  function setupScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => revealObserver.observe(el));
  }

  function updateNavState(navKey) {
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-nav') === navKey);
    });
  }

  function closeMobileDrawer() {
    mobileDrawer.hidden = true;
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function iconSvg(kind) {
    const map = {
      shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      flame: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2c.5 4.5-3 6.5-3 10.5a4.5 4.5 0 0 0 9 0c0-3-2-5.5-3-7.5-.5 2-1.5 3-3 3 1-2 1-4 0-6z"/></svg>',
      book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
      users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      leaf: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>'
    };
    return map[kind] || map.shield;
  }

  // =========================================================================
  // PAGE 1: TRANG CHỦ (#home) — 1:1 Replica of t_05.5, t_06.2, t_07.0, t_08.2
  // =========================================================================
  function renderHome() {
    const giaGao = DATA.heritages['gia-gao'];
    const ruouCan = DATA.heritages['ruou-can'];
    const congChieng = DATA.heritages['cong-chieng'];
    const nhaDai = DATA.heritages['nha-dai'];
    const danGui = DATA.heritages['dan-gui'];
    const detThoCam = DATA.heritages['det-tho-cam'];
    const featuredStories = DATA.stories.slice(0, 3);

    appMain.innerHTML = `
      <div class="view-enter">
        <!-- FULL UNCROPPED PANORAMIC ARTWORK HERO + HERITAGE BAR -->
        <section class="hero-v1">
          <div class="hero-artwork-wrap">
            <img src="public/images/hero-artwork.jpg" alt="Nghề Xưa Nét Mới — Minh họa văn hóa dân tộc X'tiêng Sóc Bom Bo: Giã gạo chày tay, Rượu cần và Cồng chiêng" class="hero-v1-bg" />
          </div>
          <div class="hero-wave-trim" aria-hidden="true"></div>
          <div class="hero-editorial-bar">
            <div class="container hero-editorial-grid">
              <div>
                <div class="hero-v1-meta">📍 Thôn Bom Bo · Xã Bom Bo · Thành phố Đồng Nai</div>
                <h1 class="hero-v1-headline">Tinh hoa X'tiêng Bom Bo, trải nghiệm văn hóa số.</h1>
                <p class="hero-v1-lead">
                  Không gian giới thiệu sáu di sản đặc sắc của đồng bào dân tộc X'tiêng qua ảnh tư liệu thật, mô hình tiểu cảnh 3D tương tác (dệt thổ cẩm, đan gùi, nhà dài trệt sát đất, giã gạo, rượu cần, cồng chiêng) và phòng âm thanh truyền thống.
                </p>
              </div>
              <div class="hero-v1-actions">
                <a href="#villages" class="btn-pill-crimson">Khám phá ngay →</a>
                <a href="#gioi-thieu" class="btn-pill-outline-crimson">Về Sóc Bom Bo</a>
              </div>
            </div>
          </div>
        </section>

        <!-- 1:1 SECTION 2: "KHÔNG GIAN VĂN HÓA THU NHỎ" MOSAIC (Exact t_06.2!) -->
        <section class="diorama-showcase-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <div class="eyebrow-center">KHÔNG GIAN VĂN HÓA THU NHỎ</div>
              <h2 class="display-heading-coral">Không Gian Di Sản Dân Tộc X'tiêng</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="showcase-mosaic">
              <a href="#villages/gia-gao" class="mosaic-tile reveal">
                <img src="${giaGao.heroImage}" alt="${giaGao.name}" />
                <div class="mosaic-tile-label">
                  GIÃ GẠO CHÀY TAY
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/ruou-can" class="mosaic-tile reveal">
                <img src="${ruouCan.heroImage}" alt="${ruouCan.name}" />
                <div class="mosaic-tile-label">
                  RƯỢU CẦN
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/cong-chieng" class="mosaic-tile reveal">
                <img src="${congChieng.heroImage}" alt="${congChieng.name}" />
                <div class="mosaic-tile-label">
                  CỒNG CHIÊNG X'TIÊNG
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/nha-dai" class="mosaic-tile reveal">
                <img src="${nhaDai.heroImage}" alt="${nhaDai.name}" />
                <div class="mosaic-tile-label">
                  NHÀ DÀI X'TIÊNG
                  <span class="mosaic-tile-sub">Nhà trệt sát đất · Không chân sàn</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/dan-gui" class="mosaic-tile reveal">
                <img src="${danGui.heroImage}" alt="${danGui.name}" />
                <div class="mosaic-tile-label">
                  NGHỀ ĐAN GÙI X'TIÊNG
                  <span class="mosaic-tile-sub">Di sản quốc gia · Lồ ô tươi</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>

              <a href="#villages/det-tho-cam" class="mosaic-tile reveal">
                <img src="${detThoCam.heroImage}" alt="${detThoCam.name}" />
                <div class="mosaic-tile-label">
                  DỆT THỔ CẨM X'TIÊNG
                  <span class="mosaic-tile-sub">Di sản quốc gia · Khung cửi lưng</span>
                  <div class="mosaic-tile-rule"></div>
                </div>
              </a>
            </div>
          </div>
        </section>

        <!-- 1:1 SECTION 3: 3 EDITORIAL VALUE CARDS + BURGUNDY CTA (Exact t_07.0!) -->
        <section class="pillars-info-sec">
          <div class="container">
            <div class="pillars-3-grid">
              <article class="pillar-flat-card reveal">
                <h3>Di sản mang câu chuyện</h3>
                <p>
                  Mỗi nét văn hóa tại Sóc Bom Bo không chỉ là ký ức quá khứ — đó là câu chuyện sống động về bàn tay lao động, lòng hiếu khách và tinh thần đoàn kết truyền đời của đồng bào X'tiêng.
                </p>
              </article>

              <article class="pillar-flat-card reveal">
                <h3>Quy trình truyền thống thật</h3>
                <p>
                  Từ cối gỗ chày tay giã lúa rẫy, vỏ cây rừng Tôm cray năng ủ rượu cần đến kỹ thuật hãm âm bộ 6 chiêng bằng — chúng tôi ghi lại và tái hiện từng công đoạn qua ảnh thật và mô hình 3D tương tác.
                </p>
              </article>

              <article class="pillar-flat-card reveal">
                <h3>Khám phá văn hóa X'tiêng</h3>
                <p>
                  Đi sâu vào lịch sử, con người và không gian lễ hội của Sóc Bom Bo tại xã Bom Bo, Thành phố Đồng Nai. Mỗi trang di sản là một hành trình từ nguồn gốc, quy trình đến trải nghiệm âm thanh sống động.
                </p>
              </article>
            </div>

            <div class="pillars-cta-center reveal">
              <a href="#villages" class="btn-rect-burgundy">KHÁM PHÁ CÁC DI SẢN →</a>
            </div>
          </div>
        </section>

        <!-- 1:1 4-COLUMN ICON METRICS STRIP (t_07.0 bottom, 100% non-commercial!) -->
        <section class="metrics-strip">
          <div class="container">
            <div class="metrics-4-grid reveal">
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
                <div class="metric-cell-num">06</div>
                <div class="metric-cell-label">Di sản X'tiêng tiêu biểu</div>
              </div>
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <div class="metric-cell-num">100+ năm</div>
                <div class="metric-cell-label">Mạch nguồn lịch sử Bom Bo</div>
              </div>
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div class="metric-cell-num">1965</div>
                <div class="metric-cell-label">Dấu son Tiếng chày Bom Bo</div>
              </div>
              <div>
                <div class="metric-cell-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
                </div>
                <div class="metric-cell-num">3D &amp; ♪</div>
                <div class="metric-cell-label">Tương tác &amp; âm thanh số</div>
              </div>
            </div>
          </div>
        </section>

        <!-- INTERACTIVE THREE.JS 3D DIORAMA PREVIEW BAND RIGHT ON HOMEPAGE -->
        <section class="home-3d-sec">
          <div class="container home-3d-grid">
            <div class="reveal">
              <div class="chapter-eyebrow" style="color: var(--crimson);">TIỂU CẢNH 3D WEBGL TƯƠNG TÁC</div>
              <h2 class="display-heading-coral">Xoay Ngắm Tiểu Cảnh Sóc Bom Bo 360°</h2>
              <div class="home-3d-tabs" role="tablist">
                <button type="button" class="home-3d-tab is-active" data-home3d="det-tho-cam">Dệt thổ cẩm X'tiêng</button>
                <button type="button" class="home-3d-tab" data-home3d="dan-gui">Đan gùi X'tiêng</button>
                <button type="button" class="home-3d-tab" data-home3d="nha-dai">Nhà dài X'tiêng</button>
                <button type="button" class="home-3d-tab" data-home3d="gia-gao">Giã gạo chày tay</button>
                <button type="button" class="home-3d-tab" data-home3d="ruou-can">Rượu cần Bom Bo</button>
                <button type="button" class="home-3d-tab" data-home3d="cong-chieng">Cồng chiêng X'tiêng</button>
              </div>
              <p class="home-3d-caption" id="home3DCaption">
                Tiểu cảnh khung cửi buộc lưng truyền thống của phụ nữ X'tiêng: dải vải thổ cẩm chàm đen – đỏ – xanh lục đang dệt căng trên đôi chân, con thoi chuyển động, giá treo khăn tua rua và rổ chỉ nhuộm tự nhiên.
              </p>
              <a href="#villages/det-tho-cam" class="btn-pill-crimson" id="home3DLink">Xem chi tiết &amp; Khám phá nghề dệt →</a>
            </div>

            <div class="diorama-stage-box reveal" style="height: 390px; box-shadow: 0 12px 32px rgba(44, 33, 29, 0.08);">
              <span class="diorama-pill-3d">◈ MÔ HÌNH 3D WEBGL</span>
              <canvas id="homeDioramaCanvas" class="diorama-canvas"></canvas>
              <button type="button" class="diorama-btn-ar" id="btnHomeExpand3D" title="Phóng to tiểu cảnh 3D">
                <span>⛶</span> <span>Phóng to 3D</span>
              </button>
            </div>
          </div>
        </section>

        <!-- 1:1 EDITORIAL STORIES STRIP (00:07 top) -->
        <section class="stories-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <div class="eyebrow-center">TƯ LIỆU &amp; CÂU CHUYỆN</div>
              <h2 class="display-heading-coral">Nhịp Sống &amp; Ký Ức Sóc Bom Bo</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="stories-grid">
              ${featuredStories.map(renderStoryCard).join('')}
            </div>
          </div>
        </section>

        <!-- 1:1 "CẢM NHẬN THỰC TẾ" (Exact t_08.2 top!) -->
        <section class="testimonials-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <div class="eyebrow-center">CỘNG ĐỒNG CHIA SẺ</div>
              <h2 class="display-heading-coral">Cảm Nhận Thực Tế</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="testimonials-grid">
              ${DATA.reflections
                .map(
                  (r) => `
                <article class="testimonial-card reveal">
                  <div>
                    <div class="testimonial-stars" aria-label="5 sao">★★★★★</div>
                    <p class="testimonial-quote">“${r.quote}”</p>
                  </div>
                  <div class="testimonial-author">
                    <strong>${r.name}</strong>
                    <span>${r.role}</span>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    // Boot Interactive Three.js 3D preview on homepage with 6-pillar switcher
    let currentHome3D = 'det-tho-cam';
    const homeCanvas = document.getElementById('homeDioramaCanvas');
    const homeCaption = document.getElementById('home3DCaption');
    const homeLink = document.getElementById('home3DLink');
    const homeCaptions = {
      'det-tho-cam':
        'Tiểu cảnh khung cửi buộc lưng truyền thống của phụ nữ X\'tiêng: dải vải thổ cẩm chàm đen – đỏ – xanh lục đang dệt căng trên đôi chân, con thoi chuyển động, giá treo khăn tua rua và rổ chỉ nhuộm tự nhiên.',
      'dan-gui':
        'Tiểu cảnh nghề đan gùi ("Tanh") của người X\'tiêng: chiếc gùi hoa văn Sah hoàn chỉnh, gùi đang đan xoè nan lồ ô tươi 2 năm tuổi, gùi nhỏ Khiêu, dao xà gạc và bếp củi hong khói.',
      'nha-dai':
        'Kiến trúc nhà dài nền đất trệt (không có chân sàn) đặc trưng của người X\'tiêng vùng cao Sóc Bom Bo — mái cỏ tranh buông sát mặt đất, vòm cửa tam giác chính giữa và hàng tượng gỗ dân gian trước sân.',
      'gia-gao':
        'Tiểu cảnh nhà dài trệt mái tranh X\'tiêng cùng cối gỗ nguyên khối, hai chày tay nhịp nhàng và ánh đuốc lồ ô rực sáng giữa sân Sóc Bom Bo.',
      'ruou-can':
        'Không gian nhà dài X\'tiêng với bộ ba ché rượu cần Đ\'rắp S\'lung men nâu bóng, lá chuối rừng, cần trúc cong và bếp lửa hồng.',
      'cong-chieng':
        'Nhà mái tranh trưng bày bộ 6 chiêng bằng đồng thau ánh kim cùng dải thổ cẩm X\'tiêng và ngọn lửa lễ hội Sóc Bom Bo.'
    };

    function mountHomeDiorama(kind) {
      currentHome3D = kind;
      if (activeDiorama) {
        activeDiorama.destroy();
        activeDiorama = null;
      }
      if (homeCanvas && window.Diorama3D) {
        activeDiorama = new window.Diorama3D(homeCanvas, kind, [], null);
      }
      if (homeCaption) homeCaption.textContent = homeCaptions[kind];
      if (homeLink) {
        homeLink.setAttribute('href', `#villages/${kind}`);
        homeLink.textContent =
          kind === 'nha-dai'
            ? 'Xem chi tiết & Khám phá kiến trúc →'
            : kind === 'dan-gui'
              ? 'Xem chi tiết & Khám phá nghề đan →'
              : kind === 'det-tho-cam'
                ? 'Xem chi tiết & Khám phá nghề dệt →'
                : 'Xem chi tiết & Nghe âm thanh →';
      }
    }

    mountHomeDiorama('det-tho-cam');

    appMain.querySelectorAll('.home-3d-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const k = tab.getAttribute('data-home3d');
        appMain.querySelectorAll('.home-3d-tab').forEach((t) => t.classList.toggle('is-active', t === tab));
        mountHomeDiorama(k);
      });
    });

    document.getElementById('btnHomeExpand3D')?.addEventListener('click', () => {
      const h = DATA.heritages[currentHome3D];
      openFullscreen3D(currentHome3D, h ? `Tiểu cảnh 3D: ${h.name}` : 'Tiểu cảnh 3D Sóc Bom Bo');
    });

    bindStoryButtons();
    setupScrollReveal();
  }

  function renderStoryCard(story) {
    return `
      <article class="story-card reveal">
        <div class="story-card-media">
          <img src="${story.image}" alt="${story.title}" loading="lazy" />
        </div>
        <div class="story-card-body">
          <div class="story-meta">
            <span class="story-tag">${story.tag}</span>
            <span class="story-date">· ${story.date}</span>
          </div>
          <h3>${story.title}</h3>
          <p>${story.excerpt}</p>
          <button type="button" class="story-read-link" data-story-id="${story.id}">Đọc thêm →</button>
        </div>
      </article>
    `;
  }

  // =========================================================================
  // PAGE 2: CÂU CHUYỆN / DI SẢN (#villages) — Exact 1:1 from t_11.2 & 00:11
  // =========================================================================
  function renderVillages() {
    const items = getHeritageList();

    appMain.innerHTML = `
      <div class="view-enter">
        <!-- Blended 3-photo Collage Hero (t_11.2) -->
        <section class="villages-collage-hero">
          <div class="villages-collage-bg" aria-hidden="true">
            <img src="public/images/gia-gao.jpg" alt="" />
            <img src="public/images/cong-chieng.jpg" alt="" />
            <img src="public/images/ruou-can.jpg" alt="" />
            <img src="public/images/nha-dai-bom-bo.jpg" alt="" />
            <img src="public/images/dan-gui.jpg" alt="" />
            <img src="public/images/det-tho-cam.jpg" alt="" />
          </div>
          <div class="villages-collage-fade"></div>
          <h1 class="villages-collage-title">Câu Chuyện<br />Sóc Bom Bo</h1>
        </section>

        <!-- Warm Sand 3-Stat Bar (Exact t_11.2!) -->
        <section class="villages-stats-bar">
          <div class="container">
            <div class="villages-stats-grid">
              <div>
                <div class="vstat-num">6</div>
                <div class="vstat-label">DI SẢN X'TIÊNG</div>
              </div>
              <div>
                <div class="vstat-num">100+</div>
                <div class="vstat-label">NĂM LỊCH SỬ</div>
              </div>
              <div>
                <div class="vstat-num">∞</div>
                <div class="vstat-label">CÂU CHUYỆN</div>
              </div>
            </div>
          </div>
        </section>

        <!-- "KHÁM PHÁ / Các Di Sản Tiêu Biểu" Cards (Exact 00:11!) -->
        <section class="villages-cards-sec">
          <div class="container">
            <div class="showcase-header reveal">
              <div class="eyebrow-center">KHÁM PHÁ</div>
              <h2 class="display-heading-coral">Các Di Sản Tiêu Biểu</h2>
              <div class="tiny-rule"></div>
            </div>

            <div class="villages-3-grid">
              ${items
                .map(
                  (item) => `
                <article class="village-card reveal">
                  <a href="#villages/${item.id}" class="village-card-media">
                    <img src="${item.heroImage}" alt="${item.name}" loading="lazy" />
                    <h3 class="village-card-img-title">${item.name}</h3>
                  </a>
                  <div class="village-card-body">
                    <p class="village-card-tagline">${item.subtitle}</p>
                    <p class="village-card-desc">${item.shortDesc}</p>
                    <div class="village-card-meta">
                      <span>📍 ${item.location}</span>
                      <span>✦ ${item.eraTag}</span>
                    </div>
                    <a href="#villages/${item.id}" class="village-card-cta">KHÁM PHÁ →</a>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    setupScrollReveal();
  }

  // =========================================================================
  // PAGE 3: HERITAGE DETAIL (#villages/:id) — Exact 1:1 from t_12.5..t_24.5!
  // =========================================================================
  function renderDetail(id) {
    const item = DATA.heritages[id] || DATA.heritages['gia-gao'];
    const others = getHeritageList().filter((h) => h.id !== item.id);
    const firstHs = item.dioramaHotspots[0];

    appMain.innerHTML = `
      <div class="view-enter">
        <!-- Exact Floating Top-Left Pill from t_12.5, t_16.0, t_22.0 -->
        <a href="#villages" class="floating-back-pill">← Di Sản</a>

        <!-- SPLIT HERO: Left Clean Cream Title + Right Stacked Crimson Photo+3D Panel (t_22.0!) -->
        <section class="detail-split-hero">
          <div class="container detail-split-grid">
            <div>
              <div class="detail-left-eyebrow">${item.badge}</div>
              <h1 class="detail-left-title">${item.name}</h1>
              <p class="detail-left-sub">${item.subtitle}</p>
              <div class="tiny-rule tiny-rule--left"></div>
              <div class="detail-left-quick">
                <a href="#soundLabAnchor" class="btn-rect-burgundy" id="btnJumpLab">
                  ${
                    item.id === 'cong-chieng'
                      ? '♪ Thử gõ bộ 6 chiêng bằng'
                      : item.id === 'gia-gao'
                        ? '♪ Nghe nhịp chày Bom Bo'
                        : item.id === 'nha-dai'
                          ? '✦ Khám phá cấu trúc nhà dài trệt'
                          : item.id === 'dan-gui'
                            ? '✦ Khám phá bí quyết đan lồ ô tươi'
                            : item.id === 'det-tho-cam'
                              ? '✦ Khám phá kỹ nghệ khung cửi lưng'
                              : '✦ Khám phá nghi thức mời cần'
                  }
                </a>
              </div>
            </div>

            <!-- Exact Stacked Crimson Panel: Real Photo Top + Interactive 3D Box Bottom (t_22.0) -->
            <div class="detail-crimson-panel">
              <div class="detail-media-box">
                <img src="${item.heroImage}" alt="${item.name}" />
              </div>
              <div class="detail-media-credit">Nguồn ảnh tư liệu: ${item.heroCaption}</div>

              <div class="diorama-stage-box">
                <span class="diorama-pill-3d">◈ MÔ HÌNH 3D</span>
                <canvas id="detailDioramaCanvas" class="diorama-canvas"></canvas>

                <!-- Green-ringed interactive 3D hotspot dots matching t_22.0 -->
                <div class="diorama-hotspots">
                  ${item.dioramaHotspots
                    .map(
                      (h, idx) => `
                    <button type="button" class="hotspot-dot ${idx === 0 ? 'is-selected' : ''}" data-hotspot="${h.id}" title="${h.title}">${h.label}</button>
                  `
                    )
                    .join('')}
                </div>

                <!-- Floating Info Tooltip Card (matches 00:14 & 00:23) -->
                <div class="hotspot-tooltip">
                  <h5 id="hsTitle">${firstHs.title}</h5>
                  <p id="hsDesc">${firstHs.desc}</p>
                </div>

                <!-- Green Fullscreen 3D Expand Pill (matches bottom-right green AR pill in t_22.0) -->
                <button type="button" class="diorama-btn-ar" id="btn3DExpand" title="Mở tiểu cảnh 3D toàn màn hình">
                  <span>⛶</span> <span>Phóng to 3D</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- 4-COLUMN SAND SPEC STRIP (Exact t_12.5 & t_16.0) -->
        <section class="detail-spec-strip">
          <div class="container">
            <div class="detail-spec-grid">
              ${item.specs
                .map(
                  (s) => `
                <div>
                  <div class="detail-spec-val">${s.value}</div>
                  <div class="detail-spec-lbl">${s.label}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- CHAPTER 1: "1 · GIỚI THIỆU CHUNG" WITH DROP CAP (Exact t_16.0!) -->
        <section class="detail-intro-sec">
          <div class="container">
            <div class="editorial-col reveal">
              <div class="chapter-eyebrow">1 · GIỚI THIỆU CHUNG</div>
              <h2 class="display-heading-coral">Đôi Nét Về Di Sản</h2>
              <div class="tiny-rule tiny-rule--left"></div>

              <div class="chapter-body">
                ${item.introParagraphs
                  .map((p, idx) => `<p class="${idx === 0 ? 'dropcap-para' : ''}">${p}</p>`)
                  .join('')}
              </div>
            </div>

            <!-- Interactive Web Audio / Ritual Lab -->
            <div id="soundLabAnchor" class="sound-lab-box reveal">
              ${renderSoundLab(item)}
            </div>
          </div>
        </section>

        <!-- CHAPTER 2: "2 · LỊCH SỬ HÌNH THÀNH VÀ PHÁT TRIỂN" ON #EFE5D3 (Exact t_24.5!) -->
        <section class="detail-history-sec">
          <div class="container">
            <div class="editorial-col reveal">
              <div class="chapter-eyebrow">2 · LỊCH SỬ HÌNH THÀNH VÀ PHÁT TRIỂN</div>
              <h2 class="display-heading-coral">Hành Trình Qua Thời Gian</h2>
              <div class="tiny-rule tiny-rule--left"></div>

              <div class="timeline-list">
                ${item.timeline
                  .map(
                    (t) => `
                  <div class="timeline-item reveal">
                    <span class="timeline-dot" aria-hidden="true"></span>
                    <h3 class="timeline-era">${t.era}</h3>
                    <p class="timeline-text">${t.text}</p>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- CHAPTER 3: ALTERNATING NUMBERED STEPS (Exact t_17.2!) -->
        <section class="detail-steps-sec">
          <div class="container">
            <div class="editorial-col reveal" style="max-width: 960px;">
              <div class="chapter-eyebrow">3 · NGHỆ THUẬT &amp; KỸ NĂNG BẢN ĐỊA</div>
              <h2 class="display-heading-coral">Quy Trình Thực Hành Truyền Thống</h2>
              <div class="tiny-rule tiny-rule--left"></div>
            </div>

            <div class="steps-stack">
              ${item.steps
                .map(
                  (st, idx) => `
                <article class="step-row ${idx % 2 === 1 ? 'step-row--rev' : ''} reveal">
                  <div class="step-media">
                    <span class="step-badge">${st.num}</span>
                    <img src="${st.image}" alt="${st.title}" loading="lazy" />
                  </div>
                  <div class="step-content">
                    <div class="step-label">${st.label}</div>
                    <h3 class="step-title">${st.title}</h3>
                    <p class="step-desc">${st.desc}</p>
                    <p class="step-note">${st.note}</p>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- BOTTOM CRIMSON BANNER "Tìm Hiểu Các Di Sản Khác" (00:25) -->
        <section class="other-villages-band">
          <div class="container">
            <h2 class="display-heading-white">Tìm Hiểu Các Di Sản Khác</h2>
            <p>Tiếp tục khám phá trọn vẹn bản sắc văn hóa dân tộc X'tiêng tại Sóc Bom Bo, Thành phố Đồng Nai.</p>

            <div class="other-row">
              ${others
                .map(
                  (o) => `
                <a href="#villages/${o.id}" class="other-card">
                  <img src="${o.heroImage}" alt="${o.name}" loading="lazy" />
                  <div>
                    <strong>${o.name}</strong>
                    <span>${o.subtitle}</span>
                  </div>
                </a>
              `
                )
                .join('')}
            </div>

            <a href="#villages" class="btn-pill-white">Xem Tất Cả Di Sản →</a>
          </div>
        </section>
      </div>
    `;

    // Smooth jump to sound lab
    document.getElementById('btnJumpLab')?.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('soundLabAnchor')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Boot 3D Diorama with live projected green hotspots
    const canvas = document.getElementById('detailDioramaCanvas');
    const hsButtons = Array.from(document.querySelectorAll('.hotspot-dot'));
    const hsTitle = document.getElementById('hsTitle');
    const hsDesc = document.getElementById('hsDesc');

    if (canvas && window.Diorama3D) {
      activeDiorama = new window.Diorama3D(canvas, item.id, item.dioramaHotspots, (projected) => {
        projected.forEach((p) => {
          const btn = hsButtons.find((b) => b.getAttribute('data-hotspot') === p.id);
          if (btn) {
            btn.style.left = `${p.x}px`;
            btn.style.top = `${p.y}px`;
            btn.style.opacity = p.z < -1.5 ? '0.45' : '1';
          }
        });
      });

      document.getElementById('btn3DExpand')?.addEventListener('click', () => {
        openFullscreen3D(item.id, `Tiểu cảnh 3D: ${item.name}`);
      });
    }

    hsButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const hid = btn.getAttribute('data-hotspot');
        const found = item.dioramaHotspots.find((h) => h.id === hid);
        if (!found) return;
        hsButtons.forEach((b) => b.classList.toggle('is-selected', b === btn));
        hsTitle.textContent = found.title;
        hsDesc.textContent = found.desc;
        if (activeDiorama && activeDiorama.focusHotspot) {
          activeDiorama.focusHotspot(hid);
        }
      });
    });

    bindSoundLab(item);
    setupScrollReveal();
  }

  function renderSoundLab(item) {
    if (item.soundLab.type === 'gong') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
          <button type="button" class="btn-pill-crimson" id="btnPlayEnsemble">▶ Hòa tấu Mừng Lúa Mới</button>
        </div>
        <div class="gong-rack">
          ${AUDIO.GONG_SCALE.map(
            (g, i) => `
            <button type="button" class="gong-pad" data-gong-idx="${i}">
              <span class="gong-disc" style="width:${Math.round(g.size * 0.85)}px; height:${Math.round(g.size * 0.85)}px;"></span>
              <span class="gong-name">${g.name}</span>
              <span class="gong-note">${g.note}</span>
            </button>
          `
          ).join('')}
        </div>
      `;
    }

    if (item.soundLab.type === 'pestle') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
          <button type="button" class="btn-pill-crimson" id="btnPlayRhythm">▶ Nghe nhịp "Cắc Cùm Cum"</button>
        </div>
        <div class="rhythm-stage">
          <button type="button" class="pestle-pad" data-pestle="cac">
            <span class="pestle-word">“Cắc”</span>
            <span class="pestle-hint">Chày gõ thành cối tạo tiếng giòn báo nhịp</span>
          </button>
          <button type="button" class="pestle-pad" data-pestle="cum">
            <span class="pestle-word">“Cùm”</span>
            <span class="pestle-hint">Cú giã sâu chắc của chày thứ nhất vào lòng cối</span>
          </button>
          <button type="button" class="pestle-pad" data-pestle="cum2">
            <span class="pestle-word">“Cum”</span>
            <span class="pestle-hint">Nhịp đáp tiếp nối từ chày thứ hai giữ đều vòng xoay</span>
          </button>
        </div>
      `;
    }

    if (item.soundLab.type === 'architecture') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
        </div>
        <div class="ritual-tabs">
          <button type="button" class="ritual-tab-btn is-active" data-arch="0"><small>Đặc trưng 01</small><strong>Nhà thấp sát đất, không chân</strong></button>
          <button type="button" class="ritual-tab-btn" data-arch="1"><small>Đặc trưng 02</small><strong>Mái tranh dày buông thấp</strong></button>
          <button type="button" class="ritual-tab-btn" data-arch="2"><small>Đặc trưng 03</small><strong>Vòm cửa chữ A chính giữa</strong></button>
          <button type="button" class="ritual-tab-btn" data-arch="3"><small>Đặc trưng 04</small><strong>Dãy bếp lửa đại gia đình</strong></button>
        </div>
        <div class="ritual-detail-box" id="archDetailPanel">
          Người X'tiêng nhánh Bù Lơ ở vùng cao đồi đất đỏ bazan Sóc Bom Bo dựng nhà trực tiếp trên nền đất đầm chặt, hoàn toàn không làm chân sàn cao như vùng trũng — giúp giữ ấm về đêm, tránh gió lùa dưới gầm và kết nối thẳng ra sân giã gạo.
        </div>
      `;
    }

    if (item.soundLab.type === 'basketry') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
        </div>
        <div class="ritual-tabs">
          <button type="button" class="ritual-tab-btn is-active" data-basket="0"><small>Tri thức 01</small><strong>Đan lồ ô tươi 2 năm tuổi</strong></button>
          <button type="button" class="ritual-tab-btn" data-basket="1"><small>Tri thức 02</small><strong>Gùi Sah &amp; gùi lớn Xá</strong></button>
          <button type="button" class="ritual-tab-btn" data-basket="2"><small>Tri thức 03</small><strong>Gùi nhỏ Khiêu đeo bụng</strong></button>
          <button type="button" class="ritual-tab-btn" data-basket="3"><small>Tri thức 04</small><strong>Nhuộm nan &amp; hong khói bếp</strong></button>
        </div>
        <div class="ritual-detail-box" id="basketDetailPanel">
          Khác với lối phơi khô tre nứa trước khi đan, nghệ nhân X'tiêng chọn cây lồ ô thẳng khoảng 2 năm tuổi, cạo vỏ, chuốt nan trơn nhẵn và đan ngay lúc còn tươi để sợi nan dẻo dai, bẻ góc đáy vuông không gãy và không bị co ngót về sau.
        </div>
      `;
    }

    if (item.soundLab.type === 'weaving') {
      return `
        <div class="sound-lab-top">
          <div>
            <h3>${item.soundLab.title}</h3>
            <p>${item.soundLab.desc}</p>
          </div>
        </div>
        <div class="ritual-tabs">
          <button type="button" class="ritual-tab-btn is-active" data-weave="0"><small>Kỹ nghệ 01</small><strong>Khung cửi buộc lưng</strong></button>
          <button type="button" class="ritual-tab-btn" data-weave="1"><small>Kỹ nghệ 02</small><strong>Nhuộm màu tự nhiên từ rừng</strong></button>
          <button type="button" class="ritual-tab-btn" data-weave="2"><small>Kỹ nghệ 03</small><strong>Hoa văn kỷ hà X'tiêng</strong></button>
          <button type="button" class="ritual-tab-btn" data-weave="3"><small>Kỹ nghệ 04</small><strong>Trang phục &amp; bản sắc</strong></button>
        </div>
        <div class="ritual-detail-box" id="weaveDetailPanel">
          Người phụ nữ X'tiêng buộc một đầu khung cửi vào eo lưng, đầu kia tì căng bằng đôi bàn chân trần — giúp chủ động điều chỉnh sức căng từng hàng sợi dọc mà không cần đến khung gỗ cố định cồng kềnh.
        </div>
      `;
    }

    return `
      <div class="sound-lab-top">
        <div>
          <h3>${item.soundLab.title}</h3>
          <p>${item.soundLab.desc}</p>
        </div>
      </div>
      <div class="ritual-tabs">
        <button type="button" class="ritual-tab-btn is-active" data-ritual="0"><small>Nghi thức 01</small><strong>Khai ché &amp; khấn Yàng</strong></button>
        <button type="button" class="ritual-tab-btn" data-ritual="1"><small>Nghi thức 02</small><strong>Châm nước suối &amp; cang</strong></button>
        <button type="button" class="ritual-tab-btn" data-ritual="2"><small>Nghi thức 03</small><strong>Trao cần trọng khách</strong></button>
        <button type="button" class="ritual-tab-btn" data-ritual="3"><small>Nghi thức 04</small><strong>Vòng tròn bình đẳng</strong></button>
      </div>
      <div class="ritual-detail-box" id="ritualDetailPanel">
        Già làng hoặc chủ nhà long trọng tháo lớp lá bịt, khấn cảm tạ thần linh (Yàng) đã ban cho mùa lúa rẫy bội thu, cầu chúc sức khỏe và bình an cho buôn sóc cùng các vị khách quý.
      </div>
    `;
  }

  function bindSoundLab(item) {
    if (item.soundLab.type === 'gong') {
      const pads = Array.from(document.querySelectorAll('.gong-pad'));
      const flash = (idx) => {
        const p = pads[idx];
        if (p) {
          p.classList.add('is-ringing');
          setTimeout(() => p.classList.remove('is-ringing'), 250);
        }
        if (activeDiorama && activeDiorama.triggerGongShake) {
          activeDiorama.triggerGongShake(idx);
        }
      };
      pads.forEach((p) => {
        p.addEventListener('click', () => {
          const i = Number(p.getAttribute('data-gong-idx'));
          AUDIO.playGong(i, false);
          flash(i);
        });
      });
      const btn = document.getElementById('btnPlayEnsemble');
      if (btn) {
        btn.addEventListener('click', () => {
          btn.textContent = '♪ Đang hòa tấu...';
          btn.disabled = true;
          AUDIO.playGongEnsemble(flash, () => {
            btn.textContent = '▶ Hòa tấu Mừng Lúa Mới';
            btn.disabled = false;
          });
        });
      }
    } else if (item.soundLab.type === 'pestle') {
      const pads = Array.from(document.querySelectorAll('.pestle-pad'));
      const flash = (kind) => {
        const p = pads.find((el) => el.getAttribute('data-pestle') === kind);
        if (!p) return;
        p.classList.add('is-hit');
        setTimeout(() => p.classList.remove('is-hit'), 170);
      };
      pads.forEach((p) => {
        p.addEventListener('click', () => {
          const k = p.getAttribute('data-pestle');
          AUDIO.playPestle(k);
          flash(k);
        });
      });
      const btn = document.getElementById('btnPlayRhythm');
      if (btn) {
        btn.addEventListener('click', () => {
          btn.textContent = '♪ Đang giữ nhịp...';
          btn.disabled = true;
          AUDIO.playBomBoRhythm(flash, () => {
            btn.textContent = '▶ Nghe nhịp "Cắc Cùm Cum"';
            btn.disabled = false;
          });
        });
      }
    } else if (item.soundLab.type === 'architecture') {
      const archTexts = [
        'Người X\'tiêng nhánh Bù Lơ ở vùng cao đồi đất đỏ bazan Sóc Bom Bo dựng nhà trực tiếp trên nền đất đầm chặt, hoàn toàn không làm chân sàn cao như vùng trũng — giúp giữ ấm về đêm, tránh gió lùa dưới gầm và kết nối thẳng ra sân giã gạo.',
        'Hai triền mái lợp cỏ tranh và lá mây rừng đổ dốc dài gần chạm mặt đất (chỉ cách nền đất khoảng một tầm khom lưng), tạo lớp áo cách nhiệt tự nhiên mát rượi giữa trưa nắng và chắn mưa dông đại ngàn.',
        'Ngay tâm mặt mái trước nhô ra vòm hiên hình tam giác có diềm cỏ tranh rủ đặc trưng, mở lối cửa chính sát mặt đất dẫn thẳng vào không gian tiếp khách, nơi trưng bày hàng ché cổ và bộ chiêng quý.',
        'Bên trong nhà dài không ngăn vách kín mà trải dọc theo lối đi chung; mỗi hộ gia đình hạt nhân chăm giữ một bếp lửa riêng có giàn gác hong lúa rẫy, cùng quây quần đầm ấm dưới một mái nhà.'
      ];
      const panel = document.getElementById('archDetailPanel');
      const btns = document.querySelectorAll('[data-arch]');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-arch'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = archTexts[idx];
        });
      });
    } else if (item.soundLab.type === 'basketry') {
      const basketTexts = [
        'Khác với lối phơi khô tre nứa trước khi đan, nghệ nhân X\'tiêng chọn cây lồ ô thẳng khoảng 2 năm tuổi, cạo vỏ, chuốt nan trơn nhẵn và đan ngay lúc còn tươi để sợi nan dẻo dai, bẻ góc đáy vuông không gãy và không bị co ngót về sau.',
        'Trong đời sống X\'tiêng, "Sah" là chiếc gùi đeo vai thông dụng hằng ngày có điểm hoa văn tinh tế; còn "Xá" là loại gùi khổ lớn chắc khỏe chuyên dùng để gùi lúa từ chòi rẫy về kho sau mùa thu hoạch.',
        '"Khiêu" là chiếc gùi nhỏ xinh thiết kế đeo ngay trước bụng trong mùa lúa chín: khi bàn tay tuốt từng bông lúa rẫy trên nương, hạt lúa rơi thẳng vào Khiêu trước khi trút đầy sang gùi Xá lớn.',
        'Để tạo hoa văn đen – đỏ bền màu, nghệ nhân ngâm nan với bùn non, lá và vỏ cây rừng. Gùi đan xong được treo trên gác bếp củi nhà dài cho khói hun vàng óng, vừa rút ẩm đều vừa chống mối mọt hàng chục năm.'
      ];
      const panel = document.getElementById('basketDetailPanel');
      const btns = document.querySelectorAll('[data-basket]');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-basket'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = basketTexts[idx];
        });
      });
    } else if (item.soundLab.type === 'weaving') {
      const weaveTexts = [
        'Người phụ nữ X\'tiêng buộc một đầu khung cửi vào eo lưng, đầu kia tì căng bằng đôi bàn chân trần — giúp chủ động điều chỉnh sức căng từng hàng sợi dọc mà không cần đến khung gỗ cố định cồng kềnh.',
        'Bảng màu truyền thống lấy hoàn toàn từ thảo mộc núi rừng: lá chàm và bùn non tạo màu đen sâu, vỏ cây rừng cho sắc đỏ ấm, cùng các loại lá, củ tạo màu xanh lục và vàng tươi bền chắc.',
        'Không cần phác thảo trước trên giấy, nghệ nhân dùng que tre nhấc từng nhóm sợi dọc để dệt nổi họa tiết hình thoi, đường zích-zắc, sóng nước, cây lá và biểu tượng núi rừng đầy sinh động.',
        'Những tấm thổ cẩm dệt tay trở thành váy quấn dài, áo chui đầu, khố và khăn choàng tua rua đỏ – đen trong lễ hội Mừng Lúa Mới, cưới hỏi và đội diễn tấu cồng chiêng Sóc Bom Bo.'
      ];
      const panel = document.getElementById('weaveDetailPanel');
      const btns = document.querySelectorAll('[data-weave]');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-weave'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = weaveTexts[idx];
        });
      });
    } else {
      const texts = [
        'Già làng hoặc chủ nhà long trọng tháo lớp lá bịt, khấn cảm tạ thần linh (Yàng) đã ban cho mùa lúa rẫy bội thu, cầu chúc sức khỏe và bình an cho buôn sóc cùng các vị khách quý.',
        'Nước suối tinh khiết được rót đầy ché và để ngấm khoảng 15–20 phút cho men nếp hòa quyện. Người điều hành cầm chiếc sừng trâu hoặc ống tre đong nước (cang) giữ mức nước luôn đầy miệng ché.',
        'Theo lệ hiếu khách của người X\'tiêng, già làng nếm ngụm đầu kiểm tra vị ngon rồi trân trọng trao cần trúc cho vị khách quý nhất hoặc người cao tuổi nhất trong vòng quây quần.',
        'Mọi người uống lần lượt theo thứ tự, không phân biệt sang hèn. Khi rút cần trao lại cho người kế tiếp, ai nấy đều gửi nhau lời chúc ấm áp giữa tiếng cười và tiếng chiêng rộn rã.'
      ];
      const panel = document.getElementById('ritualDetailPanel');
      const btns = document.querySelectorAll('.ritual-tab-btn');
      btns.forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.getAttribute('data-ritual'));
          btns.forEach((x) => x.classList.toggle('is-active', x === b));
          if (panel) panel.textContent = texts[idx];
        });
      });
    }
  }

  // =========================================================================
  // PAGE 4: VỀ CHÚNG TÔI (#gioi-thieu) — Exact 1:1 from 00:08, t_09.2, t_10.2!
  // =========================================================================
  function renderAbout() {
    appMain.innerHTML = `
      <div class="view-enter">
        <!-- Deep Crimson Hero + Right Hairline Stat Table (00:08) -->
        <section class="about-hero-crimson">
          <div class="container about-hero-grid">
            <div>
              <div class="about-eyebrow">— VỀ CHÚNG TÔI</div>
              <h1 class="display-heading-white">Nghề Xưa Nét Mới<br />Sóc Bom Bo</h1>
              <p class="about-hero-desc">
                Không gian giới thiệu di sản văn hóa dân tộc X'tiêng tại thôn Bom Bo, xã Bom Bo, Thành phố Đồng Nai (trước đây thuộc huyện Bù Đăng, tỉnh Bình Phước) — kết hợp tư liệu ảnh thực tế, mô hình 3D xoay tương tác và âm thanh truyền thống để đưa văn hóa bản địa đến gần hơn với cộng đồng hoàn toàn phi thương mại.
              </p>
            </div>

            <div class="about-stat-table">
              <div class="about-stat-row">
                <div class="about-stat-val">6</div>
                <div class="about-stat-lbl">DI SẢN X'TIÊNG</div>
              </div>
              <div class="about-stat-row">
                <div class="about-stat-val">100+</div>
                <div class="about-stat-lbl">NĂM LỊCH SỬ</div>
              </div>
              <div class="about-stat-row">
                <div class="about-stat-val">3D · ♪</div>
                <div class="about-stat-lbl">TƯƠNG TÁC SỐ</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Mission Split on Cream (t_09.2 top) -->
        <section class="about-mission-sec">
          <div class="container about-mission-grid reveal">
            <div class="about-mission-img">
              <img src="public/images/soc-bom-bo-village.jpg" alt="Khu bảo tồn văn hóa dân tộc S'tiêng Sóc Bom Bo" />
            </div>
            <div class="about-mission-body">
              <div class="chapter-eyebrow">SỨ MỆNH BẢO TỒN</div>
              <h2 class="display-heading-coral">Gìn Giữ Hồn Xưa Trong Nhịp Sống Mới</h2>
              <p>
                Sóc Bom Bo không chỉ nổi tiếng qua khúc ca lịch sử "Tiếng chày trên Sóc Bom Bo" mà còn là nơi lưu giữ những giá trị văn hóa bản địa quý báu: nghề dệt thổ cẩm khung cửi lưng, nghề đan gùi lồ ô tươi, kiến trúc nhà dài nền đất trệt không chân sàn, nghề giã gạo chày tay, nghệ thuật ủ rượu cần men lá Đ'rắp S'lung và không gian diễn tấu bộ 6 chiêng bằng.
              </p>
              <p>
                Trang web tái hiện các di sản này theo phong cách kể chuyện trực quan, gần gũi và hấp dẫn với nhịp sống đương đại — hoàn toàn chỉ phục vụ mục đích giới thiệu, học tập và lan tỏa văn hóa.
              </p>
            </div>
          </div>
        </section>

        <!-- Exact Edge-to-Edge 5-Photo Strip (t_09.2 middle!) -->
        <section class="about-5strip" aria-label="Hình ảnh tư liệu Sóc Bom Bo">
          <figure class="about-5strip-tile">
            <img src="public/images/gia-gao.jpg" alt="Giã gạo chày tay" loading="lazy" />
            <figcaption>Giã gạo chày tay</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/ruou-can.jpg" alt="Rượu cần Bom Bo" loading="lazy" />
            <figcaption>Rượu cần Đ'rắp S'lung</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/cong-chieng.jpg" alt="Cồng chiêng X'tiêng" loading="lazy" />
            <figcaption>Cồng chiêng X'tiêng</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/nha-dai-bom-bo.jpg" alt="Nhà dài X'tiêng Sóc Bom Bo" loading="lazy" />
            <figcaption>Nhà dài trệt X'tiêng</figcaption>
          </figure>
          <figure class="about-5strip-tile">
            <img src="public/images/dan-gui.jpg" alt="Nghề đan gùi X'tiêng" loading="lazy" />
            <figcaption>Nghề đan gùi X'tiêng</figcaption>
          </figure>
        </section>

        <!-- Exact Horizontal Numbered Core Values Rows on Crimson (t_09.2 & t_10.2!) -->
        <section class="core-values-crimson">
          <div class="container">
            <div class="cv-eyebrow">CORE VALUES</div>
            <h2 class="display-heading-white">Giá Trị Cốt Lõi</h2>

            <div class="cv-list">
              ${DATA.coreValues
                .map(
                  (v) => `
                <article class="cv-row reveal">
                  <div class="cv-num">${v.num}</div>
                  <div class="cv-icon" aria-hidden="true">${iconSvg(v.icon)}</div>
                  <div>
                    <div class="cv-head">
                      <strong>${v.en}</strong>
                      <span>${v.vi}</span>
                    </div>
                    <p class="cv-desc">${v.desc}</p>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- Exact Cream Closing Quote + Dark Burgundy Button (00:10) -->
        <section class="about-closing-band">
          <div class="container reveal">
            <p class="about-closing-text">
              “Mở ra một cánh cửa mới để thế hệ hôm nay chạm gần hơn vào tiếng chày, hương rượu cần và thanh âm cồng chiêng của đồng bào X'tiêng Sóc Bom Bo trong thời đại công nghệ số.”
            </p>
            <a href="#villages" class="btn-rect-burgundy">KHÁM PHÁ CÁC DI SẢN →</a>
          </div>
        </section>
      </div>
    `;

    setupScrollReveal();
  }

  // =========================================================================
  // PAGE 5: TƯ LIỆU / BÀI VIẾT (#bai-viet)
  // =========================================================================
  function renderArticles() {
    const cats = [
      { id: 'all', label: 'Tất cả tư liệu' },
      { id: 'det-tho-cam', label: 'Dệt thổ cẩm X\'tiêng' },
      { id: 'dan-gui', label: 'Đan gùi X\'tiêng' },
      { id: 'nha-dai', label: 'Nhà dài X\'tiêng' },
      { id: 'gia-gao', label: 'Giã gạo chày tay' },
      { id: 'ruou-can', label: 'Rượu cần Bom Bo' },
      { id: 'cong-chieng', label: 'Cồng chiêng X\'tiêng' }
    ];
    const list =
      activeStoryCat === 'all'
        ? DATA.stories
        : DATA.stories.filter((s) => s.category === activeStoryCat || s.category === 'all');

    appMain.innerHTML = `
      <div class="view-enter">
        <section class="stories-sec" style="padding-top: 56px; min-height: 70vh;">
          <div class="container">
            <div class="eyebrow-center" style="text-align:left;">TẠP CHÍ &amp; TƯ LIỆU DI SẢN</div>
            <h1 class="display-heading-coral">Câu Chuyện Văn Hóa Sóc Bom Bo</h1>
            <div class="tiny-rule tiny-rule--left"></div>

            <div class="filter-pills">
              ${cats
                .map(
                  (c) => `
                <button type="button" class="filter-pill ${activeStoryCat === c.id ? 'is-active' : ''}" data-cat="${c.id}">
                  ${c.label}
                </button>
              `
                )
                .join('')}
            </div>

            <div class="stories-grid">
              ${list.map(renderStoryCard).join('')}
            </div>
          </div>
        </section>
      </div>
    `;

    appMain.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStoryCat = btn.getAttribute('data-cat');
        renderArticles();
      });
    });

    bindStoryButtons();
    setupScrollReveal();
  }

  // =========================================================================
  // MODAL READER
  // =========================================================================
  function bindStoryButtons() {
    appMain.querySelectorAll('[data-story-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-story-id');
        const story = DATA.stories.find((s) => s.id === sid);
        if (!story) return;

        storyModalBody.innerHTML = `
          <img src="${story.image}" alt="${story.title}" class="modal-story-cover" />
          <div class="modal-story-body">
            <div class="story-meta">
              <span class="story-tag">${story.tag}</span>
              <span class="story-date">· ${story.date}</span>
            </div>
            <h2 id="storyModalTitle">${story.title}</h2>
            <div class="modal-story-highlight">${story.quote}</div>
            ${story.content.map((p) => `<p>${p}</p>`).join('')}
          </div>
        `;
        storyModal.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });
  }

  function closeStoryModal() {
    storyModal.hidden = true;
    document.body.style.overflow = '';
  }

  function openFullscreen3D(type, title) {
    if (!dioramaModal || !modal3DCanvas || !window.Diorama3D) return;
    if (modal3DTitle) modal3DTitle.textContent = title;
    dioramaModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (modalDiorama) {
      modalDiorama.destroy();
      modalDiorama = null;
    }
    requestAnimationFrame(() => {
      modalDiorama = new window.Diorama3D(modal3DCanvas, type, [], null);
    });
  }

  function closeFullscreen3D() {
    if (!dioramaModal) return;
    dioramaModal.hidden = true;
    document.body.style.overflow = '';
    if (modalDiorama) {
      modalDiorama.destroy();
      modalDiorama = null;
    }
  }

  storyModalClose.addEventListener('click', closeStoryModal);
  storyModal.addEventListener('click', (e) => {
    if (e.target === storyModal) closeStoryModal();
  });

  dioramaModalClose?.addEventListener('click', closeFullscreen3D);
  dioramaModal?.addEventListener('click', (e) => {
    if (e.target === dioramaModal) closeFullscreen3D();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !storyModal.hidden) closeStoryModal();
    if (e.key === 'Escape' && dioramaModal && !dioramaModal.hidden) closeFullscreen3D();
    if (location.hash === '#villages/cong-chieng' && e.key >= '1' && e.key <= '6') {
      const idx = Number(e.key) - 1;
      AUDIO.playGong(idx, false);
      const pad = document.querySelector(`.gong-pad[data-gong-idx="${idx}"]`);
      if (pad) {
        pad.classList.add('is-ringing');
        setTimeout(() => pad.classList.remove('is-ringing'), 250);
      }
    }
  });

  // =========================================================================
  // ROUTER (supports both new 1:1 #villages/* and legacy #di-san/* hashes)
  // =========================================================================
  function route() {
    cleanupView();
    closeMobileDrawer();

    const raw = (location.hash || '#home').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    const head = parts[0] || 'home';

    if ((head === 'villages' || head === 'di-san') && parts[1]) {
      updateNavState('villages');
      renderDetail(parts[1]);
    } else if (head === 'villages' || head === 'di-san') {
      updateNavState('villages');
      renderVillages();
    } else if (head === 'gioi-thieu' || head === 've-bom-bo') {
      updateNavState('gioi-thieu');
      renderAbout();
    } else if (head === 'bai-viet' || head === 'cau-chuyen') {
      updateNavState('bai-viet');
      renderArticles();
    } else {
      updateNavState('home');
      renderHome();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  mobileMenuBtn.addEventListener('click', () => {
    const open = mobileDrawer.hidden;
    mobileDrawer.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  });

  window.addEventListener('hashchange', route);
  route();
})();
