/**
 * 第2关配置 - 密林深处
 */
class Level2Config {
    static getConfig() {
        return {
            level: 2,
            name: '密林深处',
            background: 'level2',
            bossName: '巨蜂王',
            
            waves: [
                { enemies: 5, types: ['small', 'small', 'medium', 'small', 'small'], interval: 28 },
                { enemies: 6, types: ['small', 'medium', 'small', 'medium', 'small', 'small'], interval: 24 },
                { enemies: 7, types: ['medium', 'small', 'heavy', 'small', 'medium', 'small', 'small'], interval: 20 },
                { enemies: 8, types: ['small', 'medium', 'heavy', 'small', 'medium', 'heavy', 'small', 'small'], interval: 16 }
            ],

            boss: {
                hp: 50,
                attackSpeed: 45,
                moveSpeed: 2,
                phase2Threshold: 0.5
            },

            difficulty: {
                enemySpeed: 1.8,
                enemyFireRate: 0.3,
                bulletSpeed: 3.5
            }
        };
    }
}
