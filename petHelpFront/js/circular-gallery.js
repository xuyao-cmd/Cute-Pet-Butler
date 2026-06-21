/**
 * 环形画廊 - 基于Three.js的3D功能亮点展示
 * 支持拖拽、滚轮、键盘和触摸滑动
 */
(function () {
  'use strict';

  // ========== 环形画廊类 ==========
  class CircularGallery {
    constructor(container, options = {}) {
      this.container = container;
      this.items = options.items || [];
      this.bend = options.bend ?? 3;
      this.scrollSpeed = options.scrollSpeed ?? 1.5;
      this.scrollEase = options.scrollEase ?? 0.06;

      this.scroll = { current: 0, target: 0, last: 0, position: 0 };
      this.isDown = false;
      this.startX = 0;
      this.raf = null;
      this.medias = [];
      this.textures = [];
      this.group = null;
      this.spacing = 0;
      this.totalWidth = 0;
      this._resizeTimer = null;
      this._hovering = false;
      this._autoScrollSpeed = 0.012; // 自动向右缓慢滑行的速度

      this.init();
    }

    init() {
      this.container.style.position = 'relative';
      this.container.style.overflow = 'hidden';
      this.container.style.cursor = 'grab';
      this.container.setAttribute('tabindex', '0');
      this.container.setAttribute('aria-label', '环形功能画廊，可拖拽或使用左右方向键浏览');

      this.setupCamera();
      this.setupRenderer();
      this.setupScene();
      this.createTextures();
      this.createMedias();
      this.addEventListeners();
      this.animate();
    }

    // ---------- Three.js 初始化 ----------
    setupRenderer() {
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.domElement.style.display = 'block';
      this.renderer.domElement.style.width = '100%';
      this.renderer.domElement.style.height = '100%';
      this.container.appendChild(this.renderer.domElement);
      this.onResize();
    }

    setupCamera() {
      this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      this.camera.position.set(0, 0, 15);
      this.camera.lookAt(0, 0, 0);
    }

    setupScene() {
      this.scene = new THREE.Scene();
      this.group = new THREE.Group();
      this.scene.add(this.group);
    }

    // ---------- 画布纹理生成 ----------
    createTextures() {
      this.textures = this.items.map(item => this.generateTexture(item));
    }

    generateTexture(item) {
      const W = 440;
      const H = 360;
      const R = 24;

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // 圆角裁剪
      this._roundRect(ctx, 0, 0, W, H, R);
      ctx.save();
      ctx.clip();

      // 背景渐变 - 根据索引使用不同色调
      const gradients = [
        ['#667eea', '#764ba2'], ['#f093fb', '#f5576c'],
        ['#4facfe', '#00f2fe'], ['#43e97b', '#38f9d7'],
        ['#fa709a', '#fee140'], ['#a18cd1', '#fbc2eb'],
        ['#fccb90', '#d57eeb'], ['#e0c3fc', '#8ec5fc'],
      ];
      const idx = this.items.indexOf(item) % gradients.length;
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, gradients[idx][0]);
      grad.addColorStop(1, gradients[idx][1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 装饰光斑
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.beginPath();
      ctx.arc(W * 0.8, H * 0.18, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W * 0.15, H * 0.72, 90, 0, Math.PI * 2);
      ctx.fill();

      // Emoji 大图标
      ctx.restore();
      ctx.save();
      this._roundRect(ctx, 0, 0, W, H, R);
      ctx.clip();
      ctx.font = '68px "Microsoft Yahei", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.fillText(item.icon, W / 2 + 2, H * 0.38 + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(item.icon, W / 2, H * 0.38);

      // 分割线
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(W * 0.08, H * 0.54, W * 0.84, 1);

      // 底部深色区
      const bottomGrad = ctx.createLinearGradient(0, H * 0.54, 0, H);
      bottomGrad.addColorStop(0, 'rgba(0,0,0,0.08)');
      bottomGrad.addColorStop(1, 'rgba(0,0,0,0.38)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, H * 0.54, W, H * 0.46);

      // 标题
      ctx.font = 'bold 19px "Microsoft Yahei", -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(item.title, W / 2, H * 0.61);

      // 功能标签（小药丸样式）
      if (item.tags && item.tags.length > 0) {
        const tagH = 22;
        const tagFont = '11px "Microsoft Yahei", -apple-system, sans-serif';
        const tagPaddingX = 10;
        ctx.font = tagFont;

        // 计算标签总宽度
        const gaps = 6;
        let totalW = 0;
        const tagWidths = item.tags.map(t => { const m = ctx.measureText(t); return m.width + tagPaddingX * 2; });
        totalW = tagWidths.reduce((a, b) => a + b, 0) + gaps * (item.tags.length - 1);
        let startX = (W - totalW) / 2;

        const tagY = H * 0.72;
        ctx.textBaseline = 'middle';
        item.tags.forEach((tag, ti) => {
          const tw = tagWidths[ti];
          const tx = startX;
          // 标签背景
          this._roundRect(ctx, tx, tagY - tagH / 2, tw, tagH, tagH / 2);
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fill();
          // 标签文字
          ctx.fillStyle = '#ffffff';
          ctx.fillText(tag, tx + tw / 2, tagY);
          startX += tw + gaps;
        });
      }

      // 简短描述
      ctx.font = '12px "Microsoft Yahei", -apple-system, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.textBaseline = 'middle';
      let desc = item.desc;
      if (desc.length > 28) desc = desc.substring(0, 26) + '…';
      ctx.fillText(desc, W / 2, H * 0.86);

      ctx.restore();

      const texture = new THREE.CanvasTexture(canvas);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    _roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    // ---------- 卡片网格创建 ----------
    createMedias() {
      const geo = new THREE.PlaneGeometry(1, 1, 60, 40);
      const aspect = 440 / 360; // ~1.222

      this.cardScaleX = 8.0;
      this.cardScaleY = this.cardScaleX / aspect;
      this.spacing = this.cardScaleX * 1.45; // 卡片间距

      this.textures.forEach((tex, i) => {
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
          depthTest: true,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(this.cardScaleX, this.cardScaleY, 1);
        mesh.userData = {
          baseX: i * this.spacing,
          extra: 0,
          index: i,
        };
        this.group.add(mesh);
        this.medias.push(mesh);
      });

      this.totalWidth = this.medias.length * this.spacing;
    }

    // ---------- 位置更新 + 弯曲效果 ----------
    updatePositions() {
      const sc = this.scroll.current;
      const dir = sc > this.scroll.last ? 1 : -1;
      const H = this._viewportHalf || 6;
      const B = this.bend;

      this.medias.forEach((mesh) => {
        const x = mesh.userData.baseX + mesh.userData.extra - sc;

        // 弯曲弧度
        if (B === 0) {
          mesh.position.y = 0;
          mesh.rotation.z = 0;
        } else {
          const B_abs = Math.abs(B);
          const R = (H * H + B_abs * B_abs) / (2 * B_abs);
          const eff = Math.min(Math.abs(x), H);
          const arc = R - Math.sqrt(Math.max(0, R * R - eff * eff));

          if (B > 0) {
            mesh.position.y = -arc;
            mesh.rotation.z = -Math.sign(x) * Math.asin(eff / R);
          } else {
            mesh.position.y = arc;
            mesh.rotation.z = Math.sign(x) * Math.asin(eff / R);
          }
        }

        mesh.position.x = x;
        mesh.position.z = 0;

        // 透明度：远离中心时淡出
        const distNorm = Math.min(Math.abs(x) / (H * 2.2), 1);
        mesh.material.opacity = 1 - distNorm * 0.35;

        // 无限循环
        const margin = this.cardScaleX * 2.5;
        if (dir > 0 && x < -margin) {
          mesh.userData.extra += this.totalWidth;
        }
        if (dir < 0 && x > margin) {
          mesh.userData.extra -= this.totalWidth;
        }
      });
    }

    // ---------- 动画循环 ----------
    animate() {
      this.raf = requestAnimationFrame(() => this.animate());

      // 自动缓慢向右滑行（鼠标悬停或拖拽时暂停）
      if (!this._hovering && !this.isDown) {
        this.scroll.target += this._autoScrollSpeed;
      }

      this.scroll.current += (this.scroll.target - this.scroll.current) * this.scrollEase;

      if (Math.abs(this.scroll.current - this.scroll.last) > 0.0005) {
        this.updatePositions();
      }

      this.renderer.render(this.scene, this.camera);
      this.scroll.last = this.scroll.current;
    }

    // ---------- 事件处理 ----------
    _getClientX(e) {
      return e.touches ? e.touches[0].clientX : e.clientX;
    }

    _getClientY(e) {
      return e.touches ? e.touches[0].clientY : e.clientY;
    }

    onPointerDown(e) {
      // 只响应主按键/单指
      if (e.touches && e.touches.length > 1) return;
      if (e.button !== undefined && e.button !== 0) return;

      this.isDown = true;
      this.scroll.position = this.scroll.current;
      this.startX = this._getClientX(e);
      this.container.style.cursor = 'grabbing';
      e.preventDefault();
    }

    onPointerMove(e) {
      if (!this.isDown) return;
      const dx = (this.startX - this._getClientX(e)) * (this.scrollSpeed * 0.03);
      this.scroll.target = this.scroll.position + dx;
    }

    onPointerUp() {
      if (this.isDown) {
        this.isDown = false;
        this.container.style.cursor = 'grab';
      }
    }

    onWheel(e) {
      e.preventDefault();
      const d = e.deltaY || e.wheelDelta || e.detail;
      this.scroll.target += (d > 0 ? this.scrollSpeed : -this.scrollSpeed) * 0.2;
    }

    onKeyDown(e) {
      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          this.scroll.target += this.scrollSpeed * 5;
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.scroll.target -= this.scrollSpeed * 5;
          break;
        case 'Home':
          e.preventDefault();
          this.scroll.target = 0;
          break;
        default:
          break;
      }
    }

    onResize() {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight || 520;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / Math.max(h, 1);
      this.camera.updateProjectionMatrix();
      this._viewportHalf = this._calcViewportHalf();
    }

    _calcViewportHalf() {
      const fovRad = (this.camera.fov * Math.PI) / 180;
      const vHeight = 2 * Math.tan(fovRad / 2) * this.camera.position.z;
      const vWidth = vHeight * this.camera.aspect;
      return vWidth / 2;
    }

    addEventListeners() {
      this._onResize = this.onResize.bind(this);
      this._onWheel = this.onWheel.bind(this);
      this._onPointerDown = this.onPointerDown.bind(this);
      this._onPointerMove = this.onPointerMove.bind(this);
      this._onPointerUp = this.onPointerUp.bind(this);
      this._onKeyDown = this.onKeyDown.bind(this);
      this._onMouseEnter = () => { this._hovering = true; this.container.style.cursor = 'grab'; };
      this._onMouseLeave = () => { this._hovering = false; this.container.style.cursor = 'grab'; };

      window.addEventListener('resize', this._onResize);
      this.container.addEventListener('wheel', this._onWheel, { passive: false });
      this.container.addEventListener('mousedown', this._onPointerDown);
      window.addEventListener('mousemove', this._onPointerMove);
      window.addEventListener('mouseup', this._onPointerUp);
      this.container.addEventListener('touchstart', this._onPointerDown, { passive: false });
      window.addEventListener('touchmove', this._onPointerMove);
      window.addEventListener('touchend', this._onPointerUp);
      this.container.addEventListener('keydown', this._onKeyDown);
      this.container.addEventListener('mouseenter', this._onMouseEnter);
      this.container.addEventListener('mouseleave', this._onMouseLeave);

      // 当卡片聚焦时也响应键盘
      this.container.addEventListener('focus', () => {
        this._focused = true;
      });
      this.container.addEventListener('blur', () => {
        this._focused = false;
      });
    }

    removeEventListeners() {
      window.removeEventListener('resize', this._onResize);
      this.container.removeEventListener('wheel', this._onWheel);
      this.container.removeEventListener('mousedown', this._onPointerDown);
      window.removeEventListener('mousemove', this._onPointerMove);
      window.removeEventListener('mouseup', this._onPointerUp);
      this.container.removeEventListener('touchstart', this._onPointerDown);
      window.removeEventListener('touchmove', this._onPointerMove);
      window.removeEventListener('touchend', this._onPointerUp);
      this.container.removeEventListener('keydown', this._onKeyDown);
      this.container.removeEventListener('mouseenter', this._onMouseEnter);
      this.container.removeEventListener('mouseleave', this._onMouseLeave);
    }

    destroy() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.removeEventListeners();

      this.medias.forEach((mesh) => {
        if (mesh.material) {
          if (mesh.material.map) mesh.material.map.dispose();
          mesh.material.dispose();
        }
        if (mesh.geometry) mesh.geometry.dispose();
      });
      this.medias = [];
      this.textures = [];

      this.renderer.dispose();
      if (this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }
    }
  }

  // ========== Three.js 动态加载 + 初始化 ==========
  const THREE_CDN_URLS = [
    'https://registry.npmmirror.com/three/0.160.0/files/build/three.min.js',
    'https://unpkg.com/three@0.160.0/build/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js',
  ];

  function loadScript(url) {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }

  async function loadThreeJS() {
    if (typeof THREE !== 'undefined') return true;
    for (const url of THREE_CDN_URLS) {
      console.log('CircularGallery: 尝试加载 Three.js →', url);
      const ok = await loadScript(url);
      if (ok && typeof THREE !== 'undefined') {
        console.log('CircularGallery: Three.js 加载成功');
        return true;
      }
    }
    return false;
  }

  function initGallery() {
    const container = document.getElementById('circularGallery');
    if (!container) return;

    const fallback = document.getElementById('galleryFallback');

    const features = [
      { icon: '🐶', title: '宠物档案管理', tags: ['品种血统', '疫苗日历', '成长轨迹'], desc: '品种血统详尽记录，成长照片时间线回顾' },
      { icon: '⏰', title: '智能提醒', tags: ['疫苗到期', '驱虫提醒', '美容预约'], desc: '关键日程自动推送，再也不会忘记重要节点' },
      { icon: '💰', title: '收支记账', tags: ['分类统计', '消费趋势', '月度报表'], desc: '自动分类生成图表，养宠开销一目了然' },
      { icon: '🧬', title: '繁育管理', tags: ['COI计算', '试配遗传', '窝次管理'], desc: '专业繁育工具，科学规避遗传疾病风险' },
      { icon: '💊', title: '健康日志', tags: ['体重跟踪', '体检记录', '用药历史'], desc: '完整健康档案，就医时一键导出给兽医' },
      { icon: '🔒', title: '隐私安全', tags: ['数据加密', '本地优先', '自主控制'], desc: '端到端加密存储，你的数据只属于你自己' },
      { icon: '🔄', title: '换机迁移', tags: ['一键换机', '扫码转移', '云端备份'], desc: '换设备不用愁，扫码即可无缝迁移全部数据' },
      { icon: '⚡', title: '高性能稳定', tags: ['极速响应', '多端适配', '离线可用'], desc: '毫秒级操作反馈，无网络也能正常使用' },
    ];

    try {
      // 隐藏降级内容
      if (fallback) fallback.style.display = 'none';
      // 恢复画布高度
      container.style.height = '';

      window._circularGallery = new CircularGallery(container, {
        items: features,
        bend: 3.5,
        scrollSpeed: 1.2,
        scrollEase: 0.07,
      });
      console.log('CircularGallery: 环形画廊初始化成功');
    } catch (err) {
      console.warn('CircularGallery: 初始化失败，使用降级显示', err.message);
      if (fallback) {
        fallback.style.display = '';
        container.style.height = 'auto';
      }
    }
  }

  async function bootstrap() {
    const loaded = await loadThreeJS();
    if (loaded) {
      initGallery();
    } else {
      console.warn('CircularGallery: 所有 CDN 均加载失败，使用静态降级内容');
      const container = document.getElementById('circularGallery');
      if (container) container.style.height = 'auto';
    }
  }

  bootstrap();

})();
