/**
 * 第5关配置 - 星际要塞
 */
class Level5Config {
    static getConfig() {
        return {
            level: 5,
            name: '星际要塞',
            background: 'level5',
            bossName: '终极战舰',
            
            waves: [
                { enemies: 8, types: ['medium', 'heavy', 'medium', 'heavy', 'small', 'medium', 'heavy', 'medium'], interval: 20 },
                { enemies: 9, types: ['heavy', 'medium', 'heavy', 'heavy', 'medium', 'small', 'heavy', 'medium', 'heavy'], interval: 16 },
                { enemies: 10, types: ['heavy', 'heavy', 'medium', 'heavy', 'heavy', 'medium', 'heavy', 'heavy', 'medium', 'small'], interval: 12 },
                { enemies: 12, types: ['heavy', 'heavy', 'heavy', 'medium', 'heavy', 'heavy', 'medium', 'heavy', 'heavy', 'medium', 'heavy', 'medium'], interval: 10 }
            ],

            boss: {
                hp: 150,
                attackSpeed: 20,
                moveSpeed: 1.5,
                phase2Threshold: 0.6
            },

            difficulty: {
                enemySpeed: 3,
                enemyFireRate: 0.7,
                bulletSpeed: 5
            }
        };
    }
}
