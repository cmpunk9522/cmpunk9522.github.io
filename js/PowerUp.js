/**
 * 武器宝箱/道具系统 - 纯几何绘制
 */
class PowerUp {
    constructor() {
        this.items = [];
        this.dropChance = 0.15; // 击杀敌机掉落概率
        this.dropTimer = 0;
        this.minDropInterval = 120; // 最少间隔帧数
        // 随机掉落（不打怪也掉宝箱）
        this.randomDropEnabled = true;
        this.randomDropMinInterval = 360; // 最小间隔(帧)，约6秒
        this.randomDropMaxInterval = 600; // 最大间隔(帧)，约10秒
        this.randomDropTimer = this._getRandomDropInterval();
    }

    /**
     * 尝试掉落宝箱
     */
    tryDrop(x, y) {
        if (this.dropTimer > 0) return null;
        
        if (Math.random() < this.dropChance) {
            this.dropTimer = this.minDropInterval;
            return this._createPowerUp(x, y);
        }
        return null;
    }

    /**
     * 强制掉落宝箱（如Boss掉落）
     */
    forceDrop(x, y) {
        return this._createPowerUp(x, y);
    }

    /**
     * 创建道具
     */
    _createPowerUp(x, y) {
        const types = ['double', 'spread', 'laser', 'shield', 'homing', 'flame', 'health'];
        const type = types[Math.floor(Math.random() * types.length)];
        
        const colors = {
            double: '#ff6b6b',
            spread: '#ffa502',
            laser: '#00d2ff',
            shield: '#2ed573',
            homing: '#a29bfe',
            flame: '#ff4500',
            health: '#ff4757'
        };

        const icons = {
            double: '🔥',
            spread: '💥',
            laser: '⚡',
            shield: '🛡️',
            homing: '💫',
            flame: '🔥',
            health: '❤️'
        };

        const names = {
            double: '双发弹',
            spread: '散射弹',
            laser: '激光',
            shield: '防护盾',
            homing: '追踪弹',
            flame: '火焰柱',
            health: '血包'
        };

        const item = {
            x: x,
            y: y,
            type: type,
            color: colors[type],
            icon: icons[type],
            name: names[type],
            width: 24,
            height: 24,
            vy: 1.5,
            active: true,
            life: 600, // 10秒后消失
            bobPhase: Math.random() * Math.PI * 2,
            glow: 0
        };

        this.items.push(item);
        return item;
    }

    /**
     * 获取随机掉落间隔
     */
    _getRandomDropInterval() {
        return this.randomDropMinInterval + 
            Math.floor(Math.random() * (this.randomDropMaxInterval - this.randomDropMinInterval));
    }

    /**
     * 更新随机掉落（不打怪也掉宝箱）
     * @param {number} canvasWidth - 画布宽度，用于随机生成x位置
     */
    updateRandomDrop(canvasWidth) {
        if (!this.randomDropEnabled) return;
        
        this.randomDropTimer--;
        if (this.randomDropTimer <= 0) {
            // 在屏幕上方随机位置生成宝箱
            const x = 30 + Math.random() * (canvasWidth - 60);
            this._createPowerUp(x, -20);
            // 重置计时器
            this.randomDropTimer = this._getRandomDropInterval();
        }
    }

    /**
     * 更新所有道具
     */
    update(canvasWidth) {
        if (this.dropTimer > 0) this.dropTimer--;

        // 随机掉落
        if (canvasWidth) {
            this.updateRandomDrop(canvasWidth);
        }

        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            item.y += item.vy;
            item.bobPhase += 0.05;
            item.glow = (Math.sin(item.bobPhase) + 1) * 0.5;
            item.life--;

            if (item.y > 800 || item.life <= 0) {
                this.items.splice(i, 1);
            }
        }
    }

    /**
     * 绘制所有道具 - 精灵图绘制
     */
    draw(ctx) {
        for (const item of this.items) {
            ctx.save();

            const cx = item.x;
            const cy = item.y + Math.sin(item.bobPhase) * 3;

            // 背景光晕
            const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
            grad.addColorStop(0, item.color + (item.glow > 0.5 ? '80' : '50'));
            grad.addColorStop(1, item.color + '00');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, 22, 0, Math.PI * 2);
            ctx.fill();

            const img = Assets.img('powerup_' + item.type);
            if (img) {
                const size = 36;
                ctx.shadowBlur = 12 + item.glow * 8;
                ctx.shadowColor = item.color;
                ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
            } else {
                // 兜底几何宝箱
                ctx.shadowBlur = 15 + item.glow * 10;
                ctx.shadowColor = item.color;
                ctx.fillStyle = item.color;
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(cx, cy - 14);
                ctx.lineTo(cx + 14, cy);
                ctx.lineTo(cx, cy + 14);
                ctx.lineTo(cx - 14, cy);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.shadowBlur = 0;
                ctx.font = '14px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#fff';
                ctx.fillText(item.icon, cx, cy);
            }

            ctx.restore();
        }
    }

    /**
     * 检测碰撞 - 返回拾取的道具
     */
    checkCollision(player) {
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            const dx = player.x - item.x;
            const dy = player.y - item.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 30) {
                const picked = this.items.splice(i, 1)[0];
                return picked;
            }
        }
        return null;
    }

    /**
     * 清空所有道具
     */
    clear() {
        this.items = [];
    }
}
