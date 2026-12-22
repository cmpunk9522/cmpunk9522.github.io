/**
 * 游戏入口文件
 */
(function () {
    'use strict';

    // 等待DOM加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    function init() {
        const canvas = document.getElementById('gameCanvas');
        const ui = new UI();

        // 先加载图片资源，再启动游戏
        Assets.load(() => {
            const game = new Game(canvas, ui);

            // 显示开始界面
            ui.showStartScreen();
            game.sound.playBGM('menu');

            // 窗口大小变化适配
            function handleResize() {
                game.resize();
            }

            window.addEventListener('resize', handleResize);
            window.addEventListener('orientationchange', () => {
                setTimeout(handleResize, 300);
            });

            // 初始适配
            handleResize();

            // 启动游戏循环
            game.gameLoop(0);

            // 控制台调试
            console.log('🚀 星际征途 - 飞机大战 v1.0');
            console.log('🎮 PC: 方向键/WASD移动 | 空格射击 | E键大招 | ESC暂停');
            console.log('📱 移动: 触摸拖动控制 | 自动射击');
            console.log('💡 拾取武器宝箱获得强力武器！');
        });
    }
})();
