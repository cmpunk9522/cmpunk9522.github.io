/**
 * 移动端触控系统
 */
class TouchControl {
    constructor(canvas) {
        this.canvas = canvas;
        this.active = false;
        this.touchPos = null;
        this.touchId = null;
        this.isTouching = false;
        this.autoFire = true;
        // 双击检测
        this.lastTapTime = 0;
        this.lastTapPos = { x: 0, y: 0 };
        this.doubleTapThreshold = 300; // 双击时间阈值(ms)
        this.doubleTapRadius = 60; // 双击位置半径(px)
        this.onDoubleTap = null; // 双击回调
        this._bindEvents();
    }

    _bindEvents() {
        // 触摸开始
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (!this.active) return;
            
            const touch = e.touches[0];
            if (!this.isTouching) {
                this.isTouching = true;
                this.touchId = touch.identifier;
                this.touchPos = this._getCanvasPos(touch);
            }
        }, { passive: false });

        // 触摸移动
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.active || !this.isTouching) return;

            for (const touch of e.changedTouches) {
                if (touch.identifier === this.touchId) {
                    this.touchPos = this._getCanvasPos(touch);
                    break;
                }
            }
        }, { passive: false });

        // 触摸结束
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!this.active) return;

            for (const touch of e.changedTouches) {
                if (touch.identifier === this.touchId) {
                    this.isTouching = false;
                    this.touchPos = null;
                    this.touchId = null;
                    
                    // 双击检测：记录抬起位置，判断是否双击
                    const pos = this._getCanvasPos(touch);
                    const now = Date.now();
                    const timeDiff = now - this.lastTapTime;
                    const dist = Math.hypot(pos.x - this.lastTapPos.x, pos.y - this.lastTapPos.y);
                    
                    if (timeDiff < this.doubleTapThreshold && dist < this.doubleTapRadius) {
                        // 检测到双击
                        if (this.onDoubleTap) {
                            this.onDoubleTap();
                        }
                        this.lastTapTime = 0;
                        this.lastTapPos = { x: 0, y: 0 };
                    } else {
                        this.lastTapTime = now;
                        this.lastTapPos = pos;
                    }
                    break;
                }
            }
        }, { passive: false });

        // 触摸取消
        this.canvas.addEventListener('touchcancel', (e) => {
            this.isTouching = false;
            this.touchPos = null;
            this.touchId = null;
        });

        // 鼠标支持（PC调试用）
        this.canvas.addEventListener('mousedown', (e) => {
            if (!this.active) return;
            this.isTouching = true;
            this.touchPos = this._getMousePos(e);
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (!this.active || !this.isTouching) return;
            this.touchPos = this._getMousePos(e);
        });

        this.canvas.addEventListener('mouseup', () => {
            this.isTouching = false;
            this.touchPos = null;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.isTouching = false;
            this.touchPos = null;
        });
    }

    _getCanvasPos(touch) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
            x: (touch.clientX - rect.left) * scaleX,
            y: (touch.clientY - rect.top) * scaleY
        };
    }

    _getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    /**
     * 获取触摸位置
     */
    getTouchPos() {
        return this.touchPos;
    }

    /**
     * 是否正在触摸
     */
    isActive() {
        return this.isTouching;
    }

    /**
     * 启用触控
     */
    enable() {
        this.active = true;
    }

    /**
     * 禁用触控
     */
    disable() {
        this.active = false;
        this.isTouching = false;
        this.touchPos = null;
    }

    /**
     * 检测是否为触摸设备
     */
    static isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }
}
