/**
 * 背景系统 - 支持5种不同关卡背景，纯几何绘制
 */
class Background {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.scrollY = 0;
        this.scrollSpeed = 1;
        this.type = 'level1';
        this.stars = [];
        this.extraElements = [];
        this._initStars();
    }

    _initStars() {
        // 生成星空背景
        this.stars = [];
        for (let i = 0; i < 80; i++) {
            this.stars.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 2 + 0.5,
                alpha: Math.random() * 0.8 + 0.2
            });
        }
    }

    setLevel(levelNum) {
        this.type = 'level' + levelNum;
        this.scrollY = 0;
        this._initExtraElements(levelNum);
    }

    _initExtraElements(levelNum) {
        this.extraElements = [];
        const count = 20 + levelNum * 5;
        for (let i = 0; i < count; i++) {
            this.extraElements.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 3 + 1,
                speed: Math.random() * 1.5 + 0.5,
                alpha: Math.random() * 0.4 + 0.1,
                wobble: Math.random() * Math.PI * 2
            });
        }
    }

    update() {
        this.scrollY += this.scrollSpeed;
        // 更新星星
        for (const star of this.stars) {
            star.y += star.speed;
            if (star.y > this.height) {
                star.y = -2;
                star.x = Math.random() * this.width;
            }
        }
        // 更新额外元素
        for (const el of this.extraElements) {
            el.y += el.speed;
            el.wobble += 0.02;
            if (el.y > this.height) {
                el.y = -5;
                el.x = Math.random() * this.width;
            }
        }
    }

    draw() {
        const ctx = this.ctx;
        const w = this.width;
        const h = this.height;

        // 纯几何绘制背景
        switch (this.type) {
            case 'level1': this._drawLevel1(ctx, w, h); break;
            case 'level2': this._drawLevel2(ctx, w, h); break;
            case 'level3': this._drawLevel3(ctx, w, h); break;
            case 'level4': this._drawLevel4(ctx, w, h); break;
            case 'level5': this._drawLevel5(ctx, w, h); break;
            default: this._drawLevel1(ctx, w, h); break;
        }

        // 绘制星星
        for (const star of this.stars) {
            ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        }

        // 绘制关卡特色元素
        for (const el of this.extraElements) {
            this._drawExtraElement(ctx, el);
        }
    }

    /**
     * 第1关 - 晨曦海岸（金色日出+海浪）
     */
    _drawLevel1(ctx, w, h) {
        // 天空渐变 - 金色日出
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, '#1a0a2e');
        gradient.addColorStop(0.3, '#2d1b4e');
        gradient.addColorStop(0.5, '#e17055');
        gradient.addColorStop(0.7, '#fdcb6e');
        gradient.addColorStop(1, '#0984e3');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 太阳
        const sunY = (h * 0.35 + Math.sin(this.scrollY * 0.005) * 10);
        ctx.save();
        const sunGrad = ctx.createRadialGradient(w * 0.7, sunY, 5, w * 0.7, sunY, 60);
        sunGrad.addColorStop(0, 'rgba(255, 215, 0, 1)');
        sunGrad.addColorStop(0.3, 'rgba(255, 165, 0, 0.8)');
        sunGrad.addColorStop(1, 'rgba(255, 165, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(w * 0.7, sunY, 60, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 海浪
        ctx.save();
        for (let i = 0; i < 5; i++) {
            const waveY = h - 40 + i * 15 + Math.sin(this.scrollY * 0.02 + i * 1.5) * 5;
            ctx.fillStyle = `rgba(9, 132, 227, ${0.15 - i * 0.02})`;
            ctx.beginPath();
            ctx.moveTo(0, waveY);
            for (let x = 0; x <= w; x += 5) {
                const y = waveY + Math.sin(x * 0.03 + this.scrollY * 0.01 + i) * 8;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * 第2关 - 密林深处（绿色森林+落叶）
     */
    _drawLevel2(ctx, w, h) {
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, '#0a1a0a');
        gradient.addColorStop(0.3, '#0d2b0d');
        gradient.addColorStop(0.6, '#1a4a1a');
        gradient.addColorStop(1, '#2d5a2d');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 树木剪影
        ctx.save();
        for (let i = 0; i < 6; i++) {
            const treeX = i * (w / 5) + Math.sin(i * 2) * 20;
            const treeH = 80 + Math.sin(i * 3) * 30;
            ctx.fillStyle = `rgba(10, 30, 10, ${0.3 + i * 0.05})`;
            // 树干
            ctx.fillRect(treeX - 5, h - treeH, 10, treeH);
            // 树冠
            ctx.beginPath();
            ctx.arc(treeX, h - treeH - 10, 30 + Math.sin(i) * 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(treeX - 15, h - treeH + 5, 20, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(treeX + 15, h - treeH + 5, 20, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 藤蔓
        ctx.save();
        ctx.strokeStyle = 'rgba(30, 80, 30, 0.3)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
            const startX = Math.random() * w;
            ctx.beginPath();
            ctx.moveTo(startX, 0);
            for (let y = 0; y < h; y += 10) {
                const x = startX + Math.sin(y * 0.02 + i) * 20;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    /**
     * 第3关 - 火山地狱（红色岩浆+灰烬）
     */
    _drawLevel3(ctx, w, h) {
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, '#1a0000');
        gradient.addColorStop(0.3, '#3a0000');
        gradient.addColorStop(0.6, '#6a1a00');
        gradient.addColorStop(1, '#8a3a00');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 岩浆 glow
        ctx.save();
        const glowGrad = ctx.createRadialGradient(w / 2, h - 20, 10, w / 2, h - 20, w * 0.6);
        glowGrad.addColorStop(0, 'rgba(255, 100, 0, 0.3)');
        glowGrad.addColorStop(0.5, 'rgba(200, 50, 0, 0.1)');
        glowGrad.addColorStop(1, 'rgba(200, 50, 0, 0)');
        ctx.fillStyle = glowGrad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // 底部岩浆
        ctx.save();
        for (let i = 0; i < 4; i++) {
            const lavaY = h - 20 + i * 8 + Math.sin(this.scrollY * 0.03 + i * 2) * 4;
            ctx.fillStyle = `rgba(255, ${100 - i * 20}, 0, ${0.4 - i * 0.08})`;
            ctx.beginPath();
            ctx.moveTo(0, lavaY);
            for (let x = 0; x <= w; x += 4) {
                const y = lavaY + Math.sin(x * 0.04 + this.scrollY * 0.02 + i) * 6;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, h);
            ctx.lineTo(0, h);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * 第4关 - 冰封雪域（蓝色冰川+雪花）
     */
    _drawLevel4(ctx, w, h) {
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, '#0a0a2e');
        gradient.addColorStop(0.3, '#1a1a4e');
        gradient.addColorStop(0.6, '#2a3a6e');
        gradient.addColorStop(1, '#4a6a8e');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 极光
        ctx.save();
        for (let i = 0; i < 3; i++) {
            const auroraY = 50 + i * 40 + Math.sin(this.scrollY * 0.005 + i) * 20;
            ctx.fillStyle = `rgba(100, 200, 255, ${0.05 + i * 0.02})`;
            ctx.beginPath();
            ctx.moveTo(0, auroraY);
            for (let x = 0; x <= w; x += 5) {
                const y = auroraY + Math.sin(x * 0.02 + this.scrollY * 0.008 + i * 2) * 30;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, auroraY + 40);
            ctx.lineTo(0, auroraY + 40);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // 冰晶
        ctx.save();
        for (let i = 0; i < 10; i++) {
            const x = (i * 57 + 23) % w;
            const y = (i * 89 + 17) % h;
            ctx.strokeStyle = `rgba(200, 230, 255, ${0.1 + Math.sin(this.scrollY * 0.01 + i) * 0.05})`;
            ctx.lineWidth = 1;
            const size = 5 + Math.sin(i) * 3;
            for (let j = 0; j < 6; j++) {
                const angle = (j / 6) * Math.PI * 2 + this.scrollY * 0.002;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    /**
     * 第5关 - 星际要塞（紫色星空+星云）
     */
    _drawLevel5(ctx, w, h) {
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        gradient.addColorStop(0, '#0a001a');
        gradient.addColorStop(0.3, '#1a003a');
        gradient.addColorStop(0.6, '#2a005a');
        gradient.addColorStop(1, '#3a007a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        // 星云
        ctx.save();
        for (let i = 0; i < 3; i++) {
            const nebulaX = w * (0.2 + i * 0.3) + Math.sin(this.scrollY * 0.003 + i) * 30;
            const nebulaY = h * (0.3 + i * 0.2) + Math.cos(this.scrollY * 0.004 + i) * 20;
            const colors = ['rgba(100, 0, 200, 0.1)', 'rgba(200, 0, 100, 0.08)', 'rgba(0, 100, 200, 0.06)'];
            const grad = ctx.createRadialGradient(nebulaX, nebulaY, 5, nebulaX, nebulaY, 120);
            grad.addColorStop(0, colors[i]);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(nebulaX, nebulaY, 120, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 网格线（科幻感）
        ctx.save();
        ctx.strokeStyle = 'rgba(100, 50, 150, 0.08)';
        ctx.lineWidth = 1;
        const gridSize = 40;
        const offsetY = this.scrollY % gridSize;
        for (let y = -gridSize + offsetY; y < h + gridSize; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
        }
        for (let x = 0; x < w; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }
        ctx.restore();
    }

    _drawExtraElement(ctx, el) {
        switch (this.type) {
            case 'level1':
                // 海鸥
                ctx.fillStyle = `rgba(255, 255, 255, ${el.alpha * 0.5})`;
                ctx.beginPath();
                ctx.arc(el.x, el.y, el.size, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'level2':
                // 落叶
                ctx.fillStyle = `rgba(100, 180, 50, ${el.alpha * 0.6})`;
                ctx.save();
                ctx.translate(el.x, el.y);
                ctx.rotate(el.wobble);
                ctx.fillRect(-el.size, -el.size * 0.5, el.size * 2, el.size);
                ctx.restore();
                break;
            case 'level3':
                // 灰烬
                ctx.fillStyle = `rgba(200, 100, 50, ${el.alpha * 0.8})`;
                ctx.beginPath();
                ctx.arc(el.x, el.y, el.size * 0.5, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'level4':
                // 雪花
                ctx.fillStyle = `rgba(200, 230, 255, ${el.alpha * 0.7})`;
                ctx.beginPath();
                ctx.arc(el.x, el.y, el.size * 0.8, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'level5':
                // 流星
                ctx.strokeStyle = `rgba(200, 150, 255, ${el.alpha * 0.5})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(el.x, el.y);
                ctx.lineTo(el.x - el.size * 3, el.y + el.size * 3);
                ctx.stroke();
                break;
        }
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }
}