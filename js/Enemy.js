/**
 * 敌机系统 - 纯几何绘制
 */
class Enemy {
    constructor() {
        this.enemies = [];
    }

    /**
     * 创建普通敌机
     */
    createEnemy(x, y, type, level) {
        const types = {
            small: {
                width: 24,
                height: 24,
                hp: 1 + Math.floor(level * 0.5),
                speed: 2 + level * 0.5,
                score: 100,
                color: '#ff6b6b',
                fireRate: 0
            },
            medium: {
                width: 32,
                height: 32,
                hp: 2 + Math.floor(level * 1.5),
                speed: 1.5 + level * 0.3,
                score: 200,
                color: '#ffa502',
                fireRate: 50 - level * 4
            },
            heavy: {
                width: 40,
                height: 40,
                hp: 3 + level * 3,
                speed: 1 + level * 0.2,
                score: 300,
                color: '#ff4757',
                fireRate: 35 - level * 3
            }
        };

        const config = types[type] || types.small;
        
        const enemy = {
            x: x,
            y: y,
            width: config.width,
            height: config.height,
            hp: config.hp,
            maxHp: config.hp,
            speed: config.speed,
            score: config.score,
            color: config.color,
            type: type,
            active: true,
            fireRate: config.fireRate,
            fireCooldown: Math.random() * config.fireRate,
            movePattern: Math.floor(Math.random() * 3), // 0:直线, 1:正弦, 2:斜线
            movePhase: Math.random() * Math.PI * 2,
            startX: x,
            wobbleAmp: 30 + Math.random() * 20
        };

        this.enemies.push(enemy);
        return enemy;
    }

    /**
     * 创建敌机波次
     */
    createWave(level, waveNum) {
        const count = 4 + level * 2 + waveNum * 2;
        const types = ['small', 'small', 'small', 'medium', 'medium', 'heavy'];
        const enemies = [];

        for (let i = 0; i < count; i++) {
            const x = 40 + Math.random() * (480 - 80);
            const y = -40 - i * 50;
            const type = types[Math.floor(Math.random() * Math.min(types.length, 2 + level))];
            enemies.push(this.createEnemy(x, y, type, level));
        }

        return enemies;
    }

    /**
     * 更新所有敌机
     */
    update(width, height, bulletSystem) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const e = this.enemies[i];
            if (!e.active) {
                this.enemies.splice(i, 1);
                continue;
            }

            // 移动
            switch (e.movePattern) {
                case 0: // 直线下移
                    e.y += e.speed;
                    break;
                case 1: // 正弦波
                    e.y += e.speed;
                    e.x = e.startX + Math.sin(e.movePhase) * e.wobbleAmp;
                    e.movePhase += 0.03;
                    break;
                case 2: // 斜线
                    e.y += e.speed;
                    e.x += Math.sin(e.startX) * 0.5;
                    break;
            }

            // 射击
            if (e.fireRate > 0) {
                e.fireCooldown--;
                if (e.fireCooldown <= 0) {
                    e.fireCooldown = e.fireRate;
                    bulletSystem.fireEnemy(e.x, e.y + e.height / 2, 0, 3, '#ff4757', 1);
                }
            }

            // 边界检查
            if (e.y > height + 50) {
                this.enemies.splice(i, 1);
            }
        }
    }

    /**
     * 绘制所有敌机 - 纯几何图形
     */
    draw(ctx) {
        for (const e of this.enemies) {
            if (!e.active) continue;

            ctx.save();
            const x = e.x;
            const y = e.y;

            // 敌机阴影
            ctx.shadowBlur = 10;
            ctx.shadowColor = e.color;

            // 几何绘制敌机
            ctx.fillStyle = e.color;
            ctx.beginPath();
            ctx.moveTo(x, y + e.height / 2);          // 底部
            ctx.lineTo(x + e.width / 2, y - e.height / 2); // 右上
            ctx.lineTo(x + e.width / 4, y - e.height / 4); // 右中
            ctx.lineTo(x, y - e.height / 3);          // 顶部
            ctx.lineTo(x - e.width / 4, y - e.height / 4); // 左中
            ctx.lineTo(x - e.width / 2, y - e.height / 2); // 左上
            ctx.closePath();
            ctx.fill();

            // 驾驶舱
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.arc(x, y - e.height / 6, e.width / 6, 0, Math.PI * 2);
            ctx.fill();

            // 血量条（仅非小型机）
            if (e.type !== 'small' && e.hp < e.maxHp) {
                const barWidth = e.width;
                const barHeight = 3;
                const barY = y - e.height / 2 - 8;
                ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
                ctx.fillRect(x - barWidth / 2, barY, barWidth, barHeight);
                ctx.fillStyle = '#2ed573';
                ctx.fillRect(x - barWidth / 2, barY, barWidth * (e.hp / e.maxHp), barHeight);
            }

            ctx.restore();
        }
    }

    /**
     * 检测玩家子弹与敌机碰撞
     */
    checkBulletCollisions(bullets, powerUpSystem, particleSystem, player) {
        let score = 0;
        let killCount = 0;

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            if (!enemy.active) continue;

            for (let j = bullets.playerBullets.length - 1; j >= 0; j--) {
                const bullet = bullets.playerBullets[j];
                
                // 碰撞检测
                if (this._checkCollision(enemy, bullet)) {
                    enemy.hp -= bullet.damage;
                    
                    // 非穿透子弹消失
                    if (!bullet.piercing) {
                        bullets.playerBullets.splice(j, 1);
                    }

                    // 命中特效
                    particleSystem.createExplosion(bullet.x, bullet.y, '#fff', 5);

                    if (enemy.hp <= 0) {
                        // 敌机被击毁
                        score += enemy.score * (1 + player.combo * 0.1);
                        killCount++;
                        
                        particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, 20);
                        particleSystem.createScoreText(enemy.x, enemy.y - 20, 
                            `+${Math.floor(enemy.score * (1 + player.combo * 0.1))}`);
                        
                        player.addCombo();
                        
                        // 掉落宝箱
                        powerUpSystem.tryDrop(enemy.x, enemy.y);
                        
                        this.enemies.splice(i, 1);
                        break;
                    }
                }
            }
        }

        return { score: Math.floor(score), kills: killCount };
    }

    /**
     * 检测玩家与敌机碰撞
     */
    checkPlayerCollision(player) {
        for (const enemy of this.enemies) {
            if (!enemy.active) continue;
            if (this._checkCollision(enemy, player)) {
                return enemy;
            }
        }
        return null;
    }

    _checkCollision(a, b) {
        const aRect = a.width ? 
            { x: a.x - a.width / 2, y: a.y - a.height / 2, width: a.width, height: a.height } :
            a.getRect();
        const bRect = b.width ?
            { x: b.x - b.width / 2, y: b.y - b.height / 2, width: b.width, height: b.height } :
            b.getRect();

        return aRect.x < bRect.x + bRect.width &&
               aRect.x + aRect.width > bRect.x &&
               aRect.y < bRect.y + bRect.height &&
               aRect.y + aRect.height > bRect.y;
    }

    /**
     * 清空所有敌机
     */
    clear() {
        this.enemies = [];
    }

    /**
     * 获取活跃敌机数量
     */
    getActiveCount() {
        return this.enemies.filter(e => e.active).length;
    }
}
