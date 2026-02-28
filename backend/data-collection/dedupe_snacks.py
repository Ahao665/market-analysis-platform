"""按“去掉末尾[xxx]说明”的归一标题对 snacks 表去重。

策略：
- 归一标题 = 去掉末尾类似 [xxx] 的说明
- 每组保留：created_at 最新的一条（若无 created_at，则保留 id 最大的一条）
- 其余记录写入 snacks_duplicates 归档表，然后从 snacks 删除

注意：该脚本会修改数据库（插入/删除）。建议先备份。
"""

import re
import pymysql
import os

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "123456",
    "database": "snack_market_analysis",
    "charset": "utf8mb4",
}

DRY_RUN = os.getenv('DRY_RUN', '1') == '1'


def normalize_title(title: str) -> str:
    if not title:
        return ""
    return re.sub(r"\s*\[[^\]]*\]\s*$", "", str(title)).strip()


def main():
    conn = pymysql.connect(**DB_CONFIG)
    try:
        with conn.cursor() as cur:
            # 创建归档表（结构与 snacks 一致 + dup_of_id + normalized_title）
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS snacks_duplicates LIKE snacks
                """
            )
            # 添加归档辅助字段（如果已存在会报错，忽略即可）
            try:
                cur.execute("ALTER TABLE snacks_duplicates ADD COLUMN dup_of_id INT NULL")
            except Exception:
                pass
            try:
                cur.execute("ALTER TABLE snacks_duplicates ADD COLUMN normalized_title VARCHAR(255) NULL")
            except Exception:
                pass

            # 拉取必要字段
            cur.execute("SELECT id, title, created_at FROM snacks")
            rows = cur.fetchall()

            groups = {}
            for (sid, title, created_at) in rows:
                norm = normalize_title(title)
                groups.setdefault(norm, []).append({
                    "id": sid,
                    "title": title,
                    "created_at": created_at,
                })

            dup_groups = {k: v for k, v in groups.items() if k and len(v) > 1}
            print(f"检测到重复组数量: {len(dup_groups)}")

            archived = 0
            deleted = 0
            relinked_favorites = 0

            for norm, items in dup_groups.items():
                # 保留最新 created_at；created_at 为空时按 id 最大
                def sort_key(x):
                    ca = x["created_at"]
                    ca_key = ca if ca is not None else 0
                    return (ca_key, x["id"])

                items_sorted = sorted(items, key=sort_key, reverse=True)
                keep = items_sorted[0]
                dups = items_sorted[1:]

                dup_ids = [d["id"] for d in dups]

                # 归档重复项
                if dup_ids:
                    placeholders = ",".join(["%s"] * len(dup_ids))

                    # 先把 favorites 等外键引用重定向到保留项，避免删除失败
                    # favorites(product_id) -> snacks(id)
                    if not DRY_RUN:
                        cur.execute(
                            f"UPDATE favorites SET product_id = %s WHERE product_id IN ({placeholders})",
                            [keep["id"], *dup_ids],
                        )
                        relinked_favorites += cur.rowcount

                    if DRY_RUN:
                        print(f"[DRY_RUN] {norm}: keep={keep['id']} dups={len(dup_ids)} -> would relink favorites + archive + delete")
                        continue

                    cur.execute(
                        f"""
                        INSERT INTO snacks_duplicates
                        SELECT *, %s AS dup_of_id, %s AS normalized_title
                        FROM snacks
                        WHERE id IN ({placeholders})
                        """,
                        [keep["id"], norm, *dup_ids],
                    )
                    archived += cur.rowcount

                    # 删除重复项
                    cur.execute(
                        f"DELETE FROM snacks WHERE id IN ({placeholders})",
                        dup_ids,
                    )
                    deleted += cur.rowcount

            if not DRY_RUN:
                conn.commit()
            print(f"DRY_RUN: {DRY_RUN}")
            print(f"重定向 favorites 引用: {relinked_favorites}")
            print(f"归档重复记录: {archived}")
            print(f"删除重复记录: {deleted}")
            print("完成")

    finally:
        conn.close()


if __name__ == "__main__":
    main()
