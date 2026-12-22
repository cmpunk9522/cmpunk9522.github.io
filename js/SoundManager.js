/**
 * 音效管理 - 文件音效 + 背景音乐
 * 浏览器不支持 Ogg Vorbis 时（如旧版 Safari）自动回退到 Web Audio 合成音
 */
class SoundManager {
    constructor() {
        this.enabled = true;
        this.musicEnabled = true;
        this.sfxVolume = 0.7;
        this.musicVolume = 0.35;
        this.ctx = null;

        this._sfxDefs = {
            shoot_basic: { files: ['assets/audio/sfx/shoot_basic.ogg'], volume: 0.45, throttle: 45 },
            shoot_double: { files: ['assets/audio/sfx/shoot_double.ogg'], volume: 0.45, throttle: 45 },
            shoot_spread: { files: ['assets/audio/sfx/shoot_spread.ogg'], volume: 0.5, throttle: 45 },
            shoot_homing: { files: ['assets/audio/sfx/shoot_homing.ogg'], volume: 0.5, throttle: 45 },
            shoot_flame: { files: ['assets/audio/sfx/shoot_flame.ogg'], volume: 0.32, throttle: 100 },
            pickup: { files: ['assets/audio/sfx/pickup.ogg'], volume: 0.6 },
            hit: { files: ['assets/audio/sfx/hit.ogg'], volume: 0.65 },
            shield_hit: { files: ['assets/audio/sfx/shield_hit.ogg'], volume: 0.6 },
            explosion: {
                files: [
                    'assets/audio/sfx/explosion_0.ogg',
                    'assets/audio/sfx/explosion_1.ogg',
                    'assets/audio/sfx/explosion_2.ogg'
                ],
                volume: 0.5,
                throttle: 50
            },
            boss_explosion: {
                files: ['assets/audio/sfx/boss_explosion.ogg', 'assets/audio/sfx/explosion_big.ogg'],
                volume: 0.8,
                layered: true
            },
            boss_appear: { files: ['assets/audio/sfx/boss_appear.ogg'], volume: 0.7 },
            ultimate: { files: ['assets/audio/sfx/ultimate.ogg'], volume: 0.7 }
        };

        this._bgmSrc = {
            menu: 'assets/audio/bgm/menu.mp3',
            level: 'assets/audio/bgm/level.mp3',
            boss: 'assets/audio/bgm/boss.mp3'
        };

        this._canPlayOgg = false;
        this._bgmAudios = {};
        this._currentBgm = null;
        this._currentBgmName = null;
        this._pendingBgm = null;
        this._lastPlayed = {};

        this._init();
    }

    _init() {
        try {
            this._canPlayOgg = new Audio().canPlayType('audio/ogg; codecs="vorbis"') !== '';
        } catch (e) {
            this._canPlayOgg = false;
        }

        if (this._canPlayOgg) {
            for (const key in this._sfxDefs) {
                const def = this._sfxDefs[key];
                def.pool = [];
                def.poolIndex = 0;
                if (def.layered) {
                    for (const file of def.files) {
                        const a = new Audio(file);
                        a.preload = 'auto';
                        def.pool.push(a);
                    }
                } else {
                    const count = def.files.length > 1 ? def.files.length : 3;
                    for (let i = 0; i < count; i++) {
                        const a = new Audio(def.files[i % def.files.length]);
                        a.preload = 'auto';
                        def.pool.push(a);
                    }
                }
            }
        } else {
            try {
                this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.warn('Web Audio API not supported');
                this.enabled = false;
            }
        }

        // 浏览器自动播放限制：首次用户交互后补播被拦截的背景音乐
        const unlock = () => {
            window.removeEventListener('pointerdown', unlock);
            window.removeEventListener('keydown', unlock);
            window.removeEventListener('touchstart', unlock);
            if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
            if (this._pendingBgm) {
                const name = this._pendingBgm;
                this._pendingBgm = null;
                this.playBGM(name);
            }
        };
        window.addEventListener('pointerdown', unlock);
        window.addEventListener('keydown', unlock);
        window.addEventListener('touchstart', unlock);
    }

    /**
     * 恢复音频上下文（需要用户交互后调用）
     */
    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    _startAudio(a, volume) {
        try {
            a.pause();
            a.currentTime = 0;
            a.volume = Math.max(0, Math.min(1, volume));
            const p = a.play();
            if (p && p.catch) p.catch(() => {});
        } catch (e) { /* 忽略播放异常 */ }
    }

    /**
     * 播放文件音效，返回 false 表示应使用合成音回退
     */
    _playSfx(key) {
        if (!this.enabled || !this._canPlayOgg) return false;
        const def = this._sfxDefs[key];
        if (!def) return false;

        const now = performance.now();
        if (def.throttle && now - (this._lastPlayed[key] || 0) < def.throttle) return true;
        this._lastPlayed[key] = now;

        const volume = def.volume * this.sfxVolume;
        if (def.layered) {
            for (const a of def.pool) this._startAudio(a, volume);
        } else {
            const a = def.pool[def.poolIndex];
            def.poolIndex = (def.poolIndex + 1) % def.pool.length;
            this._startAudio(a, volume);
        }
        return true;
    }

    /**
     * 播放背景音乐
     * @param {string} name - menu / level / boss
     */
    playBGM(name) {
        if (!this.musicEnabled) return;
        if (!this._bgmSrc[name]) return;

        if (this._currentBgmName === name && this._currentBgm) {
            if (this._currentBgm.paused) {
                this.resumeBGM();
            }
            return;
        }

        this._stopCurrentBgm();
        let a = this._bgmAudios[name];
        if (!a) {
            a = new Audio(this._bgmSrc[name]);
            a.loop = true;
            a.preload = 'auto';
            a.addEventListener('error', () => {
                console.warn('背景音乐加载失败: ' + this._bgmSrc[name]);
            });
            this._bgmAudios[name] = a;
        }
        this._currentBgm = a;
        this._currentBgmName = name;
        a.currentTime = 0;
        a.volume = this.musicVolume;
        const p = a.play();
        if (p && p.catch) {
            p.catch(() => {
                this._pendingBgm = name;
            });
        }
    }

    pauseBGM() {
        if (this._currentBgm && !this._currentBgm.paused) {
            this._currentBgm.pause();
        }
    }

    resumeBGM() {
        if (!this._currentBgm || !this.musicEnabled) return;
        if (this._currentBgm.paused) {
            this._currentBgm.volume = this.musicVolume;
            const p = this._currentBgm.play();
            if (p && p.catch) {
                p.catch(() => {
                    this._pendingBgm = this._currentBgmName;
                });
            }
        }
    }

    stopBGM() {
        this._pendingBgm = null;
        this._stopCurrentBgm();
        this._currentBgm = null;
        this._currentBgmName = null;
    }

    _stopCurrentBgm() {
        if (this._currentBgm) {
            try {
                this._currentBgm.pause();
                this._currentBgm.currentTime = 0;
            } catch (e) { /* 忽略 */ }
        }
    }

    /**
     * 播放射击音效
     */
    playShoot(type = 'basic') {
        const key = this._sfxDefs['shoot_' + type] ? 'shoot_' + type : 'shoot_basic';
        if (this._playSfx(key)) return;
        this._synthShoot(type);
    }

    /**
     * 播放爆炸音效
     */
    playExplosion() {
        if (this._playSfx('explosion')) return;
        this._synthExplosion();
    }

    /**
     * 播放Boss爆炸音效
     */
    playBossExplosion() {
        if (this._playSfx('boss_explosion')) return;
        this._synthBossExplosion();
    }

    /**
     * 播放拾取道具音效
     */
    playPickup() {
        if (this._playSfx('pickup')) return;
        this._synthPickup();
    }

    /**
     * 播放受伤音效
     */
    playHit() {
        if (this._playSfx('hit')) return;
        this._synthHit();
    }

    /**
     * 播放护盾抵挡音效
     */
    playShieldHit() {
        if (this._playSfx('shield_hit')) return;
        this._synthShieldHit();
    }

    /**
     * 播放大招音效
     */
    playUltimate() {
        if (this._playSfx('ultimate')) return;
        this._synthUltimate();
    }

    /**
     * 播放Boss登场音效
     */
    playBossAppear() {
        if (this._playSfx('boss_appear')) return;
        this._synthBossAppear();
    }

    /**
     * 切换音效开关
     */
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    // ================= Web Audio 合成音回退 =================

    _synthTone(type, freqStart, freqEnd, freqMid, duration, volume, wave) {
        if (!this.enabled || !this.ctx) return;
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = wave || 'sine';
        osc.frequency.setValueAtTime(freqStart, t);
        if (freqMid) {
            osc.frequency.exponentialRampToValueAtTime(freqMid, t + duration * 0.4);
            osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
        } else {
            osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
        }
        gain.gain.setValueAtTime(volume, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + duration);
    }

    _synthNoise(duration, volume, power) {
        if (!this.enabled || !this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, power || 1);
        }
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        source.connect(gain);
        gain.connect(this.ctx.destination);
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        source.start(this.ctx.currentTime);
    }

    _synthShoot(type = 'basic') {
        switch (type) {
            case 'basic':
                this._synthTone('sine', 800, 400, null, 0.05, 0.1);
                break;
            case 'laser':
                this._synthTone('sawtooth', 200, 800, null, 0.1, 0.08);
                break;
            default:
                this._synthTone('sine', 600, 300, null, 0.05, 0.08);
        }
    }

    _synthExplosion() {
        this._synthNoise(0.3, 0.15, 1);
    }

    _synthBossExplosion() {
        this._synthNoise(0.8, 0.25, 2);
    }

    _synthPickup() {
        this._synthTone('sine', 500, 1200, 1000, 0.2, 0.1);
    }

    _synthHit() {
        this._synthTone('square', 200, 100, null, 0.1, 0.12);
    }

    _synthShieldHit() {
        this._synthTone('triangle', 320, 160, null, 0.15, 0.12);
    }

    _synthUltimate() {
        this._synthTone('sawtooth', 200, 2000, null, 0.4, 0.15);
    }

    _synthBossAppear() {
        this._synthTone('sine', 200, 600, 400, 0.8, 0.15);
    }
}
