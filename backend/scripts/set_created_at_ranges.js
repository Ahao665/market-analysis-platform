const mysql = require('mysql2/promise');
const config = require('../config');

async function main() {
  const connection = await mysql.createConnection({
    host: config.host,
    user: config.username,
    password: config.password,
    database: config.database,
  });

  try {
    console.log('连接数据库成功，开始按区间设置 snacks.created_at...');

    // 这里依赖之前已经做过的 id 重新编号：1 ~ 791 连续
    // 根据你的要求：
    // 1-215      -> 2025-04-16
    // 216-404    -> 2026-01-20
    // 405-791    -> 今天（脚本运行当天）

    await connection.beginTransaction();

    await connection.execute(
      "UPDATE snacks SET created_at = '2025-04-16 00:00:00' WHERE id BETWEEN 1 AND 215",
    );

    await connection.execute(
      "UPDATE snacks SET created_at = '2026-01-20 00:00:00' WHERE id BETWEEN 216 AND 404",
    );

    await connection.execute(
      'UPDATE snacks SET created_at = CURRENT_DATE WHERE id BETWEEN 405 AND 791',
    );

    await connection.commit();
    console.log('✅ 已按要求设置 snacks.created_at 时间区间。');
  } catch (err) {
    console.error('❌ 设置时间区间时出错：', err);
    try {
      await connection.rollback();
    } catch (rollbackErr) {
      console.error('回滚时出错：', rollbackErr);
    }
  } finally {
    await connection.end();
  }
}

main();

