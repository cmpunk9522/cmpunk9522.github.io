/**
 * 子弹系统 - 纯几何绘制
 */
class Bullet {
    constructor() {
        this.playerBullets = [];
        this.enemyBullets = [];
        // 激光束 - 连续光柱（从玩家延伸到屏幕顶部）
        this.laserBeam = null;
    }

    /**
     * 发射玩家子弹
     */
    firePlayer(x, y, type, angle = -Math.PI / 2) {
        const bullet = {
            x: x,
            y: y,
            vx: Math.cos(angle) * 8,
            vy: Math.sin(angle) * 8,
            width: 4,
            height: 12,
            damage: 1,
            type: type,
            active: true,
            piercing: false
        };

        switch (type) {
            case 'basic':
                bullet.width = 4;
                bullet.height = 12;
                bullet.damage = 1;
                bullet.color = '#4a9eff';
                break;
            case 'double':
                bullet.width = 4;
                bullet.height = 10;
                bullet.damage = 1;
                bullet.color = '#ff6b6b';
                break;
            case 'spread':
                bullet.width = 3;
                bullet.height = 8;
                bullet.damage = 1;
                bullet.color = '#ffa502';
                break;
            case 'laser':
                // 激光由 laserBeam 系统处理，这里不创建子弹
                return null;
            case 'homing':
                bullet.width = 5;
                bullet.height = 10;
                bullet.damage = 1;
                bullet.color = '#a29bfe';
                bullet.homing = true;
                bullet.speed = 6;
                break;
            case 'flame':
                bullet.width = 16;
                bullet.height = 28;
                bullet.damage = 0.5;
                bullet.color = '#ff4500';
                bullet.piercing = true;
                bullet.flamePhase = Math.random() * Math.PI * 2;
                break;
            default:
                bullet.color = '#4a9eff';
        }

        this.playerBullets.push(bullet);
        return bullet;
    }

    /**
     * 发射敌人子弹
     */
    fireEnemy(x, y, vx, vy, color = '#ff4757', damage = 1) {
        this.enemyBullets.push({
            x: x,
            y: y,
            vx: vx,
            vy: vy,
            width: 6,
            height: 6,
            damage: damage,
            color: color,
            active: true
        });
    }

    /**
     * 设置激光束
     * @param {number} x - 激光X坐标（玩家X）
     * @param {number} y - 激光起始Y坐标（玩家Y）
     * @param {number} canvasHeight - 画布高度
     */
    setLaserBeam(x, y, canvasHeight) {
        this.laserBeam = {
            x: x,
            startY: y - 20, // 从玩家机头位置开始
            endY: 0,        // 延伸到屏幕顶部
            width: 6,
            damage: 2,
            color: '#00d2ff',
            active: true,
            timer: 0,
            hitEnemies: new Set(), // 已命中的敌机（每帧重置）
            hitBoss: false
        };
    }

    /**
     * 更新激光束
     * @param {number} playerX - 玩家当前X坐标
     * @param {number} playerY - 玩家当前Y坐标
     */
    updateLaserBeam(playerX, playerY) {
        if (!this.laserBeam) return;
        
        // 跟随玩家位置
        this.laserBeam.x = playerX;
        this.laserBeam.startY = playerY - 20;
        
        // 重置每帧的命中记录
        this.laserBeam.hitEnemies = new Set();
        this.laserBeam.hitBoss = false;
        
        // 计时
        this.laserBeam.timer++;
    }

    /**
     * 清除激光束
     */
    clearLaserBeam() {
        this.laserBeam = null;
    }

    /**
     * 获取激光束碰撞矩形
     */
    getLaserRect() {
        if (!this.laserBeam) return null;
        return {
            x: this.laserBeam.x - this.laserBeam.width / 2,
            y: this.laserBeam.endY,
            width: this.laserBeam.width,
            height: this.laserBeam.startY - this.laserBeam.endY
        };
    }

    /**
     * 更新所有子弹
     */
    update(width, height, enemies) {
        // 更新玩家子弹
        for (let i = this.playerBullets.length - 1; i >= 0; i--) {
            const b = this.playerBullets[i];
            
            // 火焰柱相位更新
            if (b.type === 'flame') {
                b.flamePhase += 0.3;
            }

            // 追踪弹逻辑
            if (b.homing && b.homingTarget) {
                const dx = b.homingTarget.x - b.x;
                const dy = b.homingTarget.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist > 0) {
                    b.vx += (dx / dist) * 0.3;
                    b.vy += (dy / dist) * 0.3;
                    const speed = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
                    if (speed > b.speed) {
                        b.vx = (b.vx / speed) * b.speed;
                        b.vy = (b.vy / speed) * b.speed;
                    }
                }
            }

            b.x += b.vx;
            b.y += b.vy;

            // 边界检查
            if (b.y < -40 || b.y > height + 40 || b.x < -40 || b.x > width + 40) {
                this.playerBullets.splice(i, 1);
                continue;
            }

            // 追踪弹寻找目标
            if (b.homing && !b.homingTarget) {
                let nearest = null;
                let minDist = Infinity;
                for (const enemy of enemies) {
                    if (enemy.active) {
                        const dx = enemy.x - b.x;
                        const dy = enemy.y - b.y;
                        const dist = dx * dx + dy * dy;
                        if (dist < minDist) {
                            minDist = dist;
                            nearest = enemy;
                        }
                    }
                }
                if (nearest) b.homingTarget = nearest;
            }
        }

        // 更新敌人子弹
        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const b = this.enemyBullets[i];
            b.x += b.vx;
            b.y += b.vy;

            if (b.y > height + 20 || b.y < -20 || b.x < -20 || b.x > width + 20) {
                this.enemyBullets.splice(i, 1);
            }
        }
    }

    /**
     * 绘制所有子弹 - 精灵图绘制
     */
    draw(ctx) {
        // 先绘制激光束（在普通子弹下方）
        if (this.laserBeam) {
            this._drawLaserBeam(ctx);
        }

        // 绘制玩家子弹
        for (const b of this.playerBullets) {
            ctx.save();

            if (b.type === 'flame') {
                this._drawFlame(ctx, b);
            } else if (b.type === 'laser') {
                // 激光由 laserBeam 系统绘制，跳过
            } else {
                const img = Assets.img('bullet_' + b.type);
                if (img) {
                    const w = b.width * 1.9;
                    const h = b.height * 2.0;
                    ctx.translate(b.x, b.y);
                    ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
                    ctx.shadowBlur = 12;
                    ctx.shadowColor = b.color;
                    ctx.drawImage(img, -w / 2, -h / 2, w, h);
                } else {
                    // 兜底几何子弹
                    ctx.shadowBlur = 15;
                    ctx.shadowColor = b.color;
                    ctx.fillStyle = b.color;
                    ctx.fillRect(b.x - b.width / 2, b.y - b.height / 2, b.width, b.height);
                }
            }

            ctx.restore();
        }

        // 绘制敌人子弹
        for (const b of this.enemyBullets) {
            ctx.save();
            const img = Assets.img(this._enemyBulletKey(b.color));
            if (img) {
                const w = b.width * 1.5;
                const h = b.width * 4.5;
                ctx.translate(b.x, b.y);
                ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
                ctx.shadowBlur = 10;
                ctx.shadowColor = b.color;
                ctx.drawImage(img, -w / 2, -h / 2, w, h);
            } else {
                ctx.shadowBlur = 10;
                ctx.shadowColor = b.color;
                ctx.fillStyle = b.color;
                ctx.beginPath();
                ctx.arc(b.x, b.y, b.width / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }

    _enemyBulletKey(color) {
        const hex = (color || '').replace('#', '');
        if (hex.length === 6) {
            const r = parseInt(hex.substr(0, 2), 16);
            const b = parseInt(hex.substr(4, 2), 16);
            return b > r ? 'enemy_bullet_blue' : 'enemy_bullet_red';
        }
        return 'enemy_bullet_red';
    }

    /**
     * 绘制激光束 - 从玩家延伸到屏幕顶部的连续光柱
     */
    _drawLaserBeam(ctx) {
        const beam = this.laserBeam;
        const x = beam.x;
        const startY = beam.startY;
        const endY = beam.endY;
        const w = beam.width;
        const h = startY - endY;
        const pulse = Math.sin(beam.timer * 0.1) * 0.15 + 0.85; // 脉冲效果

        ctx.save();

        // 外层大范围光晕
        ctx.shadowBlur = 40;
        ctx.shadowColor = '#00d2ff';

        // 主光柱 - 从下到上渐变
        const grad = ctx.createLinearGradient(x, startY, x, endY);
        grad.addColorStop(0, 'rgba(0, 210, 255, 0.1)');
        grad.addColorStop(0.1, 'rgba(0, 210, 255, 0.9)');
        grad.addColorStop(0.3, 'rgba(0, 210, 255, 1)');
        grad.addColorStop(0.7, 'rgba(0, 210, 255, 1)');
        grad.addColorStop(0.9, 'rgba(0, 210, 255, 0.9)');
        grad.addColorStop(1, 'rgba(0, 210, 255, 0.1)');
        ctx.fillStyle = grad;
        ctx.globalAlpha = pulse;
        ctx.fillRect(x - w / 2, endY, w, h);

        // 中间层光晕（更宽）
        ctx.shadowBlur = 60;
        ctx.shadowColor = '#00d2ff';
        ctx.globalAlpha = 0.3 * pulse;
        ctx.fillStyle = 'rgba(0, 210, 255, 0.15)';
        ctx.fillRect(x - w, endY, w * 2, h);

        // 核心白线
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.6 * pulse;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(x - 1, endY, 2, h);

        // 底部发光点（玩家机头位置）
        ctx.shadowBlur = 30;
        ctx.shadowColor = '#00d2ff';
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = '#00d2ff';
        ctx.beginPath();
        ctx.arc(x, startY, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(x, startY, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    /**
     * 绘制火焰柱 - 序列帧动画
     */
    _drawFlame(ctx, b) {
        const frame = 1 + (Math.floor(b.flamePhase / 0.6) % 7);
        const img = Assets.img('flame_' + frame);
        if (!img) return;

        const w = 26;
        const h = 50;
        ctx.shadowBlur = 22;
        ctx.shadowColor = '#ff9a2e';
        ctx.drawImage(img, b.x - w / 2, b.y - h / 2, w, h);
    }

    /**
     * 清空所有子弹
     */
    clear() {
        this.playerBullets = [];
        this.enemyBullets = [];
        this.laserBeam = null;
    }
}
