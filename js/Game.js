/**
 * 游戏核心类 - 管理游戏循环、状态、所有子系统
 */
class Game {
    constructor(canvas, ui) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ui = ui;
        
        // 游戏尺寸
        this.width = 480;
        this.height = 720;
        this.canvas.width = this.width;
        this.canvas.height = this.height;

        // 游戏状态
        this.state = 'menu'; // menu, playing, paused, levelIntro, result, gameOver
        this.score = 0;
        this.totalScore = 0;
        this.paused = false;
        this.gameOver = false;

        // 键盘状态
        this.keys = {};

        // 子系统
        this.background = new Background(canvas);
        this.particle = new Particle();
        this.bullet = new Bullet();
        this.weapon = new Weapon();
        this.powerUp = new PowerUp();
        this.player = new Player(canvas);
        this.enemy = new Enemy();
        this.boss = new Boss();
        this.levelManager = new LevelManager();
        this.sound = new SoundManager();
        this.touch = new TouchControl(canvas);
        this.touch.onDoubleTap = () => this._activateUltimate();

        // 帧率控制
        this.lastTime = 0;
        this.fps = 60;
        this.frameCount = 0;
        this.deltaTime = 0;

        // 屏幕震动
        this.screenShake = { x: 0, y: 0, intensity: 0 };

        // 大招状态
        this.ultimateActive = false;
        this.ultimateTimer = 0;

        // Boss召唤小兵标记
        this.bossSpawnMinion = false;

        this._bindKeyboard();
        this._bindUI();
    }

    _bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // 空格射击
            if (e.code === 'Space') {
                e.preventDefault();
            }
            
            // 大招（E键）
            if (e.code === 'KeyE' && this.state === 'playing') {
                this._activateUltimate();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    _bindUI() {
        // UI回调
        this.ui.onStartGame = () => this.startGame();
        this.ui.onTogglePause = () => this.togglePause();
        this.ui.onQuitGame = () => this.quitToMenu();
        this.ui.onNextLevel = () => this.nextLevel();
        this.ui.onRestart = () => this.startGame();
        this.ui.onUltimate = () => this._activateUltimate();
    }

    /**
     * 开始游戏
     */
    startGame() {
        this.sound.resume();
        
        // 重置所有状态
        this.score = 0;
        this.totalScore = 0;
        this.gameOver = false;
        this.paused = false;
        this.ultimateActive = false;
        this.ultimateTimer = 0;
        
        this.player.reset();
        this.weapon.reset();
        this.enemy.clear();
        this.boss.clear();
        this.bullet.clear();
        this.powerUp.clear();
        this.particle.clear();
        this.levelManager.reset();
        
        this.touch.enable();
        
        // 开始第1关
        this._startLevel(1);
    }

    /**
     * 开始指定关卡
     */
    _startLevel(level) {
        this.levelManager.startLevel(level);
        this.background.setLevel(level);
        
        // 清空敌人和子弹
        this.enemy.clear();
        this.boss.clear();
        this.bullet.clear();
        this.powerUp.clear();
        
        // 重置玩家位置和当前关卡分数
        this.score = 0;
        this.player.x = this.width / 2;
        this.player.y = this.height - 80;
        this.player.invincible = 60;
        
        // 显示关卡过渡
        const info = this.levelManager.getLevelInfo(level);
        this.ui.showLevelIntro(level, info);
        this.state = 'levelIntro';
        this.sound.playBGM('level');
    }

    /**
     * 切换暂停
     */
    togglePause() {
        if (this.state === 'playing') {
            this.paused = true;
            this.state = 'paused';
            this.ui.showPause();
            this.sound.pauseBGM();
        } else if (this.state === 'paused') {
            this.paused = false;
            this.state = 'playing';
            this.ui.hidePause();
            this.sound.resumeBGM();
        }
    }

    /**
     * 退出到菜单
     */
    quitToMenu() {
        this.paused = false;
        this.state = 'menu';
        this.ui.hidePause();
        this.ui.hideHUD();
        this.ui.showStartScreen();
        this.touch.disable();
        this.sound.playBGM('menu');
    }

    /**
     * 下一关
     */
    nextLevel() {
        if (this.levelManager.currentLevel >= this.levelManager.maxLevel) {
            // 通关
            this.quitToMenu();
        } else {
            this._startLevel(this.levelManager.currentLevel + 1);
        }
    }

    /**
     * 激活大招
     */
    _activateUltimate() {
        if (this.player.useUltimate()) {
            this.ultimateActive = true;
            this.ultimateTimer = 30; // 0.5秒
            this.sound.playUltimate();
            this.particle.createUltimateEffect(this.player.x, this.player.y);
            
            // 清屏效果：消灭所有敌机子弹
            this.bullet.enemyBullets = [];
            
            // 对场上所有敌机造成伤害
            for (const enemy of this.enemy.enemies) {
                if (enemy.active) {
                    enemy.hp -= 5;
                    this.particle.createExplosion(enemy.x, enemy.y, '#fff', 10);
                    if (enemy.hp <= 0) {
                        this.score += enemy.score;
                        this.levelManager.totalKills++;
                        this.particle.createExplosion(enemy.x, enemy.y, enemy.color, 20);
                    }
                }
            }
            this.enemy.enemies = this.enemy.enemies.filter(e => e.hp > 0);
            
            // 对Boss造成伤害
            if (this.boss.active) {
                const defeated = this.boss.takeDamage(10);
                this.particle.createExplosion(this.boss.boss.x, this.boss.boss.y, '#fff', 30);
                if (defeated) {
                    this._onBossDefeated();
                }
            }
        }
    }

    /**
     * 游戏主循环
     */
    update() {
        if (this.state === 'levelIntro') {
            // 关卡过渡倒计时
            this.levelManager.introTimer--;
            if (this.levelManager.introTimer <= 0) {
                this.state = 'playing';
                this.ui.hideLevelIntro();
                this.ui.showHUD();
            }
            return;
        }

        if (this.state !== 'playing') return;

        // 更新背景
        this.background.update();

        // 更新玩家
        const touchPos = this.touch.getTouchPos();
        this.player.update(this.keys, touchPos);

        // 更新武器
        this.weapon.update();

        // 自动射击（触控模式）或键盘射击
        const shouldFire = this.keys['Space'] || this.touch.isActive();
        if (shouldFire) {
            const bullets = this.weapon.fire(this.player.x, this.player.y - 20, this.bullet);
            for (const b of bullets) {
                this.bullet.firePlayer(b.x, b.y, b.type, b.angle);
            }
            if (bullets.length > 0) {
                this.sound.playShoot(this.weapon.currentType);
            }
        }

        // 更新激光束位置（跟随玩家）
        if (this.weapon.currentType === 'laser') {
            this.bullet.updateLaserBeam(this.player.x, this.player.y);
        } else {
            // 非激光武器时清除激光束
            this.bullet.clearLaserBeam();
        }

        // 更新关卡
        const levelAction = this.levelManager.update();
        if (levelAction === 'spawn_wave') {
            this.enemy.createWave(this.levelManager.currentLevel, this.levelManager.waveCount);
        } else if (levelAction === 'spawn_boss') {
            this.boss.createBoss(this.levelManager.currentLevel, this.width);
            this.sound.playBossAppear();
            this.sound.playBGM('boss');
        } else if (levelAction === 'level_clear') {
            this._onLevelClear();
        }

        // Boss召唤小兵
        if (this.boss.boss && this.boss.boss.spawnMinion) {
            this.boss.boss.spawnMinion = false;
            for (let i = 0; i < 3; i++) {
                this.enemy.createEnemy(
                    this.boss.boss.x + (Math.random() - 0.5) * 100,
                    this.boss.boss.y + 30,
                    'small',
                    this.levelManager.currentLevel
                );
            }
        }

        // 更新子弹
        this.bullet.update(this.width, this.height, this.enemy.enemies);

        // 更新敌机
        this.enemy.update(this.width, this.height, this.bullet);

        // 更新Boss
        this.boss.update(this.bullet, this.player, this.width, this.height);

        // 更新道具（传入画布宽度用于随机掉落）
        this.powerUp.update(this.width);

        // 更新粒子
        this.particle.update();

        // 碰撞检测：玩家子弹 vs 敌机
        const result = this.enemy.checkBulletCollisions(
            this.bullet, this.powerUp, this.particle, this.player
        );
        this.score += result.score;
        this.levelManager.totalKills += result.kills;
        if (result.kills > 0) this.sound.playExplosion();

        // 碰撞检测：玩家子弹 vs Boss
        if (this.boss.active && this.boss.boss) {
            for (let i = this.bullet.playerBullets.length - 1; i >= 0; i--) {
                const bullet = this.bullet.playerBullets[i];
                const bossRect = this.boss.getRect();
                if (bossRect && this._rectCollision(
                    { x: bullet.x - bullet.width / 2, y: bullet.y - bullet.height / 2, 
                      width: bullet.width, height: bullet.height },
                    bossRect
                )) {
                    const defeated = this.boss.takeDamage(bullet.damage);
                    if (!bullet.piercing) {
                        this.bullet.playerBullets.splice(i, 1);
                    }
                    this.particle.createExplosion(bullet.x, bullet.y, '#fff', 5);
                    
                    if (defeated) {
                        this._onBossDefeated();
                    }
                }
            }
        }

        // 碰撞检测：激光束 vs 敌机
        const laserRect = this.bullet.getLaserRect();
        if (laserRect) {
            for (let i = this.enemy.enemies.length - 1; i >= 0; i--) {
                const enemy = this.enemy.enemies[i];
                if (!enemy.active) continue;
                const enemyRect = {
                    x: enemy.x - enemy.width / 2,
                    y: enemy.y - enemy.height / 2,
                    width: enemy.width,
                    height: enemy.height
                };
                if (this._rectCollision(laserRect, enemyRect)) {
                    if (!this.bullet.laserBeam.hitEnemies.has(enemy)) {
                        this.bullet.laserBeam.hitEnemies.add(enemy);
                        enemy.hp -= this.bullet.laserBeam.damage;
                        this.particle.createExplosion(enemy.x, enemy.y, '#fff', 5);
                        if (enemy.hp <= 0) {
                            this.score += enemy.score * (1 + this.player.combo * 0.1);
                            this.levelManager.totalKills++;
                            this.player.addCombo();
                            this.particle.createExplosion(enemy.x, enemy.y, enemy.color, 20);
                            this.particle.createScoreText(enemy.x, enemy.y - 20,
                                `+${Math.floor(enemy.score * (1 + this.player.combo * 0.1))}`);
                            this.powerUp.tryDrop(enemy.x, enemy.y);
                            this.enemy.enemies.splice(i, 1);
                            this.sound.playExplosion();
                        }
                    }
                }
            }

            // 碰撞检测：激光束 vs Boss
            if (this.boss.active && this.boss.boss) {
                const bossRect = this.boss.getRect();
                if (bossRect && this._rectCollision(laserRect, bossRect)) {
                    if (!this.bullet.laserBeam.hitBoss) {
                        this.bullet.laserBeam.hitBoss = true;
                        const defeated = this.boss.takeDamage(this.bullet.laserBeam.damage);
                        this.particle.createExplosion(this.boss.boss.x, this.boss.boss.y, '#fff', 5);
                        if (defeated) {
                            this._onBossDefeated();
                        }
                    }
                }
            }
        }

        // 碰撞检测：玩家 vs 敌机（伤害30）
        const hitEnemy = this.enemy.checkPlayerCollision(this.player);
        if (hitEnemy) {
            this._onPlayerHit(30);
            hitEnemy.active = false;
        }

        // 碰撞检测：敌人子弹 vs 玩家（伤害15）
        for (let i = this.bullet.enemyBullets.length - 1; i >= 0; i--) {
            const b = this.bullet.enemyBullets[i];
            const playerRect = this.player.getRect();
            if (this._rectCollision(
                { x: b.x - b.width / 2, y: b.y - b.height / 2, width: b.width, height: b.height },
                playerRect
            )) {
                this.bullet.enemyBullets.splice(i, 1);
                this._onPlayerHit(15);
            }
        }

        // 碰撞检测：玩家 vs Boss（伤害25）
        if (this.boss.active && this.boss.boss) {
            const bossRect = this.boss.getRect();
            const playerRect = this.player.getRect();
            if (bossRect && this._rectCollision(bossRect, playerRect)) {
                this._onPlayerHit(25);
            }
        }

        // 玩家回血更新
        this.player.updateRegen();

        // 碰撞检测：玩家拾取道具
        const picked = this.powerUp.checkCollision(this.player);
        if (picked) {
            if (picked.type === 'health') {
                // 血包：回血
                this.player.heal(30);
                this.sound.playPickup();
                this.particle.createPickupEffect(picked.x, picked.y, '#ff4757');
                this.particle.createExplosion(this.player.x, this.player.y, '#ff4757', 10);
            } else {
                // 武器：切换武器
                this.weapon.setWeapon(picked.type);
                this.sound.playPickup();
                this.particle.createPickupEffect(picked.x, picked.y, picked.color);
                this.particle.createWeaponChangeEffect(this.player.x, this.player.y, picked.color);
            }
        }

        // 更新大招计时
        if (this.ultimateActive) {
            this.ultimateTimer--;
            if (this.ultimateTimer <= 0) {
                this.ultimateActive = false;
            }
        }

        // 屏幕震动
        if (this.player.shakeTimer > 0) {
            this.screenShake.x = (Math.random() - 0.5) * this.player.shakeIntensity;
            this.screenShake.y = (Math.random() - 0.5) * this.player.shakeIntensity;
        } else {
            this.screenShake.x = 0;
            this.screenShake.y = 0;
        }

        // 检查游戏结束
        if (!this.player.active) {
            this._onGameOver();
        }

        // 更新HUD
        this._updateHUD();
    }

    /**
     * 渲染
     */
    render() {
        const ctx = this.ctx;

        // 清屏
        ctx.clearRect(0, 0, this.width, this.height);

        // 屏幕震动偏移
        ctx.save();
        ctx.translate(this.screenShake.x, this.screenShake.y);

        // 绘制背景
        this.background.draw();

        if (this.state === 'playing' || this.state === 'paused') {
            // 绘制道具
            this.powerUp.draw(ctx);

            // 绘制敌机
            this.enemy.draw(ctx);

            // 绘制Boss
            this.boss.draw(ctx);

            // 绘制子弹
            this.bullet.draw(ctx);

            // 能量满时玩家周围发光
            if (this.player.energy >= 100) {
                ctx.save();
                ctx.shadowBlur = 30;
                ctx.shadowColor = '#ffd700';
                ctx.beginPath();
                ctx.arc(this.player.x, this.player.y, 30, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(255, 215, 0, ${0.3 + Math.sin(Date.now() * 0.01) * 0.2})`;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.restore();
            }

            // 绘制玩家
            const weaponInfo = this.weapon.getCurrentInfo();
            this.player.draw(ctx, weaponInfo);

            // 绘制粒子
            this.particle.draw(ctx);

            // 大招特效
            if (this.ultimateActive) {
                ctx.fillStyle = `rgba(100, 200, 255, ${this.ultimateTimer / 30 * 0.2})`;
                ctx.fillRect(0, 0, this.width, this.height);
            }
        }

        ctx.restore();
    }

    /**
     * 游戏循环
     */
    gameLoop(timestamp) {
        // 计算deltaTime
        this.deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        // 更新
        this.update();

        // 渲染
        this.render();

        // 继续循环
        requestAnimationFrame((t) => this.gameLoop(t));
    }

    /**
     * 玩家被击中
     * @param {number} damage - 伤害值
     */
    _onPlayerHit(damage = 20) {
        const result = this.weapon.takeDamage();
        if (result.tookDamage) {
            const died = this.player.takeDamage(damage);
            this.sound.playHit();
            this.particle.createExplosion(this.player.x, this.player.y, '#ff4757', 15);
            
            if (died) {
                this._onGameOver();
            }
        } else {
            // 护盾抵挡
            this.sound.playShieldHit();
            this.particle.createExplosion(this.player.x, this.player.y, '#2ed573', 10);
        }
    }

    /**
     * Boss被击败
     */
    _onBossDefeated() {
        this.sound.playBossExplosion();
        this.particle.createBossExplosion(this.boss.boss.x, this.boss.boss.y);
        
        // Boss掉落多个宝箱
        this.powerUp.forceDrop(this.boss.boss.x - 30, this.boss.boss.y);
        this.powerUp.forceDrop(this.boss.boss.x + 30, this.boss.boss.y);
        this.powerUp.forceDrop(this.boss.boss.x, this.boss.boss.y + 20);
        
        // 加分
        this.score += this.boss.boss.score;
        this.levelManager.totalKills++;
        
        this.levelManager.onBossDefeated();
    }

    /**
     * 关卡结算
     */
    _onLevelClear() {
        this.sound.stopBGM();
        const result = this.levelManager.calculateGrade(
            this.player, this.score, this.levelManager.totalKills
        );
        
        this.totalScore += result.score;
        this.ui.hideHUD();
        
        const isFinal = this.levelManager.currentLevel >= this.levelManager.maxLevel;
        this.ui.showResult(
            this.levelManager.currentLevel,
            result.grade,
            result.score,
            this.levelManager.totalKills,
            this.player.maxCombo,
            isFinal
        );
        
        this.state = 'result';
    }

    /**
     * 游戏结束
     */
    _onGameOver() {
        this.gameOver = true;
        this.state = 'gameOver';
        this.sound.stopBGM();
        this.ui.hideHUD();
        this.ui.showGameOver(this.totalScore + this.score, this.levelManager.currentLevel);
    }

    /**
     * 更新HUD
     */
    _updateHUD() {
        const weaponInfo = this.weapon.getCurrentInfo();
        this.ui.updateHUD({
            score: this.score,
            level: this.levelManager.currentLevel,
            hp: this.player.hp,
            maxHp: this.player.maxHp,
            hpPercent: this.player.getHpPercent(),
            weapon: {
                ...weaponInfo,
                timerPercent: this.weapon.getTimerPercent()
            },
            energy: this.player.energy,
            bossActive: this.boss.active,
            bossName: this.boss.boss ? this.boss.boss.name : '',
            bossHpPercent: this.boss.getHpPercent(),
            combo: this.player.combo,
            shieldHp: this.weapon.shieldHp,
            isShield: this.weapon.currentType === 'shield'
        });
    }

    /**
     * 矩形碰撞检测
     */
    _rectCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }

    /**
     * 窗口大小变化
     */
    resize() {
        const container = document.getElementById('gameContainer');
        const isMobile = window.innerWidth < 768;
        
        if (isMobile) {
            // 移动端：全屏显示，使用 CSS 控制
            container.style.width = '';
            container.style.height = '';
        } else {
            // PC端：保持比例居中
            const maxWidth = window.innerWidth;
            const maxHeight = window.innerHeight;
            const ratio = this.width / this.height;
            let width, height;
            
            if (maxWidth / maxHeight > ratio) {
                height = maxHeight;
                width = height * ratio;
            } else {
                width = maxWidth;
                height = width / ratio;
            }
            
            container.style.width = width + 'px';
            container.style.height = height + 'px';
        }
    }
}
