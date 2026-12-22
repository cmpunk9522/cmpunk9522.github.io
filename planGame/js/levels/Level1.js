/**
 * 第1关配置 - 晨曦海岸
 */
class Level1Config {
    static getConfig() {
        return {
            level: 1,
            name: '晨曦海岸',
            background: 'level1',
            bossName: '巨钳蟹',
            
            // 敌机波次配置
            waves: [
                { enemies: 4, types: ['small', 'small', 'small', 'small'], interval: 30 },
                { enemies: 5, types: ['small', 'small', 'medium', 'small', 'small'], interval: 25 },
                { enemies: 6, types: ['small', 'medium', 'small', 'medium', 'small', 'small'], interval: 20 },
                { enemies: 7, types: ['small', 'medium', 'small', 'heavy', 'small', 'medium', 'small'], interval: 18 }
            ],

            // Boss配置
            boss: {
                hp: 30,
                attackSpeed: 60,
                moveSpeed: 1.5,
                phase2Threshold: 0.5
            },

            // 难度参数
            difficulty: {
                enemySpeed: 1.5,
                enemyFireRate: 0,
                bulletSpeed: 3
            }
        };
    }
}
