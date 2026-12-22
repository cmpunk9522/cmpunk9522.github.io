/**
 * 武器系统 - 管理玩家武器类型和切换
 */
class Weapon {
    constructor() {
        this.types = {
            basic: {
                name: '基础子弹',
                color: '#4a9eff',
                icon: '🔫',
                duration: -1,
                fireRate: 8,
                bulletType: 'basic',
                description: '标准单发子弹'
            },
            double: {
                name: '双发弹',
                color: '#ff6b6b',
                icon: '🔥',
                duration: 600,
                fireRate: 7,
                bulletType: 'double',
                description: '同时发射两发子弹'
            },
            spread: {
                name: '散射弹',
                color: '#ffa502',
                icon: '💥',
                duration: 480,
                fireRate: 10,
                bulletType: 'spread',
                description: '扇形5发散弹'
            },
            laser: {
                name: '激光',
                color: '#00d2ff',
                icon: '⚡',
                duration: 360,
                fireRate: 4,
                bulletType: 'laser',
                description: '贯穿激光束'
            },
            shield: {
                name: '防护盾',
                color: '#2ed573',
                icon: '🛡️',
                duration: -1,
                fireRate: 8,
                bulletType: 'basic',
                description: '抵挡3次伤害',
                shieldHp: 3
            },
            homing: {
                name: '追踪弹',
                color: '#a29bfe',
                icon: '💫',
                duration: 540,
                fireRate: 10,
                bulletType: 'homing',
                description: '自动追踪敌人'
            },
            flame: {
                name: '火焰柱',
                color: '#ff4500',
                icon: '🔥',
                duration: 420,
                fireRate: 4,
                bulletType: 'flame',
                description: '发射宽大的火焰柱'
            }
        };

        this.currentType = 'basic';
        this.timer = 0;
        this.shieldHp = 0;
        this.fireCooldown = 0;
    }

    setWeapon(type) {
        if (!this.types[type]) return;
        this.currentType = type;
        const weapon = this.types[type];
        if (type === 'shield') {
            this.shieldHp = weapon.shieldHp;
            this.timer = -1;
        } else if (type === 'basic') {
            this.timer = -1;
            this.shieldHp = 0;
        } else {
            this.timer = weapon.duration;
            this.shieldHp = 0;
        }
        this.fireCooldown = 0;
    }

    update() {
        if (this.fireCooldown > 0) this.fireCooldown--;
        if (this.timer > 0) {
            this.timer--;
            if (this.timer <= 0) this.setWeapon('basic');
        }
    }

    canFire() {
        return this.fireCooldown <= 0;
    }

    fire(x, y, bulletSystem) {
        if (!this.canFire()) return [];
        const weapon = this.types[this.currentType];
        this.fireCooldown = weapon.fireRate;
        const bullets = [];

        switch (this.currentType) {
            case 'basic':
                bullets.push({ type: 'basic', x, y, angle: -Math.PI / 2 });
                break;
            case 'double':
                bullets.push({ type: 'double', x: x - 8, y, angle: -Math.PI / 2 });
                bullets.push({ type: 'double', x: x + 8, y, angle: -Math.PI / 2 });
                break;
            case 'spread':
                for (let i = -2; i <= 2; i++) {
                    bullets.push({ type: 'spread', x, y, angle: -Math.PI / 2 + i * 0.15 });
                }
                break;
            case 'laser':
                // 激光：只在第一次发射时设置光柱，后续只更新位置
                if (bulletSystem && !bulletSystem.laserBeam) {
                    bulletSystem.setLaserBeam(x, y, 720);
                }
                return [];
            case 'homing':
                bullets.push({ type: 'homing', x, y, angle: -Math.PI / 2 });
                break;
            case 'flame':
                bullets.push({ type: 'flame', x: x - 8, y, angle: -Math.PI / 2 });
                bullets.push({ type: 'flame', x: x + 8, y, angle: -Math.PI / 2 });
                break;
            default:
                bullets.push({ type: 'basic', x, y, angle: -Math.PI / 2 });
        }
        return bullets;
    }

    takeDamage() {
        if (this.currentType === 'shield') {
            if (this.shieldHp <= 0) {
                this.setWeapon('basic');
                return { tookDamage: true, shieldBlocked: false };
            }
            this.shieldHp--;
            if (this.shieldHp <= 0) this.setWeapon('basic');
            return { tookDamage: false, shieldBlocked: true };
        }
        return { tookDamage: true, shieldBlocked: false };
    }

    getCurrentInfo() {
        const weapon = this.types[this.currentType];
        return {
            name: weapon.name,
            color: weapon.color,
            icon: weapon.icon,
            timer: this.timer,
            duration: weapon.duration,
            shieldHp: this.shieldHp,
            isShield: this.currentType === 'shield',
            isBasic: this.currentType === 'basic'
        };
    }

    getTimerPercent() {
        const weapon = this.types[this.currentType];
        if (this.timer <= 0 || weapon.duration <= 0) return 1;
        return this.timer / weapon.duration;
    }

    reset() {
        this.currentType = 'basic';
        this.timer = -1;
        this.shieldHp = 0;
        this.fireCooldown = 0;
    }
}
