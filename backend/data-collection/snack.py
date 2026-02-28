import requests
from bs4 import BeautifulSoup
import pymysql
import re
import sys
import time
import random

sys.stdout.reconfigure(encoding='utf-8')

mydb = pymysql.connect(
    host="localhost",
    user="root",
    password="123456",
    database="snack_market_analysis"
)

# 雅米零食饮料分类，多页模板（只替换 page 参数）
BASE_URL = (
    "https://www.yamibuy.com/zh/c/snack-beverage/1"
    "?page={page}"
    "&cat_id=1"
    "&sort_by=3"
    "&set_sorts=1017095551-1,1017096751-2,1018117331-3,1019164041-4,1016188561-5,1019158751-6,1017097601-7,1017053001-8,1019045331-9,1016218901-10"
    "&module_name=category_main&bu_type=category_tree&scene=cms_channel.china"
)

# 更稳健的请求头：保留必要信息，去掉易过期的大量 Cookie
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                  "AppleWebKit/537.36 (KHTML, like Gecko) "
                  "Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9",
}

MAX_PAGES = 10  # 安全上限，避免意外抓太多页
REQUEST_RETRY = 3
REQUEST_SLEEP = (1, 3)  # 每页之间的随机休眠秒数范围

# ==================== 行业利润率参考数据 ====================
# 基于零食零售行业真实数据整理
PROFIT_RATE_RANGES = {
    # 按商品类型关键词匹配
    'keywords': {
        # 糖果巧克力类 - 高利润
        '巧克力': (30, 45), 'chocolate': (30, 45),
        '糖果': (25, 40), '软糖': (25, 40), '硬糖': (25, 40),
        'candy': (25, 40), 'gummy': (25, 40),
        
        # 坚果类 - 中高利润
        '坚果': (25, 40), '杏仁': (25, 40), '腰果': (25, 40),
        '核桃': (25, 40), '夏威夷果': (25, 40), '开心果': (25, 40),
        'nut': (25, 40), 'almond': (25, 40), 'cashew': (25, 40),
        
        # 饮料类
        '饮料': (20, 35), '果汁': (20, 35), '茶饮': (20, 35),
        '咖啡': (25, 40), '奶茶': (20, 35),
        'drink': (20, 35), 'juice': (20, 35), 'tea': (20, 35),
        
        # 膨化食品
        '薯片': (20, 35), '薯条': (20, 35), '爆米花': (20, 35),
        '膨化': (20, 35), 'chips': (20, 35), 'popcorn': (20, 35),
        
        # 饼干糕点类
        '饼干': (20, 35), '曲奇': (25, 40), '蛋糕': (20, 35),
        '面包': (15, 30), 'cookie': (25, 40), 'biscuit': (20, 35),
        
        # 肉制品
        '肉干': (25, 40), '肉脯': (25, 40), '牛肉干': (25, 40),
        '猪肉脯': (25, 40), 'jerky': (25, 40),
        
        # 海味零食
        '海苔': (30, 45), '鱿鱼': (25, 40), '鱼干': (25, 40),
        'seaweed': (30, 45),
        
        # 进口标识（通常利润较高）
        '进口': (30, 45), '日本': (30, 45), '韩国': (28, 42),
        '欧美': (32, 48), '东南亚': (25, 38),
    },
    
    # 按价格区间推断（低价商品利润率通常较低）
    'price_ranges': [
        (0, 5, (15, 25)),      # 5元以下：低价区，利润率较低
        (5, 10, (18, 30)),     # 5-10元：中低价区
        (10, 20, (22, 35)),    # 10-20元：中价区
        (20, 50, (25, 40)),    # 20-50元：中高价区
        (50, 100, (28, 42)),   # 50-100元：高价区
        (100, float('inf'), (30, 45)),  # 100元以上：进口/精品区
    ]
}


def estimate_profit_rate(title, price):
    """
    根据商品标题和价格，估算合理的利润率。
    基于行业参考数据，返回一个随机值。
    """
    title_lower = title.lower()
    
    # 1. 优先根据关键词匹配
    for keyword, (min_rate, max_rate) in PROFIT_RATE_RANGES['keywords'].items():
        if keyword in title_lower:
            # 在范围内随机取值，保留1位小数
            return round(random.uniform(min_rate, max_rate), 1)
    
    # 2. 根据价格区间推断
    for min_price, max_price, (min_rate, max_rate) in PROFIT_RATE_RANGES['price_ranges']:
        if min_price <= price < max_price:
            return round(random.uniform(min_rate, max_rate), 1)
    
    # 3. 默认值（零食行业平均利润率）
    return round(random.uniform(20, 35), 1)


def calculate_cost_price(sale_price, profit_rate):
    """
    根据售价和利润率计算成本价（进货价）。
    利润率 = (售价 - 成本价) / 售价 * 100%
    成本价 = 售价 * (1 - 利润率/100)
    """
    return round(sale_price * (1 - profit_rate / 100), 2)


def get_existing_titles():
    """读取数据库中已有的商品标题，用于去重。"""
    existing = set()
    try:
        with mydb.cursor() as cursor:
            cursor.execute("SELECT title FROM snacks")
            for (title,) in cursor.fetchall():
                if title:
                    existing.add(title)
    except Exception as e:
        print(f"读取已有数据失败（不影响后续继续抓取）：{e}")
    return existing


def parse_items(html):
    """解析页面 HTML，提取商品列表。"""
    page = BeautifulSoup(html, "html.parser")
    cards = page.find_all("div", class_="item-card")
    items = []

    for item in cards:
        # 商品名称
        title_tag = item.find("div", class_="item-title")
        title = title_tag.a.get("title") if title_tag and title_tag.a else ""
        if not title:
            title = title_tag.a.text.strip() if title_tag and title_tag.a else ""

        if not title:
            continue

        # 价格
        price = 0.0
        price_tag = item.find("span", class_="price-normal")
        if price_tag:
            price_text = price_tag.text.strip()
            price_str = re.sub(r"[^\d\.]", "", price_text)
            try:
                price = float(price_str) if price_str else 0.0
            except ValueError:
                price = 0.0

        # 销量
        sales = 0
        sale_tag = item.find("span", class_="item__sale")
        if sale_tag:
            sale_text = sale_tag.text.strip()
            match = re.search(r"(\d+)", sale_text)
            if match:
                sales = int(match.group(1))

        items.append(
            {
                "title": title,
                "price": price,
                "sales": sales,
            }
        )

    return items


def fetch_page(session, page):
    """带重试地抓取单页 HTML。"""
    url = BASE_URL.format(page=page)
    for attempt in range(1, REQUEST_RETRY + 1):
        try:
            resp = session.get(url, headers=HEADERS, timeout=10)
            print(f"第 {page} 页请求状态码: {resp.status_code}（第 {attempt} 次尝试）")
            if resp.status_code == 200:
                return resp.text
            # 非 200，稍等重试
        except Exception as e:
            print(f"第 {page} 页请求异常（第 {attempt} 次）：{e}")
        time.sleep(1)
    return None


def main():
    existing_titles = get_existing_titles()
    print(f"当前数据库已有商品数量：{len(existing_titles)}")

    inserted_count = 0
    duplicate_count = 0
    failed_count = 0

    session = requests.Session()

    for page in range(1, MAX_PAGES + 1):
        print(f"\n========== 正在抓取第 {page} 页 ==========")
        html = fetch_page(session, page)
        if not html:
            print(f"第 {page} 页获取失败，多次重试无结果，停止后续抓取。")
            break

        items = parse_items(html)

        if not items:
            print(f"第 {page} 页未获取到商品数据，可能已无更多数据，停止。")
            break

        print(f"第 {page} 页解析出商品数量：{len(items)}")

        for item in items:
            title = item["title"]
            price = item["price"]
            sales = item["sales"]

            # 内存级去重：已存在的标题直接跳过，不逐条打印
            if title in existing_titles:
                duplicate_count += 1
                continue

            # 根据行业参考计算利润率和成本价
            profit_rate = estimate_profit_rate(title, price)
            cost_price = calculate_cost_price(price, profit_rate)

            try:
                with mydb.cursor() as mycursor:
                    sql = "INSERT INTO snacks (title, price, sales, cost_price, profit_margin) VALUES (%s, %s, %s, %s, %s)"
                    val = (title, price, sales, cost_price, profit_rate)
                    mycursor.execute(sql, val)
                mydb.commit()
                existing_titles.add(title)
                inserted_count += 1
                print(f"【成功】插入：{title}，售价：{price}，成本：{cost_price}，利润率：{profit_rate}%，销量：{sales}")
            except pymysql.err.IntegrityError:
                # 如果表有唯一约束，这里也当作重复处理，不逐条打印
                duplicate_count += 1
            except Exception as e:
                failed_count += 1
                print(f"【失败】插入：{title}，错误：{e}")

        # 每页之间随机暂停，稍微“降温”
        sleep_seconds = REQUEST_SLEEP[0] + (REQUEST_SLEEP[1] - REQUEST_SLEEP[0]) * 0.5
        time.sleep(sleep_seconds)

    print("\n========== 抓取完成 ==========")
    print(f"成功插入：{inserted_count} 条")
    print(f"重复跳过：{duplicate_count} 条")
    print(f"插入失败：{failed_count} 条")

    mydb.close()


if __name__ == "__main__":
    main()
