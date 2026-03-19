#!/usr/bin/env python3
"""
图标生成器 - 生成PNG图标
需要安装Pillow: pip install pillow
"""

import os
import math

# 尝试导入Pillow，如果不可用则跳过
try:
    from PIL import Image, ImageDraw
    HAS_PIL = True
except ImportError:
    HAS_PIL = False
    print("❌ 需要安装 Pillow: pip install pillow")
    exit(1)

def create_icon(size):
    """创建指定尺寸的图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 圆角半径
    radius = size // 4

    # 渐变颜色 (从橙色到浅橙色)
    # 模拟渐变用两个矩形
    for i in range(size):
        ratio = i / size
        r = int(249 * (1 - ratio) + 251 * ratio)  # f9 -> fb
        g = int(115 * (1 - ratio) + 146 * ratio)  # 73 -> 92
        b = int(22 * (1 - ratio) + 196 * ratio)   # 16 -> c4
        color = (r, g, b, 255)
        draw.line([(0, i), (size, i)], fill=color)

    # 白色圆形
    center = size // 2
    circle_radius = int(size * 0.3)
    draw.ellipse(
        [center - circle_radius, center - circle_radius,
         center + circle_radius, center + circle_radius],
        fill=(255, 255, 255, 255)
    )

    # 中心圆点
    inner_radius = int(size * 0.12)
    inner_color = (249, 115, 22, 255)  # 橙色
    draw.ellipse(
        [center - inner_radius, center - inner_radius,
         center + inner_radius, center + inner_radius],
        fill=inner_color
    )

    return img

def main():
    # 创建icons目录
    icons_dir = os.path.join(os.path.dirname(__file__), 'icons')
    os.makedirs(icons_dir, exist_ok=True)

    sizes = [16, 32, 48, 128]

    for size in sizes:
        img = create_icon(size)
        filename = os.path.join(icons_dir, f'icon{size}.png')
        img.save(filename, 'PNG')
        print(f'✅ Generated {filename}')

    print('\n🎉 所有图标生成完成!')

if __name__ == '__main__':
    main()
