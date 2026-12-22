/**
 * 图片资源管理器 - 预加载游戏内所有图片素材
 */
const Assets = {
    images: {},
    _paths: {
        player: 'assets/images/player.png',
        enemy_small: 'assets/images/enemy_small.png',
        enemy_medium: 'assets/images/enemy_medium.png',
        enemy_heavy: 'assets/images/enemy_heavy.png',
        boss_crab: 'assets/images/boss_crab.png',
        boss_bee: 'assets/images/boss_bee.png',
        boss_dragon: 'assets/images/boss_dragon.png',
        boss_giant: 'assets/images/boss_giant.png',
        boss_ship: 'assets/images/boss_ship.png',
        bullet_basic: 'assets/images/bullet_basic.png',
        bullet_double: 'assets/images/bullet_double.png',
        bullet_spread: 'assets/images/bullet_spread.png',
        bullet_homing: 'assets/images/bullet_homing.png',
        enemy_bullet_red: 'assets/images/enemy_bullet_red.png',
        enemy_bullet_blue: 'assets/images/enemy_bullet_blue.png',
        powerup_double: 'assets/images/powerup_double.png',
        powerup_spread: 'assets/images/powerup_spread.png',
        powerup_laser: 'assets/images/powerup_laser.png',
        powerup_shield: 'assets/images/powerup_shield.png',
        powerup_homing: 'assets/images/powerup_homing.png',
        powerup_flame: 'assets/images/powerup_flame.png',
        powerup_health: 'assets/images/powerup_health.png',
        bg_level1: 'assets/images/bg_level1.png',
        bg_level2: 'assets/images/bg_level2.png',
        bg_level3: 'assets/images/bg_level3.png',
        bg_level4: 'assets/images/bg_level4.png',
        bg_level5: 'assets/images/bg_level5.png'
    },

    /**
     * 加载全部图片，完成后回调
     * @param {Function} onReady
     */
    load(onReady) {
        for (let i = 1; i <= 7; i++) {
            this._paths['flame_' + i] = 'assets/images/flame_' + i + '.png';
        }

        const keys = Object.keys(this._paths);
        let pending = keys.length;
        const done = () => {
            pending--;
            if (pending <= 0) onReady();
        };

        for (const key of keys) {
            const img = new Image();
            img.onload = () => {
                this.images[key] = img;
                done();
            };
            img.onerror = () => {
                console.warn('图片加载失败: ' + this._paths[key]);
                done();
            };
            img.src = this._paths[key];
        }
    },

    /**
     * 获取已加载的图片，未加载/失败返回 null
     */
    img(key) {
        return this.images[key] || null;
    }
};
