"""
更新数据库中已有商品的成本价和利润率
基于行业参考数据重新计算
"""
import pymysql
import random

mydb = pymysql.connect(
    host="localhost",
    user="root",
    password="123456",
    database="snack_market_analysis"
)

# 行业利润率参考数据（与爬虫保持一致）
PROFIT_RATE_RANGES = {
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
        
        # 进口标识
        '进口': (30, 45), '日本': (30, 45), '韩国': (28, 42),
        '欧美': (32, 48), '东南亚': (25, 38),
    },
    
    'price_ranges': [
        (0, 5, (15, 25)),
        (5, 10, (18, 30)),
        (10, 20, (22, 35)),
        (20, 50, (25, 40)),
        (50, 100, (28, 42)),
        (100, float('inf'), (30, 45)),
    ]
}


def estimate_profit_rate(title, price):
    """根据商品标题和价格估算利润率"""
    title_lower = title.lower()
    
    # 优先根据关键词匹配
    for keyword, (min_rate, max_rate) in PROFIT_RATE_RANGES['keywords'].items():
        if keyword in title_lower:
            return round(random.uniform(min_rate, max_rate), 1)
    
    # 根据价格区间推断
    for min_price, max_price, (min_rate, max_rate) in PROFIT_RATE_RANGES['price_ranges']:
        if min_price <= price < max_price:
            return round(random.uniform(min_rate, max_rate), 1)
    
    # 默认值
    return round(random.uniform(20, 35), 1)


def calculate_cost_price(sale_price, profit_rate):
    """计算成本价"""
    return round(sale_price * (1 - profit_rate / 100), 2)


def main():
    print("开始更新数据库中的成本价和利润率...\n")
    
    with mydb.cursor() as cursor:
        # 获取所有商品
        cursor.execute("SELECT id, title, price, price_cny FROM snacks")
        products = cursor.fetchall()
        
        print(f"共找到 {len(products)} 条商品记录\n")
        
        updated_count = 0
        error_count = 0
        
        for product in products:
            id, title, price, price_cny = product
            
            # 使用 price_cny（人民币价格），如果没有则用 price，转换为 float
            sale_price = float(price_cny) if price_cny else float(price)
            
            if not sale_price or sale_price == 0:
                print(f"跳过 ID {id}：价格无效")
                continue
            
            # 计算新的利润率和成本价
            profit_rate = estimate_profit_rate(title, sale_price)
            cost_price = calculate_cost_price(sale_price, profit_rate)
            
            try:
                cursor.execute(
                    "UPDATE snacks SET cost_price = %s, profit_margin = %s WHERE id = %s",
                    (cost_price, profit_rate, id)
                )
                updated_count += 1
                print(f"✓ ID {id}: {title[:20]}... | 售价:{sale_price} | 成本:{cost_price} | 利润率:{profit_rate}%")
            except Exception as e:
                error_count += 1
                print(f"✗ ID {id}: 更新失败 - {e}")
        
        mydb.commit()
    
    print(f"\n========== 更新完成 ==========")
    print(f"成功更新：{updated_count} 条")
    print(f"更新失败：{error_count} 条")
    
    mydb.close()


if __name__ == "__main__":
    main()
