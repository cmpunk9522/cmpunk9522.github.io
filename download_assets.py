"""
从互联网下载免费游戏素材（CC0/公共领域/免费商用）
来源: OpenGameArt, Kenney, 等
"""
import os
import urllib.request
import io
import zipfile
from PIL import Image

ASSETS_DIR = 'f:/planGame/assets/images'
os.makedirs(ASSETS_DIR, exist_ok=True)

def download_file(url, save_path):
    """下载文件"""
    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        with urllib.request.urlopen(req, timeout=30) as response:
            data = response.read()
            with open(save_path, 'wb') as f:
                f.write(data)
            print(f'  OK 下载: {os.path.basename(save_path)}')
            return True
    except Exception as e:
        print(f'  FAIL {os.path.basename(save_path)}: {e}')
        return False

def download_zip_and_extract(url, extract_to):
    """下载ZIP并解压"""
    try:
        req = urllib.request.Request(url, headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        with urllib.request.urlopen(req, timeout=60) as response:
            data = response.read()
            with zipfile.ZipFile(io.BytesIO(data)) as zf:
                zf.extractall(extract_to)
            print(f'  OK 解压: {os.path.basename(extract_to)}')
            return True
    except Exception as e:
        print(f'  FAIL 下载ZIP: {e}')
        return False

def resize_image(src_path, dst_path, size, keep_aspect=True):
    """调整图片大小"""
    try:
        img = Image.open(src_path).convert('RGBA')
        if keep_aspect:
            img.thumbnail(size, Image.LANCZOS)
            # 居中放在透明背景上
            new_img = Image.new('RGBA', size, (0,0,0,0))
            x = (size[0] - img.width) // 2
            y = (size[1] - img.height) // 2
            new_img.paste(img, (x, y), img)
            new_img.save(dst_path, 'PNG')
        else:
            img = img.resize(size, Image.LANCZOS)
            img.save(dst_path, 'PNG')
        print(f'  OK 调整: {os.path.basename(dst_path)}')
        return True
    except Exception as e:
        print(f'  FAIL 调整: {e}')
        return False

def create_fallback_images():
    """如果下载失败，使用改进的PIL绘制作为后备"""
    print('\n=== 生成后备素材（改进版） ===')
    from PIL import ImageDraw
    
    # 玩家战机 - 更精致的卡通风格
    img = Image.new('RGBA', (64, 64), (0,0,0,0))
    d = ImageDraw.Draw(img)
    # 机身
    d.polygon([(32, 2), (46, 20), (44, 38), (32, 44), (20, 38), (18, 20)], fill='#4a9eff', outline='#2a7ecc', width=2)
    # 机翼
    d.polygon([(18, 20), (4, 36), (12, 40), (22, 28)], fill='#3a8eef', outline='#2a6ecc', width=2)
    d.polygon([(46, 20), (60, 36), (52, 40), (42, 28)], fill='#3a8eef', outline='#2a6ecc', width=2)
    # 驾驶舱
    d.ellipse([26, 12, 38, 26], fill='#7fc8ff', outline='#5aa8ee', width=1)
    d.ellipse([28, 14, 36, 24], fill='rgba(255,255,255,0.3)')
    # 引擎
    d.ellipse([26, 40, 38, 52], fill='#ffd700', outline='#ff8c00', width=1)
    d.ellipse([29, 43, 35, 50], fill='#fff')
    img.save(os.path.join(ASSETS_DIR, 'player.png'), 'PNG')
    print('  OK player.png (后备)')
    
    # 小型敌机
    img = Image.new('RGBA', (40, 40), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(20, 36), (28, 16), (24, 8), (20, 4), (16, 8), (12, 16)], fill='#ff6b6b', outline='#e04040', width=2)
    d.polygon([(12, 16), (2, 26), (8, 30), (16, 22)], fill='#e05555')
    d.polygon([(28, 16), (38, 26), (32, 30), (24, 22)], fill='#e05555')
    d.ellipse([16, 10, 24, 18], fill='#ff9999')
    d.ellipse([18, 12, 22, 16], fill='#fff')
    img.save(os.path.join(ASSETS_DIR, 'enemy_small.png'), 'PNG')
    print('  OK enemy_small.png (后备)')
    
    # 中型敌机
    img = Image.new('RGBA', (48, 48), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(24, 44), (34, 20), (30, 10), (24, 4), (18, 10), (14, 20)], fill='#ffa502', outline='#e08000', width=2)
    d.polygon([(14, 20), (2, 32), (8, 36), (20, 26)], fill='#e09000')
    d.polygon([(34, 20), (46, 32), (40, 36), (28, 26)], fill='#e09000')
    d.ellipse([18, 12, 30, 24], fill='#ffc04d')
    d.ellipse([20, 14, 28, 22], fill='#fff')
    d.rectangle([22, 28, 26, 40], fill='#cc7700')
    img.save(os.path.join(ASSETS_DIR, 'enemy_medium.png'), 'PNG')
    print('  OK enemy_medium.png (后备)')
    
    # 重型敌机
    img = Image.new('RGBA', (56, 56), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(28, 52), (40, 24), (36, 12), (28, 4), (20, 12), (16, 24)], fill='#ff4757', outline='#d03040', width=2)
    d.polygon([(16, 24), (2, 38), (8, 42), (22, 30)], fill='#d03040')
    d.polygon([(40, 24), (54, 38), (48, 42), (34, 30)], fill='#d03040')
    d.ellipse([20, 14, 36, 28], fill='#ff6b7a')
    d.ellipse([22, 16, 34, 26], fill='#fff')
    d.rectangle([22, 32, 26, 46], fill='#aa2030')
    d.rectangle([30, 32, 34, 46], fill='#aa2030')
    img.save(os.path.join(ASSETS_DIR, 'enemy_heavy.png'), 'PNG')
    print('  OK enemy_heavy.png (后备)')
    
    # Boss素材 - 更精致版本
    # 巨钳蟹
    img = Image.new('RGBA', (120, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([25, 30, 95, 80], fill='#e17055', outline='#c05040', width=3)
    d.ellipse([5, 35, 30, 65], fill='#d63031', outline='#b02020', width=3)
    d.ellipse([90, 35, 115, 65], fill='#d63031', outline='#b02020', width=3)
    d.ellipse([38, 22, 52, 42], fill='#fff')
    d.ellipse([68, 22, 82, 42], fill='#fff')
    d.ellipse([40, 26, 50, 40], fill='#2d3436')
    d.ellipse([70, 26, 80, 40], fill='#2d3436')
    d.arc([42, 55, 78, 75], 0, 180, fill='#2d3436', width=3)
    for i, (dx, dy) in enumerate([(15, 72), (25, 80), (35, 84), (85, 84), (95, 80), (105, 72)]):
        d.line([(dx, dy), (dx + (-1 if i < 3 else 1) * 18, dy + 12)], fill='#c05040', width=4)
    img.save(os.path.join(ASSETS_DIR, 'boss_crab.png'), 'PNG')
    print('  OK boss_crab.png (后备)')
    
    # 巨蜂王
    img = Image.new('RGBA', (120, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.ellipse([8, 12, 50, 52], fill=(253, 203, 110, 120), outline=(200, 160, 80, 150), width=2)
    d.ellipse([70, 12, 112, 52], fill=(253, 203, 110, 120), outline=(200, 160, 80, 150), width=2)
    d.ellipse([35, 25, 85, 85], fill='#fdcb6e', outline='#d4a040', width=3)
    for y in [38, 50, 62]:
        d.rectangle([38, y, 82, y+8], fill='#2d3436')
    d.ellipse([42, 28, 56, 44], fill='#fff')
    d.ellipse([64, 28, 78, 44], fill='#fff')
    d.ellipse([45, 32, 54, 42], fill='#e17055')
    d.ellipse([66, 32, 75, 42], fill='#e17055')
    d.line([(44, 26), (32, 8)], fill='#2d3436', width=3)
    d.line([(76, 26), (88, 8)], fill='#2d3436', width=3)
    d.polygon([(55, 85), (60, 100), (65, 85)], fill='#e17055')
    img.save(os.path.join(ASSETS_DIR, 'boss_bee.png'), 'PNG')
    print('  OK boss_bee.png (后备)')
    
    # 熔岩龙
    img = Image.new('RGBA', (130, 110), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(65, 18), (108, 48), (98, 88), (65, 78), (32, 88), (22, 48)], fill='#ff6348', outline='#d04030', width=3)
    d.polygon([(32, 42), (3, 20), (15, 52)], fill='#e17055', outline='#c05040', width=2)
    d.polygon([(98, 42), (127, 20), (115, 52)], fill='#e17055', outline='#c05040', width=2)
    d.ellipse([44, 28, 58, 44], fill='#ffd700')
    d.ellipse([72, 28, 86, 44], fill='#ffd700')
    d.ellipse([47, 32, 55, 42], fill='#2d3436')
    d.ellipse([75, 32, 83, 42], fill='#2d3436')
    d.polygon([(52, 55), (65, 68), (78, 55)], fill='#ffd700')
    d.polygon([(52, 55), (65, 68), (78, 55)], fill='#e04030', width=2)
    for i in range(3):
        d.ellipse([38+i*18, 72, 56+i*18, 88], fill=(255, 200, 0, 60))
    img.save(os.path.join(ASSETS_DIR, 'boss_dragon.png'), 'PNG')
    print('  OK boss_dragon.png (后备)')
    
    # 冰霜巨人
    img = Image.new('RGBA', (120, 110), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.rectangle([35, 35, 85, 92], fill='#74b9ff', outline='#5090d0', width=3)
    d.rectangle([40, 8, 80, 40], fill='#74b9ff', outline='#5090d0', width=3)
    d.rectangle([8, 40, 35, 78], fill='#74b9ff', outline='#5090d0', width=3)
    d.rectangle([85, 40, 112, 78], fill='#74b9ff', outline='#5090d0', width=3)
    d.ellipse([44, 16, 56, 30], fill='#fff')
    d.ellipse([64, 16, 76, 30], fill='#fff')
    d.ellipse([46, 19, 54, 28], fill='#0984e3')
    d.ellipse([66, 19, 74, 28], fill='#0984e3')
    for i in range(6):
        cx, cy = 15+i*18, 50
        d.polygon([(cx, cy-10), (cx+5, cy), (cx, cy+10), (cx-5, cy)], fill=(200, 230, 255, 150))
    img.save(os.path.join(ASSETS_DIR, 'boss_giant.png'), 'PNG')
    print('  OK boss_giant.png (后备)')
    
    # 终极战舰
    img = Image.new('RGBA', (130, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(65, 12), (118, 38), (112, 78), (65, 68), (18, 78), (12, 38)], fill='#a29bfe', outline='#8070d0', width=3)
    d.rectangle([22, 45, 44, 68], fill='#6c5ce7', outline='#5040b0', width=2)
    d.rectangle([86, 45, 108, 68], fill='#6c5ce7', outline='#5040b0', width=2)
    d.ellipse([48, 32, 82, 66], fill='#ffd700', outline='#e0b800', width=3)
    d.ellipse([56, 40, 74, 58], fill='#fff')
    d.line([(22, 28), (108, 28)], fill=(255, 255, 255, 80), width=2)
    d.line([(18, 52), (112, 52)], fill=(255, 255, 255, 80), width=2)
    img.save(os.path.join(ASSETS_DIR, 'boss_ship.png'), 'PNG')
    print('  OK boss_ship.png (后备)')
    
    # 道具宝箱
    colors = {'double': '#ff6b6b', 'spread': '#ffa502', 'laser': '#00d2ff', 'shield': '#2ed573', 'homing': '#a29bfe'}
    texts = {'double': '×2', 'spread': '※', 'laser': '⚡', 'shield': '🛡', 'homing': '◎'}
    for name, color in colors.items():
        img = Image.new('RGBA', (40, 40), (0,0,0,0))
        d = ImageDraw.Draw(img)
        d.polygon([(20, 2), (38, 20), (20, 38), (2, 20)], fill=color, outline='#fff', width=2)
        d.polygon([(20, 6), (34, 20), (20, 34), (6, 20)], fill=(255,255,255,30))
        img.save(os.path.join(ASSETS_DIR, f'powerup_{name}.png'), 'PNG')
        print(f'  OK powerup_{name}.png (后备)')
    
    # 子弹
    bullets = {
        'basic': ('#4a9eff', 12, 20),
        'double': ('#ff6b6b', 10, 18),
        'spread': ('#ffa502', 8, 14),
        'laser': ('#00d2ff', 8, 32),
        'homing': ('#a29bfe', 12, 16)
    }
    for name, (color, w, h) in bullets.items():
        img = Image.new('RGBA', (w, h), (0,0,0,0))
        d = ImageDraw.Draw(img)
        d.ellipse([1, 1, w-1, h-1], fill=color, outline='#fff', width=1)
        d.ellipse([3, 3, w-3, h-3], fill=(255,255,255,80))
        img.save(os.path.join(ASSETS_DIR, f'bullet_{name}.png'), 'PNG')
        print(f'  OK bullet_{name}.png (后备)')
    
    # 背景 - 使用渐变+细节
    bg_configs = [
        ('bg_level1', (26, 10, 46), (225, 165, 78), 'sunrise'),
        ('bg_level2', (10, 26, 10), (45, 90, 45), 'forest'),
        ('bg_level3', (26, 0, 0), (138, 58, 0), 'volcano'),
        ('bg_level4', (10, 10, 46), (74, 106, 142), 'ice'),
        ('bg_level5', (10, 0, 26), (58, 0, 122), 'space')
    ]
    for name, start_rgb, end_rgb, theme in bg_configs:
        img = Image.new('RGBA', (480, 720), start_rgb + (255,))
        d = ImageDraw.Draw(img)
        for y in range(720):
            r = int(start_rgb[0] + (end_rgb[0]-start_rgb[0]) * y / 720)
            g = int(start_rgb[1] + (end_rgb[1]-start_rgb[1]) * y / 720)
            b = int(start_rgb[2] + (end_rgb[2]-start_rgb[2]) * y / 720)
            d.line([(0, y), (480, y)], fill=(r, g, b))
        # 主题元素
        if theme == 'sunrise':
            d.ellipse([300, 200, 380, 280], fill='#ffd700')
            d.ellipse([290, 190, 390, 290], fill=(255, 215, 0, 60))
        elif theme == 'forest':
            for i in range(8):
                tx = i * 65 + 20
                th = 100 + (i % 3) * 40
                d.rectangle([tx-8, 720-th, tx+8, 720], fill=(10, 40, 10))
                d.ellipse([tx-35, 720-th-25, tx+35, 720-th+10], fill=(10, 50, 10))
        elif theme == 'volcano':
            for i in range(4):
                lava_y = 680 + i * 10
                points = [(0, lava_y)]
                for x in range(0, 481, 8):
                    points.append((x, lava_y + (x * 0.04) * 6))
                points.append((480, 720))
                points.append((0, 720))
                d.polygon(points, fill=(255, 100-i*20, 0, 100-i*20))
        elif theme == 'ice':
            for i in range(3):
                points = [(0, 80+i*50)]
                for x in range(0, 481, 10):
                    points.append((x, 80+i*50 + (x * 0.02) * 30))
                d.line(points, fill=(100, 200, 255, 30), width=20)
        elif theme == 'space':
            for i in range(3):
                nx, ny = 100+i*140, 150+i*120
                for r in range(120, 0, -10):
                    alpha = max(0, 30 - r//4)
                    d.ellipse([nx-r, ny-r, nx+r, ny+r], fill=(100, 0, 200, alpha))
        img.save(os.path.join(ASSETS_DIR, f'{name}.png'), 'PNG')
        print(f'  OK {name}.png (后备)')
    
    # Logo星星
    img = Image.new('RGBA', (300, 100), (0,0,0,0))
    d = ImageDraw.Draw(img)
    d.polygon([(150, 5), (155, 25), (178, 25), (160, 38), (166, 60), (150, 48), (134, 60), (140, 38), (122, 25), (145, 25)], fill='#ffd700', outline='#ff8c00', width=2)
    img.save(os.path.join(ASSETS_DIR, 'logo_star.png'), 'PNG')
    print('  OK logo_star.png (后备)')

def download_kenney_assets():
    """从Kenney.nl下载免费素材包"""
    print('\n=== 尝试从Kenney.nl下载素材 ===')
    
    # Kenney的太空飞船素材包 (CC0)
    url = 'https://kenney.nl/assets/space-shooter-redux'
    # 直接下载PNG素材
    base_url = 'https://raw.githubusercontent.com/KenneyNL/space-shooter-redux/master/Sprites/'
    
    ships = {
        'player.png': 'ship.png',
        'enemy_small.png': 'enemy_small.png',
        'enemy_medium.png': 'enemy_medium.png',
        'enemy_heavy.png': 'enemy_big.png',
    }
    
    downloaded_any = False
    for local_name, remote_name in ships.items():
        url = base_url + remote_name
        save_path = os.path.join(ASSETS_DIR, local_name)
        if download_file(url, save_path):
            downloaded_any = True
            # 调整大小
            try:
                img = Image.open(save_path).convert('RGBA')
                sizes = {'player.png': (64, 64), 'enemy_small.png': (40, 40), 
                        'enemy_medium.png': (48, 48), 'enemy_heavy.png': (56, 56)}
                target = sizes[local_name]
                img = img.resize(target, Image.LANCZOS)
                img.save(save_path, 'PNG')
                print(f'  OK 调整大小: {local_name}')
            except:
                pass
    
    return downloaded_any

def download_github_assets():
    """从GitHub上的免费游戏素材仓库下载"""
    print('\n=== 尝试从GitHub下载素材 ===')
    
    # 尝试从一些开源游戏项目获取素材
    sources = [
        # 玩家战机 - 从多个源尝试
        ('https://raw.githubusercontent.com/nicbarker/space-shooter/main/assets/ship.png', 'player.png'),
        ('https://raw.githubusercontent.com/KenneyNL/space-shooter-redux/master/Sprites/player.png', 'player.png'),
        # 敌机
        ('https://raw.githubusercontent.com/nicbarker/space-shooter/main/assets/enemy.png', 'enemy_small.png'),
        # Boss
        ('https://raw.githubusercontent.com/nicbarker/space-shooter/main/assets/boss.png', 'boss_ship.png'),
    ]
    
    downloaded = False
    for url, save_name in sources:
        save_path = os.path.join(ASSETS_DIR, save_name)
        if not os.path.exists(save_path) or os.path.getsize(save_path) < 100:
            if download_file(url, save_path):
                downloaded = True
    
    return downloaded

def download_flaticon_assets():
    """从Flaticon下载免费图标"""
    print('\n=== 尝试从Flaticon下载素材 ===')
    
    # 使用Flaticon的免费API或直接下载
    # 这里使用一些已知的免费图标URL
    icons = {
        'powerup_double.png': 'https://cdn-icons-png.flaticon.com/128/1828/1828640.png',
        'powerup_shield.png': 'https://cdn-icons-png.flaticon.com/128/3069/3069172.png',
        'powerup_laser.png': 'https://cdn-icons-png.flaticon.com/128/1828/1828665.png',
    }
    
    downloaded = False
    for local_name, url in icons.items():
        save_path = os.path.join(ASSETS_DIR, local_name)
        if download_file(url, save_path):
            downloaded = True
    
    return downloaded

if __name__ == '__main__':
    print('开始下载游戏素材...')
    
    # 先尝试Kenney素材
    kenney_ok = download_kenney_assets()
    
    # 再尝试GitHub
    github_ok = download_github_assets()
    
    # 尝试Flaticon
    flaticon_ok = download_flaticon_assets()
    
    # 检查哪些文件还没下载成功，用后备方案
    missing_files = []
    required_files = [
        'player.png', 'enemy_small.png', 'enemy_medium.png', 'enemy_heavy.png',
        'boss_crab.png', 'boss_bee.png', 'boss_dragon.png', 'boss_giant.png', 'boss_ship.png',
        'powerup_double.png', 'powerup_spread.png', 'powerup_laser.png', 'powerup_shield.png', 'powerup_homing.png',
        'bullet_basic.png', 'bullet_double.png', 'bullet_spread.png', 'bullet_laser.png', 'bullet_homing.png',
        'bg_level1.png', 'bg_level2.png', 'bg_level3.png', 'bg_level4.png', 'bg_level5.png',
        'logo_star.png'
    ]
    
    for f in required_files:
        path = os.path.join(ASSETS_DIR, f)
        if not os.path.exists(path) or os.path.getsize(path) < 50:
            missing_files.append(f)
    
    if missing_files:
        print(f'\n有 {len(missing_files)} 个文件未下载成功，使用后备方案生成...')
        create_fallback_images()
    else:
        print('\n所有素材下载成功！')
    
    print('\n素材清单:')
    for f in sorted(os.listdir(ASSETS_DIR)):
        size = os.path.getsize(os.path.join(ASSETS_DIR, f))
        print(f'  {f} ({size} bytes)')
