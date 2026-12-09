#!/usr/bin/env python3
"""
构建脚本：将 CSS/JS 内联到 HTML，生成 dist/ 目录
"""
import os
import re

SRC_DIR = '.'
DIST_DIR = 'dist'

def inline_css(html, css_path):
    """将 CSS 文件内容内联到 <head>"""
    with open(css_path, 'r', encoding='utf-8') as f:
        css = f.read()
    return html.replace(f'<link rel="stylesheet" href="{css_path}">', f'<style>{css}</style>')

def inline_js(html, js_path):
    """将 JS 文件内容内联到 <body> 末尾"""
    with open(js_path, 'r', encoding='utf-8') as f:
        js = f.read()
    return html.replace(f'<script src="{js_path}"></script>', f'<script>{js}</script>')

def process_file(src, dist_path):
    with open(src, 'r', encoding='utf-8') as f:
        html = f.read()
    
    # 内联 CSS（去掉 query string）
    for match in re.findall(r'href="css/([^"?"]+)', html):
        html = inline_css(html, f'css/{match}')
    
    # 内联 JS（跳过 premium 相关）
    for js in re.findall(r'src="js/([^"]+)"', html):
        if js.startswith('premium'):
            continue  # 跳过付费模块
        html = inline_js(html, f'js/{js}')
    
    # 对于语文诗词页面，还需要内联数据文件
    if 'chinese-data' in html:
        # 找到所有 data 文件引用并内联
        for match in re.findall(r'src="js/([^"]+\.js)"', html):
            if 'data' in match and not match.startswith('premium'):
                js_path = f'js/{match}'
                if os.path.exists(js_path):
                    with open(js_path, 'r', encoding='utf-8') as f:
                        js_content = f.read()
                    html = html.replace(f'<script src="{match}"></script>', f'<script>{js_content}</script>')
    
    os.makedirs(os.path.dirname(dist_path), exist_ok=True)
    with open(dist_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f'  {os.path.basename(src)} -> dist/{os.path.basename(src)}')

def main():
    html_files = [f for f in os.listdir(SRC_DIR) if f.endswith('.html') and not f.startswith('dist')]
    print(f'处理 {len(html_files)} 个文件...')
    for hf in sorted(html_files):
        src = os.path.join(SRC_DIR, hf)
        dist = os.path.join(DIST_DIR, hf)
        process_file(src, dist)
    # 复制静态资源（图片等）到 dist
    import shutil
    for ext in ('png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'):
        for fname in os.listdir(SRC_DIR):
            if fname.lower().endswith('.' + ext) and not fname.startswith('dist'):
                shutil.copy2(os.path.join(SRC_DIR, fname), os.path.join(DIST_DIR, fname))
                print(f'  静态资源: {fname}')
    print('完成！')

if __name__ == '__main__':
    main()
