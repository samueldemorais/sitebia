/**
 * Confetti System — Explosão de confetti e corações
 * Usado no Grand Finale do pedido
 */
class ConfettiSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.animating = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  /**
   * Lança confetti
   * @param {Object} options
   * @param {number} options.count - Quantidade de partículas (default: 150)
   * @param {boolean} options.hearts - Se inclui corações (default: false)
   * @param {string} options.origin - 'top', 'center', 'bottom' (default: 'top')
   */
  launch(options = {}) {
    const count = options.count || 150;
    const hearts = options.hearts || false;
    const origin = options.origin || 'top';
    const colors = ['#b76e79', '#c4a7d7', '#f0ece2', '#d4a574', '#e8c8a0', '#f5d5cb'];

    let startY, speedYRange;
    switch (origin) {
      case 'center':
        startY = this.canvas.height / 2;
        speedYRange = () => (Math.random() - 0.5) * 8;
        break;
      case 'bottom':
        startY = this.canvas.height;
        speedYRange = () => -(Math.random() * 6 + 3);
        break;
      default:
        startY = -20;
        speedYRange = () => Math.random() * 2 + 1;
    }

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: origin === 'center'
          ? this.canvas.width / 2 + (Math.random() - 0.5) * 100
          : Math.random() * this.canvas.width,
        y: startY + (Math.random() - 0.5) * 40,
        size: Math.random() * 8 + 4,
        speedX: (Math.random() - 0.5) * 6,
        speedY: speedYRange(),
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 1,
        isHeart: hearts && Math.random() > 0.5,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.08 + 0.03,
        gravity: 0.04 + Math.random() * 0.03,
        drag: 0.98 + Math.random() * 0.015,
      });
    }

    if (!this.animating) {
      this.animating = true;
      this.animate();
    }
  }

  drawHeart(x, y, size, color, opacity, rotation) {
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate((rotation * Math.PI) / 180);
    this.ctx.globalAlpha = opacity;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    const s = size * 0.5;
    this.ctx.moveTo(0, s * 0.4);
    this.ctx.bezierCurveTo(-s, -s * 0.3, -s * 0.7, -s * 1.1, 0, -s * 0.5);
    this.ctx.bezierCurveTo(s * 0.7, -s * 1.1, s, -s * 0.3, 0, s * 0.4);
    this.ctx.fill();
    this.ctx.restore();
  }

  drawConfetti(p) {
    this.ctx.save();
    this.ctx.translate(p.x, p.y);
    this.ctx.rotate((p.rotation * Math.PI) / 180);
    this.ctx.globalAlpha = p.opacity;
    this.ctx.fillStyle = p.color;

    // Alternating shapes
    if (Math.floor(p.rotation) % 3 === 0) {
      // Circle
      this.ctx.beginPath();
      this.ctx.arc(0, 0, p.size / 3, 0, Math.PI * 2);
      this.ctx.fill();
    } else {
      // Rectangle
      this.ctx.fillRect(-p.size / 2, -p.size / 5, p.size, p.size * 0.4);
    }

    this.ctx.restore();
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const p of this.particles) {
      p.speedY += p.gravity;
      p.speedX *= p.drag;
      p.x += p.speedX + Math.sin(p.wobble) * 0.8;
      p.y += p.speedY;
      p.wobble += p.wobbleSpeed;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.002;

      if (p.isHeart) {
        this.drawHeart(p.x, p.y, p.size, p.color, Math.max(0, p.opacity), p.rotation);
      } else {
        this.drawConfetti(p);
      }
    }

    this.particles = this.particles.filter(
      (p) => p.opacity > 0 && p.y < this.canvas.height + 60 && p.y > -200
    );

    if (this.particles.length > 0) {
      requestAnimationFrame(() => this.animate());
    } else {
      this.animating = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
}
