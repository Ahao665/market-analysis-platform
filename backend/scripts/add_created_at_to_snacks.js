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
    console.log('连接数据库成功，准备为 snacks 表补充创建时间字段...');

    const [columns] = await connection.execute('SHOW COLUMNS FROM snacks');
    const hasCreatedAt = columns.some((c) => c.Field === 'created_at');

    if (!hasCreatedAt) {
      console.log('snacks 表当前没有 created_at 字段，正在添加...');
      // 在销量之后添加一个 created_at 字段，默认为当前时间
      await connection.execute(
        "ALTER TABLE snacks ADD COLUMN `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER `sales`",
      );
      console.log('已添加 created_at 字段。');
    } else {
      console.log('snacks 表已存在 created_at 字段，将直接填充历史数据。');
    }

    // 读取现有数据，用 id 大小模拟一个「越早的 id 时间越早」的创建时间
    const [rows] = await connection.execute('SELECT id FROM snacks ORDER BY id ASC');
    if (!rows.length) {
      console.log('snacks 表为空，无需处理。');
      await connection.end();
      return;
    }

    const maxId = rows[rows.length - 1].id;
    console.log(`共 ${rows.length} 条记录，id 最大值为 ${maxId}。为每条记录生成一个相对的创建时间。`);

    await connection.beginTransaction();

    // 只为 created_at 为默认值的记录填充时间
    // 有些 MySQL 配置不允许 '0000-00-00 00:00:00'，因此这里只判断为空
    // 使用「现在减去 (maxId - id) 天」，让 id 越小，看起来创建日期越早
    await connection.execute(
      'UPDATE snacks SET created_at = NOW() - INTERVAL (? - id) DAY WHERE created_at IS NULL',
      [maxId],
    );

    await connection.commit();
    console.log('✅ 已为 snacks 表补齐创建时间（created_at），后续新增数据会自动使用插入时刻作为创建时间。');
  } catch (err) {
    console.error('❌ 处理过程中出错：', err);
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

