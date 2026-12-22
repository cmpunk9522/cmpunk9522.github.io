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
     * 绘制Boss - 精灵图绘制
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

        const keys = { 1: 'boss_crab', 2: 'boss_bee', 3: 'boss_dragon', 4: 'boss_giant', 5: 'boss_ship' };
        const img = Assets.img(keys[boss.level]);

        let drawH = boss.height;
        if (img) {
            const maxW = boss.width * 1.7;
            const maxH = boss.height * 1.7;
            const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
            const w = img.naturalWidth * scale;
            const h = img.naturalHeight * scale;
            drawH = h;
            ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
        }

        // Boss名称
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(boss.name, x, Math.max(y - drawH / 2 - 15, 16));

        ctx.restore();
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
