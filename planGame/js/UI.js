/**
 * UI界面系统 - 管理所有HTML界面交互
 */
class UI {
    constructor() {
        // 界面元素
        this.startScreen = document.getElementById('startScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        this.levelScreen = document.getElementById('levelScreen');
        this.resultScreen = document.getElementById('resultScreen');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.hud = document.getElementById('hud');
        this.bossHud = document.getElementById('bossHud');

        // HUD元素
        this.scoreDisplay = document.getElementById('scoreDisplay');
        this.levelDisplay = document.getElementById('levelDisplay');
        this.hpFill = document.getElementById('hpFill');
        this.hpText = document.getElementById('hpText');
        this.weaponDisplay = document.getElementById('weaponDisplay');
        this.weaponTimerBar = document.getElementById('weaponTimerBar');
        this.energyFill = document.getElementById('energyFill');
        this.energyText = document.getElementById('energyText');
        this.bossName = document.getElementById('bossName');
        this.bossHpFill = document.getElementById('bossHpFill');
        this.comboDisplay = document.getElementById('comboDisplay');
        this.comboCount = document.getElementById('comboCount');

        // 按钮
        this.startBtn = document.getElementById('startBtn');
        this.resumeBtn = document.getElementById('resumeBtn');
        this.quitBtn = document.getElementById('quitBtn');
        this.nextLevelBtn = document.getElementById('nextLevelBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.retryBtn = document.getElementById('retryBtn');

        // 关卡信息
        this.levelTitle = document.getElementById('levelTitle');
        this.levelName = document.getElementById('levelName');
        this.levelDesc = document.getElementById('levelDesc');

        // 结算信息
        this.resultTitle = document.getElementById('resultTitle');
        this.resultScore = document.getElementById('resultScore');
        this.resultGrade = document.getElementById('resultGrade');
        this.resultKills = document.getElementById('resultKills');
        this.resultCombo = document.getElementById('resultCombo');

        // 游戏结束信息
        this.finalScore = document.getElementById('finalScore');
        this.finalLevel = document.getElementById('finalLevel');

        // 大招按钮
        this.ultimateBtn = document.getElementById('ultimateBtn');
        this.ultimateReady = document.getElementById('ultimateReady');

        // 护盾指示器
        this.shieldIndicator = document.getElementById('shieldIndicator');

        this._bindEvents();
    }

    _bindEvents() {
        // 开始按钮
        this.startBtn.addEventListener('click', () => {
            if (this.onStartGame) this.onStartGame();
        });

        // 暂停按钮（ESC键）
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
                if (this.onTogglePause) this.onTogglePause();
            }
        });

        // 暂停界面按钮
        this.resumeBtn.addEventListener('click', () => {
            if (this.onTogglePause) this.onTogglePause();
        });

        this.quitBtn.addEventListener('click', () => {
            if (this.onQuitGame) this.onQuitGame();
        });

        // 结算按钮
        this.nextLevelBtn.addEventListener('click', () => {
            if (this.onNextLevel) this.onNextLevel();
        });

        this.restartBtn.addEventListener('click', () => {
            if (this.onRestart) this.onRestart();
        });

        // 游戏结束按钮
        this.retryBtn.addEventListener('click', () => {
            if (this.onRestart) this.onRestart();
        });

        // 大招按钮
        this.ultimateBtn.addEventListener('click', () => {
            if (this.onUltimate) this.onUltimate();
        });
    }

    /**
     * 显示开始界面
     */
    showStartScreen() {
        this._hideAll();
        this.startScreen.classList.remove('hidden');
    }

    /**
     * 显示HUD
     */
    showHUD() {
        this.hud.classList.remove('hidden');
    }

    /**
     * 隐藏HUD
     */
    hideHUD() {
        this.hud.classList.add('hidden');
    }

    /**
     * 显示暂停
     */
    showPause() {
        this.pauseScreen.classList.remove('hidden');
    }

    /**
     * 隐藏暂停
     */
    hidePause() {
        this.pauseScreen.classList.add('hidden');
    }

    /**
     * 显示关卡过渡
     */
    showLevelIntro(level, info) {
        this._hideAll();
        this.levelScreen.classList.remove('hidden');
        this.levelTitle.textContent = info.title;
        this.levelName.textContent = info.name;
        this.levelDesc.textContent = info.desc;
    }

    /**
     * 隐藏关卡过渡
     */
    hideLevelIntro() {
        this.levelScreen.classList.add('hidden');
    }

    /**
     * 显示结算
     */
    showResult(level, grade, score, kills, combo, isFinal) {
        this._hideAll();
        this.resultScreen.classList.remove('hidden');
        
        if (isFinal) {
            this.resultTitle.textContent = '🏆 恭喜通关！';
            this.nextLevelBtn.textContent = '返回首页';
        } else {
            this.resultTitle.textContent = '🎉 通关成功！';
            this.nextLevelBtn.textContent = '下一关';
        }
        
        this.resultScore.textContent = score;
        this.resultGrade.textContent = grade;
        this.resultGrade.style.color = grade === 'S' ? '#ffd700' : 
                                       grade === 'A' ? '#4a9eff' : 
                                       grade === 'B' ? '#2ed573' : '#aaa';
        this.resultKills.textContent = kills;
        this.resultCombo.textContent = combo;
    }

    /**
     * 显示游戏结束
     */
    showGameOver(score, level) {
        this._hideAll();
        this.gameOverScreen.classList.remove('hidden');
        this.finalScore.textContent = score;
        this.finalLevel.textContent = level;
    }

    /**
     * 更新HUD
     */
    updateHUD(gameState) {
        this.scoreDisplay.textContent = gameState.score;
        this.levelDisplay.textContent = gameState.level;

        // 玩家血条
        const hpPercent = gameState.hpPercent * 100;
        this.hpFill.style.width = hpPercent + '%';
        this.hpText.textContent = Math.ceil(gameState.hp);
        
        // 血条颜色随血量变化
        if (hpPercent > 60) {
            this.hpFill.style.background = 'linear-gradient(90deg, #2ed573, #7bed9f)';
        } else if (hpPercent > 30) {
            this.hpFill.style.background = 'linear-gradient(90deg, #ffa502, #ffd700)';
        } else {
            this.hpFill.style.background = 'linear-gradient(90deg, #ff4757, #ff6b6b)';
        }

        // 武器信息
        if (gameState.weapon) {
            this.weaponDisplay.textContent = gameState.weapon.icon + ' ' + gameState.weapon.name;
            this.weaponDisplay.style.color = gameState.weapon.color;
            
            // 武器计时条
            if (!gameState.weapon.isBasic && !gameState.weapon.isShield) {
                this.weaponTimerBar.innerHTML = '<div class="weapon-timer-fill" style="width: ' + (gameState.weapon.timerPercent * 100) + '%"></div>';
            } else {
                this.weaponTimerBar.innerHTML = '';
            }
        }

        // 能量条
        this.energyFill.style.width = gameState.energy + '%';
        this.energyText.textContent = Math.floor(gameState.energy) + '%';

        // Boss血条
        if (gameState.bossActive) {
            this.bossHud.classList.remove('hidden');
            this.bossName.textContent = gameState.bossName;
            this.bossHpFill.style.width = (gameState.bossHpPercent * 100) + '%';
        } else {
            this.bossHud.classList.add('hidden');
        }

        // 连击显示
        if (gameState.combo > 2) {
            this.comboDisplay.classList.remove('hidden');
            this.comboCount.textContent = gameState.combo;
        } else {
            this.comboDisplay.classList.add('hidden');
        }

        // 护盾指示器
        if (gameState.isShield && gameState.shieldHp > 0) {
            this.shieldIndicator.classList.remove('hidden');
            document.getElementById('shieldCount').textContent = gameState.shieldHp;
        } else {
            this.shieldIndicator.classList.add('hidden');
        }

        // 大招按钮状态
        this.updateUltimateButton(gameState.energy >= 100);
    }

    /**
     * 更新大招按钮状态
     * @param {boolean} ready - 大招是否就绪
     */
    updateUltimateButton(ready) {
        if (ready) {
            this.ultimateBtn.classList.add('ready');
            this.ultimateReady.classList.remove('hidden');
        } else {
            this.ultimateBtn.classList.remove('ready');
            this.ultimateReady.classList.add('hidden');
        }
    }

    /**
     * 隐藏所有界面
     */
    _hideAll() {
        this.startScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
        this.levelScreen.classList.add('hidden');
        this.resultScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
    }
}
