/**
 * 魔法便当效果 - 聚光灯、3D倾斜、粒子、点击波纹
 * 纯原生JS，无GSAP依赖
 */
(function () {
  'use strict';

  const GLOW_COLOR = '99, 102, 241';
  const PARTICLE_COUNT = 10;
  const TILT_STRENGTH = 8;
  const MAGNET_STRENGTH = 0.04;

  // ========== 粒子管理器 ==========
  function createParticle(x, y, color) {
    const el = document.createElement('div');
    el.className = 'magic-particle';
    el.style.cssText = `
      left:${x}px;top:${y}px;
      background:rgba(${color},1);
      box-shadow:0 0 6px rgba(${color},0.6);
    `;
    return el;
  }

  function setupCardEffects(card) {
    // 确保overflow hidden来限制粒子
    card.style.overflow = 'hidden';

    let particles = [];
    let particleTimers = [];
    let isHovered = false;
    let particleBank = [];

    // 预创建粒子模板
    const rect = card.getBoundingClientRect();
    particleBank = Array.from({ length: PARTICLE_COUNT }, () =>
      createParticle(Math.random() * rect.width, Math.random() * rect.height, GLOW_COLOR)
    );

    function spawnParticles() {
      if (!isHovered) return;
      particleBank.forEach((tpl, i) => {
        const timer = setTimeout(() => {
          if (!isHovered) return;
          const clone = tpl.cloneNode(true);
          card.appendChild(clone);
          particles.push(clone);

          // 入场 + 漂移动画
          requestAnimationFrame(() => {
            clone.classList.add('particle-spawn');
            clone.style.setProperty('--dx', `${(Math.random() - 0.5) * 80}px`);
            clone.style.setProperty('--dy', `${(Math.random() - 0.5) * 80}px`);
            clone.style.setProperty('--rot', `${Math.random() * 360}deg`);
          });

          // 自动清理旧粒子
          setTimeout(() => {
            if (clone.parentNode) {
              clone.classList.add('particle-fade');
              setTimeout(() => clone.remove(), 400);
            }
          }, 2500);
        }, i * 80);
        particleTimers.push(timer);
      });
    }

    function killAllParticles() {
      particleTimers.forEach(clearTimeout);
      particleTimers = [];
      particles.forEach(p => {
        p.classList.add('particle-fade');
        setTimeout(() => p.remove(), 400);
      });
      particles = [];
    }

    // ========== 3D倾斜 + 磁性 + 光泽 ==========
    function onMouseMove(e) {
      if (!isHovered) return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const cx = r.width / 2;
      const cy = r.height / 2;

      // 3D倾斜
      const rotateX = ((y - cy) / cy) * -TILT_STRENGTH;
      const rotateY = ((x - cx) / cx) * TILT_STRENGTH;

      // 磁性微移
      const mx = (x - cx) * MAGNET_STRENGTH;
      const my = (y - cy) * MAGNET_STRENGTH;

      // 合并变换：3D倾斜 + 微移 + 微放大
      card.style.transform = `
        perspective(1000px)
        translate(${mx}px, ${my}px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        scale(1.03)
      `;

      // 光泽位置（::after伪元素用）
      const glowX = (x / r.width) * 100;
      const glowY = (y / r.height) * 100;
      card.style.setProperty('--glow-x', `${glowX}%`);
      card.style.setProperty('--glow-y', `${glowY}%`);
    }

    function onMouseEnter() {
      isHovered = true;
      card.style.transition = 'border-color 0.3s ease, box-shadow 0.3s ease';
      card.style.zIndex = '10';
      card.classList.add('magic-card-active');
      spawnParticles();
    }

    function onMouseLeave() {
      isHovered = false;
      killAllParticles();
      card.style.transition =
        'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.3s ease, box-shadow 0.35s ease';
      card.style.transform = '';
      card.style.zIndex = '1';
      card.style.setProperty('--magnet-x', '0px');
      card.style.setProperty('--magnet-y', '0px');
      card.classList.remove('magic-card-active');
    }

    // ========== 点击波纹 ==========
    function onClick(e) {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const maxDist = Math.max(
        Math.hypot(x, y),
        Math.hypot(x - r.width, y),
        Math.hypot(x, y - r.height),
        Math.hypot(x - r.width, y - r.height)
      );
      const ripple = document.createElement('div');
      ripple.className = 'magic-ripple';
      ripple.style.cssText = `
        width:${maxDist * 2}px;height:${maxDist * 2}px;
        left:${x - maxDist}px;top:${y - maxDist}px;
      `;
      card.appendChild(ripple);
      requestAnimationFrame(() => ripple.classList.add('ripple-expand'));
      ripple.addEventListener('animationend', () => ripple.remove());
    }

    card.addEventListener('mouseenter', onMouseEnter);
    card.addEventListener('mouseleave', onMouseLeave);
    card.addEventListener('mousemove', onMouseMove);
    card.addEventListener('click', onClick);

    // 存储清理引用
    card._magicCleanup = () => {
      card.removeEventListener('mouseenter', onMouseEnter);
      card.removeEventListener('mouseleave', onMouseLeave);
      card.removeEventListener('mousemove', onMouseMove);
      card.removeEventListener('click', onClick);
      killAllParticles();
    };
  }

  // ========== 全局聚光灯 ==========
  function setupSpotlight(sectionSelector, cardSelector) {
    const section = document.querySelector(sectionSelector);
    if (!section) return;

    const spotlight = document.createElement('div');
    spotlight.className = 'magic-spotlight';
    document.body.appendChild(spotlight);

    let inside = false;

    document.addEventListener('mousemove', e => {
      const sr = section.getBoundingClientRect();
      inside = e.clientX >= sr.left && e.clientX <= sr.right &&
               e.clientY >= sr.top && e.clientY <= sr.bottom;

      if (!inside) {
        spotlight.style.opacity = '0';
        section.querySelectorAll(cardSelector).forEach(c => {
          c.style.setProperty('--glow-intensity', '0');
        });
        return;
      }

      spotlight.style.left = e.clientX + 'px';
      spotlight.style.top = e.clientY + 'px';
      spotlight.style.opacity = '0.7';

      // 计算每个卡片的光泽强度
      section.querySelectorAll(cardSelector).forEach(c => {
        const cr = c.getBoundingClientRect();
        const ccx = cr.left + cr.width / 2;
        const ccy = cr.top + cr.height / 2;
        const dist = Math.hypot(e.clientX - ccx, e.clientY - ccy);
        const maxDim = Math.max(cr.width, cr.height);
        // 强度: 距离越近越高，范围0-1（先乘以3再clamp能让更多卡片亮起来）
        const raw = Math.max(0, 1 - dist / (maxDim * 1.2));
        const intensity = Math.min(1, raw * 3);
        c.style.setProperty('--glow-intensity', intensity.toFixed(3));
        c.style.setProperty('--spotlight-x', `${((e.clientX - cr.left) / cr.width) * 100}%`);
        c.style.setProperty('--spotlight-y', `${((e.clientY - cr.top) / cr.height) * 100}%`);
      });
    });
  }

  // ========== 初始化 ==========
  function init() {
    document.querySelectorAll('.product-card, .quick-card').forEach(setupCardEffects);
    setupSpotlight('#products', '.product-card');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
