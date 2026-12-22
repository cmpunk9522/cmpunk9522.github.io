/**
 * 关卡管理器
 */
class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.maxLevel = 5;
        this.state = 'intro'; // intro, wave, boss, clear
        this.waveCount = 0;
        this.maxWaves = 4;
        this.waveTimer = 0;
        this.waveInterval = 240; // 4秒间隔
        this.introTimer = 0;
        this.clearTimer = 0;
        this.totalKills = 0;
        this.totalScore = 0;
        this.startTime = 0;
        this.bossSpawned = false;
    }

    /**
     * 开始关卡
     */
    startLevel(level) {
        this.currentLevel = level;
        this.state = 'intro';
        this.waveCount = 0;
        // 波次数随关卡递增：第1关4波，第5关8波
        this.maxWaves = 3 + level;
        this.waveTimer = 0;
        this.introTimer = 180; // 3秒展示
        this.clearTimer = 0;
        this.totalKills = 0;
        this.bossSpawned = false;
        this.startTime = Date.now();
    }

    /**
     * 更新关卡状态
     */
    update() {
        switch (this.state) {
            case 'intro':
                this.introTimer--;
                if (this.introTimer <= 0) {
                    this.state = 'wave';
                    this.waveTimer = 60; // 1秒后出第一波
                }
                break;

            case 'wave':
                this.waveTimer--;
                if (this.waveTimer <= 0 && this.waveCount < this.maxWaves) {
                    this.waveCount++;
                    // 波次间隔随关卡递增而缩短，但保持合理节奏
                    this.waveTimer = this.waveInterval - this.currentLevel * 5;
                    if (this.waveTimer < 90) this.waveTimer = 90;
                    return 'spawn_wave';
                }
                // 所有波次完成后，等待一段时间出Boss
                if (this.waveCount >= this.maxWaves && !this.bossSpawned) {
                    this.waveTimer--;
                    if (this.waveTimer <= -180) { // 等待3秒
                        this.state = 'boss';
                        this.bossSpawned = true;
                        return 'spawn_boss';
                    }
                }
                break;

            case 'boss':
                // Boss战中，由Game控制
                break;

            case 'clear':
                this.clearTimer--;
                if (this.clearTimer <= 0) {
                    return 'level_clear';
                }
                break;
        }
        return null;
    }

    /**
     * 标记Boss被击败
     */
    onBossDefeated() {
        this.state = 'clear';
        this.clearTimer = 180; // 3秒展示
    }

    /**
     * 获取关卡信息
     */
    getLevelInfo(level) {
        const infos = {
            1: {
                name: '🌅 晨曦海岸',
                title: '第 1 关',
                desc: '击败巨钳蟹，穿越晨曦海岸！',
                bossName: '🦀 巨钳蟹'
            },
            2: {
                name: '🌲 密林深处',
                title: '第 2 关',
                desc: '小心巨蜂王的毒刺！',
                bossName: '🐝 巨蜂王'
            },
            3: {
                name: '🌋 火山地狱',
                title: '第 3 关',
                desc: '在熔岩中与飞龙搏斗！',
                bossName: '🐉 熔岩龙'
            },
            4: {
                name: '❄️ 冰封雪域',
                title: '第 4 关',
                desc: '冰霜巨人的愤怒！',
                bossName: '🧊 冰霜巨人'
            },
            5: {
                name: '🌌 星际要塞',
                title: '第 5 关',
                desc: '终极战舰，最终决战！',
                bossName: '🚀 终极战舰'
            }
        };
        return infos[level] || infos[1];
    }

    /**
     * 计算评级
     */
    calculateGrade(player, totalScore, totalKills) {
        const time = (Date.now() - this.startTime) / 1000;
        let grade = 'C';
        let score = totalScore;

        // 基于时间、连击、击杀数评级
        if (time < 60 && player.maxCombo > 20 && totalKills > 30) grade = 'S';
        else if (time < 90 && player.maxCombo > 15 && totalKills > 20) grade = 'A';
        else if (time < 120 && player.maxCombo > 10 && totalKills > 15) grade = 'B';
        else grade = 'C';

        // 评级加成
        const gradeMultiplier = { 'S': 2, 'A': 1.5, 'B': 1.2, 'C': 1 };
        score = Math.floor(score * gradeMultiplier[grade]);

        return { grade, score, time: Math.floor(time) };
    }

    /**
     * 重置
     */
    reset() {
        this.currentLevel = 1;
        this.state = 'intro';
        this.waveCount = 0;
        this.bossSpawned = false;
        this.totalKills = 0;
        this.totalScore = 0;
    }
}
