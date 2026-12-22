"""
生成游戏素材图片 - 卡通扁平风格
使用PIL生成所有游戏所需的PNG素材
"""
from PIL import Image, ImageDraw
import os

ASSETS_DIR = 'f:/planGame/assets/images'
os.makedirs(ASSETS_DIR, exist_ok=True)

import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def save_img(img, name):
    path = os.path.join(ASSETS_DIR, name)
    img.save(path, 'PNG')
    print(f'  OK {name}')

def draw_player():
    """玩家战机 - 蓝色卡通风格"""
    img = Image.new('RGBA', (64, 64), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(32, 4), (44, 22), (40, 38), (32, 42), (24, 38), (20, 22)], fill='#4a9eff', outline='#3a7ecc', width=2)
    d.polygon([(20, 22), (8, 34), (14, 38), (24, 30)], fill='#3a8eef', outline='#2a6ecc', width=1)
    d.polygon([(44, 22), (56, 34), (50, 38), (40, 30)], fill='#3a8eef', outline='#2a6ecc', width=1)
    d.ellipse([26, 14, 38, 26], fill='#7fc8ff', outline='#5aa8ee', width=1)
    d.polygon([(28, 42), (32, 54), (36, 42)], fill='#ffd700')
    d.polygon([(30, 42), (32, 50), (34, 42)], fill='#ff8c00')
    d.polygon([(32, 8), (38, 20), (32, 24), (26, 20)], fill=(255, 255, 255, 77))
    save_img(img, 'player.png')

def draw_enemy_small():
    """小型敌机 - 红色"""
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 36), (28, 18), (24, 10), (20, 6), (16, 10), (12, 18)], fill='#ff6b6b', outline='#e05555', width=2)
    d.polygon([(12, 18), (4, 26), (8, 30), (16, 24)], fill='#e05555')
    d.polygon([(28, 18), (36, 26), (32, 30), (24, 24)], fill='#e05555')
    d.ellipse([16, 12, 24, 20], fill='#ff9999')
    save_img(img, 'enemy_small.png')

def draw_enemy_medium():
    """中型敌机 - 橙色"""
    img = Image.new('RGBA', (48, 48), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(24, 44), (34, 22), (30, 12), (24, 6), (18, 12), (14, 22)], fill='#ffa502', outline='#e09000', width=2)
    d.polygon([(14, 22), (4, 32), (10, 36), (20, 28)], fill='#e09000')
    d.polygon([(34, 22), (44, 32), (38, 36), (28, 28)], fill='#e09000')
    d.ellipse([18, 14, 30, 26], fill='#ffc04d')
    d.rectangle([22, 28, 26, 38], fill='#cc7700')
    save_img(img, 'enemy_medium.png')

def draw_enemy_heavy():
    """重型敌机 - 深红"""
    img = Image.new('RGBA', (56, 56), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(28, 52), (40, 26), (36, 14), (28, 6), (20, 14), (16, 26)], fill='#ff4757', outline='#d03040', width=2)
    d.polygon([(16, 26), (4, 38), (10, 42), (22, 32)], fill='#d03040')
    d.polygon([(40, 26), (52, 38), (46, 42), (34, 32)], fill='#d03040')
    d.ellipse([20, 16, 36, 30], fill='#ff6b7a')
    d.rectangle([22, 32, 26, 44], fill='#aa2030')
    d.rectangle([30, 32, 34, 44], fill='#aa2030')
    save_img(img, 'enemy_heavy.png')

def draw_boss_crab():
    """第1关Boss - 巨钳蟹"""
    img = Image.new('RGBA', (120, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([20, 30, 100, 80], fill='#e17055', outline='#c05040', width=2)
    d.ellipse([2, 35, 30, 65], fill='#d63031', outline='#b02020', width=2)
    d.ellipse([2, 30, 20, 50], fill='#d63031', outline='#b02020', width=2)
    d.ellipse([90, 35, 118, 65], fill='#d63031', outline='#b02020', width=2)
    d.ellipse([100, 30, 118, 50], fill='#d63031', outline='#b02020', width=2)
    d.ellipse([35, 25, 50, 45], fill='white')
    d.ellipse([70, 25, 85, 45], fill='white')
    d.ellipse([38, 30, 47, 42], fill='#2d3436')
    d.ellipse([73, 30, 82, 42], fill='#2d3436')
    d.arc([40, 55, 80, 75], 0, 180, fill='#2d3436', width=2)
    for i, (dx, dy) in enumerate([(15, 70), (25, 78), (35, 82), (85, 82), (95, 78), (105, 70)]):
        d.line([(dx, dy), (dx + (-1 if i < 3 else 1) * 15, dy + 10)], fill='#c05040', width=3)
    save_img(img, 'boss_crab.png')

def draw_boss_bee():
    """第2关Boss - 巨蜂王"""
    img = Image.new('RGBA', (120, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([10, 15, 50, 55], fill=(253, 203, 110, 102), outline=(200, 160, 80, 128), width=1)
    d.ellipse([70, 15, 110, 55], fill=(253, 203, 110, 102), outline=(200, 160, 80, 128), width=1)
    d.ellipse([35, 25, 85, 85], fill='#fdcb6e', outline='#d4a040', width=2)
    for y in [38, 50, 62]:
        d.rectangle([38, y, 82, y+8], fill='#2d3436')
    d.ellipse([42, 30, 55, 45], fill='white')
    d.ellipse([65, 30, 78, 45], fill='white')
    d.ellipse([45, 34, 53, 43], fill='#e17055')
    d.ellipse([67, 34, 75, 43], fill='#e17055')
    d.line([(45, 28), (35, 10)], fill='#2d3436', width=2)
    d.line([(75, 28), (85, 10)], fill='#2d3436', width=2)
    d.polygon([(55, 85), (60, 98), (65, 85)], fill='#e17055')
    save_img(img, 'boss_bee.png')

def draw_boss_dragon():
    """第3关Boss - 熔岩龙"""
    img = Image.new('RGBA', (130, 110), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(65, 20), (105, 50), (95, 85), (65, 75), (35, 85), (25, 50)], fill='#ff6348', outline='#d04030', width=2)
    d.polygon([(35, 45), (5, 25), (15, 55)], fill='#e17055', outline='#c05040', width=1)
    d.polygon([(95, 45), (125, 25), (115, 55)], fill='#e17055', outline='#c05040', width=1)
    d.ellipse([45, 30, 58, 45], fill='#ffd700')
    d.ellipse([72, 30, 85, 45], fill='#ffd700')
    d.ellipse([48, 34, 55, 42], fill='#2d3436')
    d.ellipse([75, 34, 82, 42], fill='#2d3436')
    d.polygon([(55, 55), (65, 65), (75, 55)], fill='#ffd700')
    for i in range(3):
        d.ellipse([40+i*15, 70, 55+i*15, 85], fill=(255, 200, 0, 77))
    save_img(img, 'boss_dragon.png')

def draw_boss_giant():
    """第4关Boss - 冰霜巨人"""
    img = Image.new('RGBA', (120, 110), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.rectangle([35, 35, 85, 90], fill='#74b9ff', outline='#5090d0', width=2)
    d.rectangle([40, 10, 80, 40], fill='#74b9ff', outline='#5090d0', width=2)
    d.rectangle([10, 40, 35, 75], fill='#74b9ff', outline='#5090d0', width=2)
    d.rectangle([85, 40, 110, 75], fill='#74b9ff', outline='#5090d0', width=2)
    d.ellipse([45, 18, 55, 30], fill='white')
    d.ellipse([65, 18, 75, 30], fill='white')
    d.ellipse([47, 21, 53, 28], fill='#0984e3')
    d.ellipse([67, 21, 73, 28], fill='#0984e3')
    for i in range(5):
        cx, cy = 20+i*20, 50
        d.polygon([(cx, cy-8), (cx+4, cy), (cx, cy+8), (cx-4, cy)], fill=(200, 230, 255, 128))
    save_img(img, 'boss_giant.png')

def draw_boss_ship():
    """第5关Boss - 终极战舰"""
    img = Image.new('RGBA', (130, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(65, 15), (115, 40), (110, 75), (65, 65), (20, 75), (15, 40)], fill='#a29bfe', outline='#8070d0', width=2)
    d.rectangle([25, 45, 45, 65], fill='#6c5ce7', outline='#5040b0', width=1)
    d.rectangle([85, 45, 105, 65], fill='#6c5ce7', outline='#5040b0', width=1)
    d.ellipse([50, 35, 80, 65], fill='#ffd700', outline='#e0b800', width=2)
    d.ellipse([58, 43, 72, 57], fill='white')
    d.line([(25, 30), (105, 30)], fill=(255, 255, 255, 77), width=1)
    d.line([(20, 50), (110, 50)], fill=(255, 255, 255, 77), width=1)
    save_img(img, 'boss_ship.png')

def draw_powerup_double():
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 2), (38, 20), (20, 38), (2, 20)], fill='#ff6b6b', outline='#fff', width=2)
    d.text((12, 10), '×2', fill='white')
    save_img(img, 'powerup_double.png')

def draw_powerup_spread():
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 2), (38, 20), (20, 38), (2, 20)], fill='#ffa502', outline='#fff', width=2)
    d.text((12, 10), '※', fill='white')
    save_img(img, 'powerup_spread.png')

def draw_powerup_laser():
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 2), (38, 20), (20, 38), (2, 20)], fill='#00d2ff', outline='#fff', width=2)
    d.text((12, 10), '⚡', fill='white')
    save_img(img, 'powerup_laser.png')

def draw_powerup_shield():
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 2), (38, 20), (20, 38), (2, 20)], fill='#2ed573', outline='#fff', width=2)
    d.text((12, 10), '🛡', fill='white')
    save_img(img, 'powerup_shield.png')

def draw_powerup_homing():
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 2), (38, 20), (20, 38), (2, 20)], fill='#a29bfe', outline='#fff', width=2)
    d.text((12, 10), '◎', fill='white')
    save_img(img, 'powerup_homing.png')

def draw_bullet_basic():
    img = Image.new('RGBA', (12, 20), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([1, 1, 11, 19], fill='#4a9eff', outline='#3a7ecc', width=1)
    d.ellipse([3, 5, 9, 15], fill=(255, 255, 255, 102))
    save_img(img, 'bullet_basic.png')

def draw_bullet_double():
    img = Image.new('RGBA', (10, 18), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([1, 1, 9, 17], fill='#ff6b6b', outline='#e05555', width=1)
    d.ellipse([3, 5, 7, 13], fill=(255, 255, 255, 102))
    save_img(img, 'bullet_double.png')

def draw_bullet_spread():
    img = Image.new('RGBA', (8, 14), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([1, 1, 7, 13], fill='#ffa502', outline='#e09000', width=1)
    save_img(img, 'bullet_spread.png')

def draw_bullet_laser():
    img = Image.new('RGBA', (8, 32), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.rectangle([1, 0, 7, 32], fill='#00d2ff', outline='#00a0cc', width=1)
    d.rectangle([2, 0, 6, 32], fill=(255, 255, 255, 128))
    save_img(img, 'bullet_laser.png')

def draw_bullet_homing():
    img = Image.new('RGBA', (12, 16), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([1, 1, 11, 15], fill='#a29bfe', outline='#8070d0', width=1)
    d.ellipse([3, 4, 9, 12], fill=(255, 255, 255, 102))
    d.polygon([(4, 15), (6, 20), (8, 15)], fill='#a29bfe')
    save_img(img, 'bullet_homing.png')

def draw_background_level1():
    """第1关背景 - 晨曦海岸"""
    img = Image.new('RGBA', (480, 720), (26, 10, 46, 255))
    d = ImageDraw.Draw(img)
    for y in range(720):
        r = int(26 + (225-26) * y / 720)
        g = int(10 + (165-10) * y / 720)
        b = int(46 + (78-46) * y / 720)
        d.line([(0, y), (480, y)], fill=(r, g, b))
    d.ellipse([300, 200, 380, 280], fill='#ffd700')
    d.ellipse([290, 190, 390, 290], fill=(255, 215, 0, 77))
    for i in range(5):
        wave_y = 650 + i * 15
        points = []
        for x in range(0, 481, 10):
            y = wave_y + (x * 0.03) * 8
            points.append((x, y))
        points.append((480, 720))
        points.append((0, 720))
        d.polygon(points, fill=(9, 132, 227, 40 - i * 5))
    save_img(img, 'bg_level1.png')

def draw_background_level2():
    """第2关背景 - 密林深处"""
    img = Image.new('RGBA', (480, 720), (10, 26, 10, 255))
    d = ImageDraw.Draw(img)
    for y in range(720):
        r = int(10 + (45-10) * y / 720)
        g = int(26 + (90-26) * y / 720)
        b = int(10 + (45-10) * y / 720)
        d.line([(0, y), (480, y)], fill=(r, g, b))
    for i in range(8):
        tx = i * 65 + 20
        th = 100 + (i % 3) * 40
        d.rectangle([tx-8, 720-th, tx+8, 720], fill=(10, 40, 10))
        d.ellipse([tx-35, 720-th-25, tx+35, 720-th+10], fill=(10, 50, 10))
    save_img(img, 'bg_level2.png')

def draw_background_level3():
    """第3关背景 - 火山地狱"""
    img = Image.new('RGBA', (480, 720), (26, 0, 0, 255))
    d = ImageDraw.Draw(img)
    for y in range(720):
        r = int(26 + (138-26) * y / 720)
        g = int(0 + (58-0) * y / 720)
        b = int(0)
        d.line([(0, y), (480, y)], fill=(r, g, b))
    for i in range(4):
        lava_y = 680 + i * 10
        points = []
        for x in range(0, 481, 8):
            y = lava_y + (x * 0.04) * 6
            points.append((x, y))
        points.append((480, 720))
        points.append((0, 720))
        d.polygon(points, fill=(255, 100-i*20, 0, 100-i*20))
    save_img(img, 'bg_level3.png')

def draw_background_level4():
    """第4关背景 - 冰封雪域"""
    img = Image.new('RGBA', (480, 720), (10, 10, 46, 255))
    d = ImageDraw.Draw(img)
    for y in range(720):
        r = int(10 + (74-10) * y / 720)
        g = int(10 + (106-10) * y / 720)
        b = int(46 + (142-46) * y / 720)
        d.line([(0, y), (480, y)], fill=(r, g, b))
    for i in range(3):
        points = []
        for x in range(0, 481, 10):
            y = 80 + i*50 + (x * 0.02) * 30
            points.append((x, y))
        d.line(points, fill=(100, 200, 255, 30), width=20)
    save_img(img, 'bg_level4.png')

def draw_background_level5():
    """第5关背景 - 星际要塞"""
    img = Image.new('RGBA', (480, 720), (10, 0, 26, 255))
    d = ImageDraw.Draw(img)
    for y in range(720):
        r = int(10 + (58-10) * y / 720)
        g = int(0)
        b = int(26 + (122-26) * y / 720)
        d.line([(0, y), (480, y)], fill=(r, g, b))
    for i in range(3):
        nx, ny = 100+i*140, 150+i*120
        for r in range(120, 0, -10):
            alpha = max(0, 30 - r//4)
            d.ellipse([nx-r, ny-r, nx+r, ny+r], fill=(100, 0, 200, alpha))
    save_img(img, 'bg_level5.png')

def draw_logo():
    img = Image.new('RGBA', (300, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(150, 5), (155, 25), (175, 25), (160, 38), (165, 58), (150, 45), (135, 58), (140, 38), (125, 25), (145, 25)], fill='#ffd700')
    save_img(img, 'logo_star.png')

if __name__ == '__main__':
    print('生成游戏素材图片...')
    draw_player()
    draw_enemy_small()
    draw_enemy_medium()
    draw_enemy_heavy()
    draw_boss_crab()
    draw_boss_bee()
    draw_boss_dragon()
    draw_boss_giant()
    draw_boss_ship()
    draw_powerup_double()
    draw_powerup_spread()
    draw_powerup_laser()
    draw_powerup_shield()
    draw_powerup_homing()
    draw_bullet_basic()
    draw_bullet_double()
    draw_bullet_spread()
    draw_bullet_laser()
    draw_bullet_homing()
    draw_background_level1()
    draw_background_level2()
    draw_background_level3()
    draw_background_level4()
    draw_background_level5()
    draw_logo()
    print('全部素材生成完成！')
