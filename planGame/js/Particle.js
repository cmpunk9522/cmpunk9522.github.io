/**
 * 粒子特效系统
 */
class Particle {
    constructor() {
        this.particles = [];
    }

    /**
     * 创建爆炸粒子
     */
    createExplosion(x, y, color = '#ff6b6b', count = 20) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 1;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: Math.random() * 0.03 + 0.02,
                size: Math.random() * 4 + 2,
                color: color,
                type: 'circle'
            });
        }
    }

    /**
     * 创建Boss爆炸特效（大型）
     */
    createBossExplosion(x, y) {
        const colors = ['#ff4757', '#ff6b6b', '#ffd700', '#ffa502', '#fff'];
        for (let i = 0; i < 60; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            this.particles.push({
                x: x + (Math.random() - 0.5) * 20,
                y: y + (Math.random() - 0.5) * 20,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: Math.random() * 0.02 + 0.01,
                size: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                type: 'circle'
            });
        }
    }

    /**
     * 创建拾取道具特效
     */
    createPickupEffect(x, y, color = '#ffd700') {
        for (let i = 0; i < 12; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 3 + 1;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.04,
                size: Math.random() * 3 + 1,
                color: color,
                type: 'star'
            });
        }
    }

    /**
     * 创建武器切换特效
     */
    createWeaponChangeEffect(x, y, color) {
        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                life: 1,
                decay: 0.03,
                size: Math.random() * 4 + 2,
                color: color,
                type: 'circle'
            });
        }
    }

    /**
     * 创建得分飘字
     */
    createScoreText(x, y, text, color = '#ffd700') {
        this.particles.push({
            x: x,
            y: y,
            vx: 0,
            vy: -2,
            life: 1,
            decay: 0.02,
            size: 16,
            color: color,
            text: text,
            type: 'text'
        });
    }

    /**
     * 创建屏幕震动粒子（大招效果）
     */
    createUltimateEffect(x, y) {
        for (let i = 0; i < 40; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 3;
            this.particles.push({
                x: x + (Math.random() - 0.5) * 100,
                y: y + (Math.random() - 0.5) * 100,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                decay: 0.02,
                size: Math.random() * 5 + 2,
                color: `hsl(${Math.random() * 60 + 200}, 100%, 60%)`,
                type: 'circle'
            });
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.98;
            p.vy *= 0.98;
            p.life -= p.decay;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (const p of this.particles) {
            ctx.save();
            ctx.globalAlpha = p.life;

            if (p.type === 'text') {
                ctx.fillStyle = p.color;
                ctx.font = `bold ${p.size}px Arial`;
                ctx.textAlign = 'center';
                ctx.fillText(p.text, p.x, p.y);
            } else if (p.type === 'star') {
                ctx.fillStyle = p.color;
                this._drawStar(ctx, p.x, p.y, p.size);
            } else {
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.restore();
        }
    }

    _drawStar(ctx, x, y, size) {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const px = x + Math.cos(angle) * size;
            const py = y + Math.sin(angle) * size;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
    }

    clear() {
        this.particles = [];
    }
}
