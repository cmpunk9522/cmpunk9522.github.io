/**
 * 第4关配置 - 冰封雪域
 */
class Level4Config {
    static getConfig() {
        return {
            level: 4,
            name: '冰封雪域',
            background: 'level4',
            bossName: '冰霜巨人',
            
            waves: [
                { enemies: 7, types: ['small', 'medium', 'medium', 'small', 'heavy', 'small', 'medium'], interval: 22 },
                { enemies: 8, types: ['medium', 'heavy', 'small', 'medium', 'heavy', 'small', 'medium', 'small'], interval: 18 },
                { enemies: 9, types: ['heavy', 'medium', 'heavy', 'medium', 'small', 'heavy', 'medium', 'small', 'medium'], interval: 15 },
                { enemies: 10, types: ['heavy', 'heavy', 'medium', 'heavy', 'medium', 'heavy', 'small', 'medium', 'heavy', 'medium'], interval: 12 }
            ],

            boss: {
                hp: 100,
                attackSpeed: 30,
                moveSpeed: 1,
                phase2Threshold: 0.5
            },

            difficulty: {
                enemySpeed: 2.5,
                enemyFireRate: 0.6,
                bulletSpeed: 4.5
            }
        };
    }
}
