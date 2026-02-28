import pymysql
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 汇率与成本估算系数，可根据实际情况调整
USD_TO_CNY_RATE = 7.2      # 与前端 usdToCny 保持一致
COST_RATE = 0.6            # 假设成本约为售价的 60%


def main():
  connection = pymysql.connect(
    host="localhost",
    user="root",
    password="123456",
    database="snack_market_analysis",
    cursorclass=pymysql.cursors.DictCursor
  )

  total_rows = 0

  try:
    with connection.cursor() as cursor:
      cursor.execute(
        "SELECT id, price "
        "FROM snacks"
      )
      rows = cursor.fetchall()

    total_rows = len(rows)
    print(f"待清洗数据条数：{total_rows}")

    for row in rows:
      snack_id = row["id"]
      price = row["price"]

      # 价格统一为 float
      try:
        price_val = float(price) if price is not None else 0.0
      except (TypeError, ValueError):
        price_val = 0.0

      # 强制重算：人民币价格、成本价格、利润率
      new_price_cny = round(price_val * USD_TO_CNY_RATE, 2)
      new_cost_price = round(new_price_cny * COST_RATE, 2)

      try:
        if new_price_cny > 0:
          margin = (new_price_cny - new_cost_price) / new_price_cny * 100
        else:
          margin = 0.0
      except ZeroDivisionError:
        margin = 0.0

      new_profit_margin = round(margin, 2)

      # 执行更新
      try:
        with connection.cursor() as cursor:
          cursor.execute(
            """
            UPDATE snacks
            SET price_cny = %s,
                cost_price = %s,
                profit_margin = %s
            WHERE id = %s
            """,
            (new_price_cny, new_cost_price, new_profit_margin, snack_id),
          )
        connection.commit()
        print(
          f"【更新】ID={snack_id}, price={price_val}, "
          f"price_cny={new_price_cny}, cost_price={new_cost_price}, "
          f"profit_margin={new_profit_margin}"
        )
      except Exception as e:
        connection.rollback()
        print(f"【失败】更新 ID={snack_id} 时出错：{e}")

  finally:
    connection.close()

  print("\n========== 清洗完成 ==========")
  print(f"共处理记录：{total_rows} 条（全部已重算 price_cny / cost_price / profit_margin）")


if __name__ == "__main__":
  main()

import pymysql
import sys

sys.stdout.reconfigure(encoding='utf-8')

# 汇率与成本估算系数，可根据实际情况调整
USD_TO_CNY_RATE = 7.2      # 与前端 usdToCny 保持一致
COST_RATE = 0.6            # 假设成本约为售价的 60%


def main():
  connection = pymysql.connect(
    host="localhost",
    user="root",
    password="123456",
    database="snack_market_analysis",
    cursorclass=pymysql.cursors.DictCursor
  )

  updated_price_cny = 0
  updated_cost_price = 0
  updated_profit_margin = 0

  try:
    with connection.cursor() as cursor:
      cursor.execute(
        "SELECT id, price, price_cny, cost_price, profit_margin "
        "FROM snacks"
      )
      rows = cursor.fetchall()

    print(f"待清洗数据条数：{len(rows)}")

    for row in rows:
      snack_id = row["id"]
      price = row["price"]
      price_cny = row.get("price_cny")
      cost_price = row.get("cost_price")
      profit_margin = row.get("profit_margin")

      # 价格统一为 float
      try:
        price_val = float(price) if price is not None else 0.0
      except (TypeError, ValueError):
        price_val = 0.0

      new_price_cny = price_cny
      new_cost_price = cost_price
      new_profit_margin = profit_margin

      # 1. 补全人民币价格
      if not new_price_cny or float(new_price_cny) <= 0:
        new_price_cny = round(price_val * USD_TO_CNY_RATE, 2)
        updated_price_cny += 1

      # 2. 补全成本价格
      if not new_cost_price or float(new_cost_price) <= 0:
        new_cost_price = round(float(new_price_cny) * COST_RATE, 2)
        updated_cost_price += 1

      # 3. 补全利润率（百分比）
      if (not new_profit_margin or float(new_profit_margin) <= 0) and new_price_cny and new_cost_price:
        try:
          margin = (float(new_price_cny) - float(new_cost_price)) / float(new_price_cny) * 100
          new_profit_margin = round(margin, 2)
          updated_profit_margin += 1
        except ZeroDivisionError:
          new_profit_margin = 0.0

      # 如果没有任何字段需要更新，则跳过
      if (
        new_price_cny == price_cny
        and new_cost_price == cost_price
        and new_profit_margin == profit_margin
      ):
        continue

      # 执行更新
      try:
        with connection.cursor() as cursor:
          cursor.execute(
            """
            UPDATE snacks
            SET price_cny = %s,
                cost_price = %s,
                profit_margin = %s
            WHERE id = %s
            """,
            (new_price_cny, new_cost_price, new_profit_margin, snack_id),
          )
        connection.commit()
        print(
          f"【更新】ID={snack_id}, price={price_val}, "
          f"price_cny={new_price_cny}, cost_price={new_cost_price}, "
          f"profit_margin={new_profit_margin}"
        )
      except Exception as e:
        connection.rollback()
        print(f"【失败】更新 ID={snack_id} 时出错：{e}")

  finally:
    connection.close()

  print("\n========== 清洗完成 ==========")
  print(f"补全 price_cny：{updated_price_cny} 条")
  print(f"补全 cost_price：{updated_cost_price} 条")
  print(f"补全 profit_margin：{updated_profit_margin} 条")


if __name__ == "__main__":
  main()

