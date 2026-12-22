/**
 * 玩家飞机类 - 纯几何绘制
 */
class Player {
    constructor(canvas) {
        this.canvas = canvas;
        this.width = 36;
        this.height = 40;
        this.x = canvas.width / 2;
        this.y = canvas.height - 80;
        this.speed = 5;
        // 血条系统
        this.hp = 100;
        this.maxHp = 100;
        this.invincible = 0; // 无敌帧
        this.invincibleDuration = 60; // 1秒无敌
        this.active = true;
        this.energy = 0;
        this.maxEnergy = 100;
        this.energyGain = 2; // 每帧获得能量
        this.combo = 0;
        this.maxCombo = 0;
        this.comboTimer = 0;
        this.comboDuration = 120; // 2秒内继续连击
        this.shakeTimer = 0;
        this.shakeIntensity = 0;
        // 回血
        this.hpRegenTimer = 0;
        this.hpRegenDelay = 180; // 3秒不受伤害后开始回血
        this.hpRegenRate = 0.5; // 每帧回复0.5
    }

    /**
     * 重置玩家状态
     */
    reset() {
        this.x = this.canvas.width / 2;
        this.y = this.canvas.height - 80;
        this.hp = this.maxHp;
        this.invincible = 0;
        this.active = true;
        this.energy = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.comboTimer = 0;
        this.hpRegenTimer = 0;
    }

    /**
     * 更新玩家
     */
    update(keys, touchPos) {
        if (!this.active) return;

        // 无敌计时
        if (this.invincible > 0) {
            this.invincible--;
        }

        // 连击计时
        if (this.comboTimer > 0) {
            this.comboTimer--;
            if (this.comboTimer <= 0) {
                this.combo = 0;
            }
        }

        // 能量积累
        if (this.energy < this.maxEnergy) {
            this.energy += this.energyGain * 0.1;
        }

        // 屏幕震动
        if (this.shakeTimer > 0) {
            this.shakeTimer--;
        }

        // 移动
        if (touchPos) {
            // 触控移动
            const dx = touchPos.x - this.x;
            const dy = touchPos.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 5) {
                this.x += (dx / dist) * Math.min(this.speed * 1.2, dist);
                this.y += (dy / dist) * Math.min(this.speed * 1.2, dist);
            }
        } else {
            // 键盘移动
            if (keys['ArrowLeft'] || keys['KeyA']) this.x -= this.speed;
            if (keys['ArrowRight'] || keys['KeyD']) this.x += this.speed;
            if (keys['ArrowUp'] || keys['KeyW']) this.y -= this.speed;
            if (keys['ArrowDown'] || keys['KeyS']) this.y += this.speed;
        }

        // 边界限制
        this.x = Math.max(this.width / 2, Math.min(this.canvas.width - this.width / 2, this.x));
        this.y = Math.max(this.height / 2, Math.min(this.canvas.height - this.height / 2, this.y));
    }

    /**
     * 绘制玩家飞机 - 纯几何图形
     */
    draw(ctx, weaponInfo) {
        if (!this.active) return;

        // 无敌闪烁
        if (this.invincible > 0 && Math.floor(this.invincible / 5) % 2 === 0) {
            ctx.globalAlpha = 0.4;
        }

        ctx.save();
        const x = this.x;
        const y = this.y;

        // 引擎火焰
        const flameLen = 10 + Math.random() * 8;
        const flameGrad = ctx.createLinearGradient(x, y + 18, x, y + 18 + flameLen);
        flameGrad.addColorStop(0, 'rgba(100, 200, 255, 0.8)');
        flameGrad.addColorStop(0.5, 'rgba(100, 150, 255, 0.4)');
        flameGrad.addColorStop(1, 'rgba(100, 100, 255, 0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(x - 8, y + 18);
        ctx.lineTo(x, y + 18 + flameLen);
        ctx.lineTo(x + 8, y + 18);
        ctx.closePath();
        ctx.fill();

        // 飞机机身 - 几何绘制
        ctx.shadowBlur = 20;
        ctx.shadowColor = weaponInfo.color;

        // 主体 - 蓝色三角战机
        ctx.fillStyle = '#4a9eff';
        ctx.beginPath();
        ctx.moveTo(x, y - 20);           // 机头
        ctx.lineTo(x + 12, y + 5);       // 右翼
        ctx.lineTo(x + 8, y + 15);       // 右下
        ctx.lineTo(x, y + 18);           // 机尾
        ctx.lineTo(x - 8, y + 15);       // 左下
        ctx.lineTo(x - 12, y + 5);       // 左翼
        ctx.closePath();
        ctx.fill();

        // 驾驶舱
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.moveTo(x, y - 15);
        ctx.lineTo(x + 6, y + 2);
        ctx.lineTo(x, y + 5);
        ctx.lineTo(x - 6, y + 2);
        ctx.closePath();
        ctx.fill();

        // 机头灯
        ctx.fillStyle = 'rgba(100, 200, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(x, y - 8, 5, 0, Math.PI * 2);
        ctx.fill();

        // 护盾效果
        if (weaponInfo.isShield) {
            ctx.strokeStyle = `rgba(46, 213, 115, ${0.3 + Math.sin(Date.now() * 0.005) * 0.2})`;
            ctx.lineWidth = 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#2ed573';
            ctx.beginPath();
            ctx.arc(x, y, 28, 0, Math.PI * 2);
            ctx.stroke();
            
            for (let i = 0; i < weaponInfo.shieldHp; i++) {
                ctx.fillStyle = '#2ed573';
                ctx.beginPath();
                ctx.arc(x - 10 + i * 10, y + 28, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // 武器光效
        if (!weaponInfo.isBasic) {
            ctx.fillStyle = weaponInfo.color + '40';
            ctx.beginPath();
            ctx.arc(x, y - 22, 8, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
        ctx.globalAlpha = 1;
    }

    /**
     * 增加连击
     */
    addCombo() {
        this.combo++;
        this.comboTimer = this.comboDuration;
        if (this.combo > this.maxCombo) {
            this.maxCombo = this.combo;
        }
    }

    /**
     * 受到伤害（基于血条）
     * @param {number} damage - 伤害值
     * @returns {boolean} 是否死亡
     */
    takeDamage(damage = 20) {
        if (this.invincible > 0) return false;
        
        this.hp -= damage;
        this.invincible = this.invincibleDuration;
        this.shakeTimer = 15;
        this.shakeIntensity = 5;
        this.combo = 0;
        this.hpRegenTimer = 0; // 重置回血计时
        
        if (this.hp <= 0) {
            this.hp = 0;
            this.active = false;
            return true; // 死亡
        }
        return false; // 受伤但未死亡
    }

    /**
     * 回血更新（每帧调用）
     */
    updateRegen() {
        if (!this.active || this.hp >= this.maxHp) return;
        
        this.hpRegenTimer++;
        if (this.hpRegenTimer >= this.hpRegenDelay) {
            this.hp = Math.min(this.maxHp, this.hp + this.hpRegenRate);
        }
    }

    /**
     * 获取HP百分比
     */
    getHpPercent() {
        return this.hp / this.maxHp;
    }

    /**
     * 使用大招（消耗能量）
     */
    useUltimate() {
        if (this.energy >= this.maxEnergy) {
            this.energy = 0;
            return true;
        }
        return false;
    }

    /**
     * 回血
     * @param {number} amount - 回血量
     */
    heal(amount = 30) {
        this.hp = Math.min(this.maxHp, this.hp + amount);
    }

    /**
     * 获取碰撞矩形
     */
    getRect() {
        return {
            x: this.x - 10,
            y: this.y - 15,
            width: 20,
            height: 30
        };
    }
}
