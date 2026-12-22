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

        // 优先使用关卡背景图，缺图时回退到深色底
        const bgImg = Assets.img('bg_' + this.type);
        if (bgImg) {
            ctx.drawImage(bgImg, 0, 0, w, h);
        } else {
            ctx.fillStyle = '#0a0a1e';
            ctx.fillRect(0, 0, w, h);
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