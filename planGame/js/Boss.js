/**
 * Boss系统 - 5个关卡的不同Boss，纯几何绘制
 */
class Boss {
    constructor() {
        this.boss = null;
        this.active = false;
        this.phase = 0;
        this.phaseTimer = 0;
        this.moveTimer = 0;
        this.attackTimer = 0;
        this.attackPattern = 0;
    }

    /**
     * 根据关卡创建Boss
     */
    createBoss(level, canvasWidth) {
        const configs = {
            1: {
                name: '🦀 巨钳蟹',
                hp: 1050,
                width: 100,
                height: 60,
                color: '#e17055',
                attackSpeed: 50,
                moveSpeed: 1.5,
                score: 5000,
                description: '晨曦海岸的霸主'
            },
            2: {
                name: '🐝 巨蜂王',
                hp: 1130,
                width: 90,
                height: 70,
                color: '#fdcb6e',
                attackSpeed: 40,
                moveSpeed: 2,
                score: 8000,
                description: '密林深处的蜂后'
            },
            3: {
                name: '🐉 熔岩龙',
                hp: 1160,
                width: 100,
                height: 80,
                color: '#ff6348',
                attackSpeed: 30,
                moveSpeed: 1.2,
                score: 12000,
                description: '火山地狱的领主'
            },
            4: {
                name: '🧊 冰霜巨人',
                hp: 1900,
                width: 95,
                height: 85,
                color: '#74b9ff',
                attackSpeed: 25,
                moveSpeed: 1,
                score: 15000,
                description: '冰封雪域的守护者'
            },
            5: {
                name: '🚀 终极战舰',
                hp: 2600,
                width: 110,
                height: 90,
                color: '#a29bfe',
                attackSpeed: 18,
                moveSpeed: 1.5,
                score: 20000,
                description: '星际要塞的最终兵器'
            }
        };

        const config = configs[level] || configs[1];
        
        this.boss = {
            x: canvasWidth / 2,
            y: -80,
            targetY: 80,
            width: config.width,
            height: config.height,
            hp: config.hp,
            maxHp: config.hp,
            color: config.color,
            name: config.name,
            score: config.score,
            description: config.description,
            active: true,
            moveSpeed: config.moveSpeed,
            attackSpeed: config.attackSpeed,
            level: level,
            enterAnim: 0,
            flashTimer: 0
        };

        this.active = true;
        this.phase = 0;
        this.phaseTimer = 0;
        this.moveTimer = 0;
        this.attackTimer = 0;
        this.attackPattern = 0;

        return this.boss;
    }

    /**
     * 更新Boss
     */
    update(bulletSystem, player, canvasWidth, canvasHeight) {
        if (!this.active || !this.boss) return;

        const boss = this.boss;

        // 入场动画
        if (boss.y < boss.targetY) {
            boss.y += 2;
            boss.enterAnim += 0.05;
            return;
        }

        // 闪烁计时
        if (boss.flashTimer > 0) boss.flashTimer--;

        // 移动
        this.moveTimer++;
        boss.x += Math.sin(this.moveTimer * 0.02) * boss.moveSpeed;
        boss.x = Math.max(boss.width / 2, Math.min(canvasWidth - boss.width / 2, boss.x));

        // 攻击
        this.attackTimer++;
        if (this.attackTimer >= boss.attackSpeed) {
            this.attackTimer = 0;
            this._executeAttack(bulletSystem, player, canvasWidth, canvasHeight);
        }

        // 阶段变化
        const hpPercent = boss.hp / boss.maxHp;
        const newPhase = hpPercent < 0.3 ? 2 : (hpPercent < 0.6 ? 1 : 0);
        if (newPhase !== this.phase) {
            this.phase = newPhase;
            this.attackTimer = 0;
            boss.attackSpeed = Math.max(10, boss.attackSpeed - 5);
        }
    }

    /**
     * 执行攻击
     */
    _executeAttack(bulletSystem, player, canvasWidth, canvasHeight) {
        const boss = this.boss;
        const level = boss.level;

        switch (level) {
            case 1: this._attackLevel1(bulletSystem, player); break;
            case 2: this._attackLevel2(bulletSystem, player); break;
            case 3: this._attackLevel3(bulletSystem, player, canvasWidth, canvasHeight); break;
            case 4: this._attackLevel4(bulletSystem, player, canvasWidth, canvasHeight); break;
            case 5: this._attackLevel5(bulletSystem, player, canvasWidth, canvasHeight); break;
        }
    }

    /**
     * 第1关Boss攻击 - 巨钳蟹：直线弹+扇形弹
     */
    _attackLevel1(bulletSystem, player) {
        if (this.phase === 0) {
            bulletSystem.fireEnemy(this.boss.x, this.boss.y + this.boss.height / 2, 0, 4, '#e17055', 1);
        } else {
            for (let i = -1; i <= 1; i++) {
                const angle = Math.PI / 2 + i * 0.3;
                bulletSystem.fireEnemy(
                    this.boss.x, this.boss.y + this.boss.height / 2,
                    Math.cos(angle) * 3, Math.sin(angle) * 3,
                    '#e17055', 1
                );
            }
        }
    }

    /**
     * 第2关Boss攻击 - 巨蜂王：召唤小兵+散射
     */
    _attackLevel2(bulletSystem, player) {
        if (this.attackTimer % 3 === 0) {
            this.spawnMinion = true;
        }
        for (let i = -2; i <= 2; i++) {
            const angle = Math.PI / 2 + i * 0.2;
            bulletSystem.fireEnemy(
                this.boss.x, this.boss.y + this.boss.height / 2,
                Math.cos(angle) * 2.5, Math.sin(angle) * 2.5,
                '#fdcb6e', 1
            );
        }
    }

    /**
     * 第3关Boss攻击 - 熔岩龙：扇形弹幕+地面喷火
     */
    _attackLevel3(bulletSystem, player, canvasWidth, canvasHeight) {
        const count = 5 + this.phase * 2;
        for (let i = 0; i < count; i++) {
            const angle = Math.PI / 2 - 0.6 + (i / (count - 1)) * 1.2;
            bulletSystem.fireEnemy(
                this.boss.x, this.boss.y + this.boss.height / 2,
                Math.cos(angle) * 3, Math.sin(angle) * 3,
                '#ff6348', 1
            );
        }
        if (this.phase >= 1) {
            const fireX = Math.random() * (canvasWidth - 40) + 20;
            bulletSystem.fireEnemy(fireX, canvasHeight - 20, 0, -3, '#ffa502', 1);
        }
    }

    /**
     * 第4关Boss攻击 - 冰霜巨人：全屏冰刺+减速弹
     */
    _attackLevel4(bulletSystem, player, canvasWidth, canvasHeight) {
        if (this.attackTimer % 2 === 0) {
            const spikeX = Math.random() * (canvasWidth - 20) + 10;
            bulletSystem.fireEnemy(spikeX, -10, 0, 5, '#74b9ff', 1);
        }
        if (this.phase >= 1) {
            const dx = player.x - this.boss.x;
            const dy = player.y - this.boss.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0) {
                bulletSystem.fireEnemy(
                    this.boss.x, this.boss.y + this.boss.height / 2,
                    (dx / dist) * 2.5, (dy / dist) * 2.5,
                    '#0984e3', 1
                );
            }
        }
    }

    /**
     * 第5关Boss攻击 - 终极战舰：多阶段密集弹幕
     */
    _attackLevel5(bulletSystem, player, canvasWidth, canvasHeight) {
        const patterns = [this._patternSpiral, this._patternCross, this._patternCircle];
        const pattern = patterns[this.phase % patterns.length];
        pattern.call(this, bulletSystem, player, canvasWidth, canvasHeight);
    }

    _patternSpiral(bulletSystem, player, canvasWidth) {
        const angle = this.attackTimer * 0.3;
        for (let i = 0; i < 3; i++) {
            const a = angle + i * Math.PI * 2 / 3;
            bulletSystem.fireEnemy(
                this.boss.x, this.boss.y + this.boss.height / 2,
                Math.cos(a) * 3, Math.sin(a) * 3,
                '#a29bfe', 1
            );
        }
    }

    _patternCross(bulletSystem, player, canvasWidth) {
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            bulletSystem.fireEnemy(
                this.boss.x, this.boss.y + this.boss.height / 2,
                Math.cos(angle) * 3, Math.sin(angle) * 3,
                '#6c5ce7', 1
            );
        }
    }

    _patternCircle(bulletSystem, player, canvasWidth, canvasHeight) {
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + this.attackTimer * 0.1;
            const startX = canvasWidth / 2 + Math.cos(angle) * 200;
            const startY = canvasHeight / 2 + Math.sin(angle) * 200;
            const dx = canvasWidth / 2 - startX;
            const dy = canvasHeight / 2 - startY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0) {
                bulletSystem.fireEnemy(
                    startX, startY,
                    (dx / dist) * 2, (dy / dist) * 2,
                    '#a29bfe', 1
                );
            }
        }
    }

    /**
     * 绘制Boss - 纯几何图形
     */
    draw(ctx) {
        if (!this.active || !this.boss) return;

        const boss = this.boss;
        ctx.save();

        // 入场动画
        if (boss.y < boss.targetY) {
            ctx.globalAlpha = Math.min(1, boss.enterAnim);
        }

        const x = boss.x;
        const y = boss.y;

        // 受伤闪烁
        if (boss.flashTimer > 0 && boss.flashTimer % 4 < 2) {
            ctx.globalAlpha = 0.5;
        }

        // Boss光晕
        ctx.shadowBlur = 30;
        ctx.shadowColor = boss.color;

        // 几何绘制Boss
        switch (boss.level) {
            case 1: this._drawBoss1(ctx, x, y, boss); break;
            case 2: this._drawBoss2(ctx, x, y, boss); break;
            case 3: this._drawBoss3(ctx, x, y, boss); break;
            case 4: this._drawBoss4(ctx, x, y, boss); break;
            case 5: this._drawBoss5(ctx, x, y, boss); break;
        }

        // Boss名称
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(boss.name, x, y - boss.height / 2 - 15);

        ctx.restore();
    }

    /**
     * 绘制第1关Boss - 巨钳蟹
     */
    _drawBoss1(ctx, x, y, boss) {
        ctx.fillStyle = '#e17055';
        ctx.beginPath();
        ctx.ellipse(x, y, 30, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d63031';
        ctx.beginPath();
        ctx.ellipse(x - 35, y + 5, 15, 10, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 35, y + 5, 15, 10, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - 10, y - 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 10, y - 10, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d3436';
        ctx.beginPath();
        ctx.arc(x - 10, y - 10, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 10, y - 10, 3, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 绘制第2关Boss - 巨蜂王
     */
    _drawBoss2(ctx, x, y, boss) {
        ctx.fillStyle = 'rgba(253, 203, 110, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x - 25, y - 10, 20, 12, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + 25, y - 10, 20, 12, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fdcb6e';
        ctx.beginPath();
        ctx.ellipse(x, y, 25, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d3436';
        for (let i = -1; i <= 1; i++) {
            ctx.fillRect(x - 20, y + i * 10 - 3, 40, 6);
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - 8, y - 15, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 8, y - 15, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e17055';
        ctx.beginPath();
        ctx.arc(x - 8, y - 15, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 8, y - 15, 2.5, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 绘制第3关Boss - 熔岩龙
     */
    _drawBoss3(ctx, x, y, boss) {
        ctx.fillStyle = '#ff6348';
        ctx.beginPath();
        ctx.moveTo(x, y - 35);
        ctx.lineTo(x + 40, y);
        ctx.lineTo(x + 30, y + 30);
        ctx.lineTo(x, y + 20);
        ctx.lineTo(x - 30, y + 30);
        ctx.lineTo(x - 40, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e17055';
        ctx.beginPath();
        ctx.moveTo(x - 20, y - 10);
        ctx.lineTo(x - 50, y - 30);
        ctx.lineTo(x - 40, y);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + 20, y - 10);
        ctx.lineTo(x + 50, y - 30);
        ctx.lineTo(x + 40, y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(x - 10, y - 15, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 10, y - 15, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2d3436';
        ctx.beginPath();
        ctx.arc(x - 10, y - 15, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 10, y - 15, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 绘制第4关Boss - 冰霜巨人
     */
    _drawBoss4(ctx, x, y, boss) {
        ctx.fillStyle = '#74b9ff';
        ctx.fillRect(x - 25, y - 30, 50, 60);
        ctx.fillRect(x - 20, y - 45, 40, 25);
        ctx.fillRect(x - 40, y - 15, 20, 40);
        ctx.fillRect(x + 20, y - 15, 20, 40);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 5; i++) {
            const cx = x - 15 + i * 8;
            const cy = y - 20 + Math.sin(i * 2) * 10;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 5);
            ctx.lineTo(cx + 3, cy);
            ctx.lineTo(cx, cy + 5);
            ctx.lineTo(cx - 3, cy);
            ctx.closePath();
            ctx.fill();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - 8, y - 35, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 8, y - 35, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0984e3';
        ctx.beginPath();
        ctx.arc(x - 8, y - 35, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + 8, y - 35, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    /**
     * 绘制第5关Boss - 终极战舰
     */
    _drawBoss5(ctx, x, y, boss) {
        ctx.fillStyle = '#a29bfe';
        ctx.beginPath();
        ctx.moveTo(x, y - 40);
        ctx.lineTo(x + 50, y - 10);
        ctx.lineTo(x + 45, y + 30);
        ctx.lineTo(x, y + 20);
        ctx.lineTo(x - 45, y + 30);
        ctx.lineTo(x - 50, y - 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#6c5ce7';
        ctx.fillRect(x - 30, y - 5, 15, 20);
        ctx.fillRect(x + 15, y - 5, 15, 20);
        ctx.fillStyle = '#ffd700';
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ffd700';
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 35, y - 20);
        ctx.lineTo(x + 35, y - 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 40, y);
        ctx.lineTo(x + 40, y);
        ctx.stroke();
    }

    /**
     * 受到伤害
     */
    takeDamage(damage) {
        if (!this.active || !this.boss) return false;
        
        this.boss.hp -= damage;
        this.boss.flashTimer = 10;

        if (this.boss.hp <= 0) {
            this.boss.hp = 0;
            this.active = false;
            return true;
        }
        return false;
    }

    /**
     * 获取Boss碰撞矩形
     */
    getRect() {
        if (!this.boss) return null;
        return {
            x: this.boss.x - this.boss.width / 2,
            y: this.boss.y - this.boss.height / 2,
            width: this.boss.width,
            height: this.boss.height
        };
    }

    /**
     * 获取Boss血量百分比
     */
    getHpPercent() {
        if (!this.boss) return 0;
        return this.boss.hp / this.boss.maxHp;
    }

    /**
     * 清空Boss
     */
    clear() {
        this.boss = null;
        this.active = false;
    }
}
