/**
 * 第3关配置 - 火山地狱
 */
class Level3Config {
    static getConfig() {
        return {
            level: 3,
            name: '火山地狱',
            background: 'level3',
            bossName: '熔岩龙',
            
            waves: [
                { enemies: 6, types: ['small', 'medium', 'small', 'medium', 'small', 'small'], interval: 25 },
                { enemies: 7, types: ['medium', 'small', 'heavy', 'medium', 'small', 'medium', 'small'], interval: 22 },
                { enemies: 8, types: ['medium', 'heavy', 'small', 'medium', 'heavy', 'small', 'medium', 'small'], interval: 18 },
                { enemies: 9, types: ['heavy', 'medium', 'heavy', 'small', 'medium', 'heavy', 'small', 'medium', 'small'], interval: 15 }
            ],

            boss: {
                hp: 80,
                attackSpeed: 35,
                moveSpeed: 1.2,
                phase2Threshold: 0.5
            },

            difficulty: {
                enemySpeed: 2.2,
                enemyFireRate: 0.5,
                bulletSpeed: 4
            }
        };
    }
}
