/**
 * Particle System — Estrelas brilhantes flutuando no fundo
 * Rose Gold + Lilás + Branco pérola
 */
class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.running = true;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.init();
    this.animate();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  init() {
    this.particles = [];
    const density = Math.min(100, Math.floor((this.canvas.width * this.canvas.height) / 12000));
    const colors = [
      { r: 183, g: 110, b: 121 }, // rose gold
      { r: 196, g: 167, b: 215 }, // lilac
      { r: 240, g: 236, b: 226 }, // pearl white
      { r: 212, g: 165, b: 116 }, // warm gold
    ];

    for (let i = 0; i < density; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.25,
        speedY: (Math.random() - 0.5) * 0.15 - 0.05,
        baseOpacity: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 0.03 + 0.008,
        twinkleOffset: Math.random() * Math.PI * 2,
        color: color,
      });
    }
  }

  animate() {
    if (!this.running) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const time = performance.now() * 0.001;

    for (const p of this.particles) {
      // Move
      p.x += p.speedX;
      p.y += p.speedY;

      // Wrap around edges
      if (p.x < -5) p.x = this.canvas.width + 5;
      if (p.x > this.canvas.width + 5) p.x = -5;
      if (p.y < -5) p.y = this.canvas.height + 5;
      if (p.y > this.canvas.height + 5) p.y = -5;

      // Twinkle
      const twinkle = (Math.sin(time * p.twinkleSpeed * 12 + p.twinkleOffset) + 1) / 2;
      const alpha = p.baseOpacity * (0.25 + 0.75 * twinkle);

      // Draw glow
      const { r, g, b } = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${r},${g},${b},${alpha * 0.1})`;
      this.ctx.fill();

      // Draw core
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      this.ctx.fill();
    }

    requestAnimationFrame(() => this.animate());
  }

  destroy() {
    this.running = false;
  }
}
