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
    console.log('连接数据库成功，开始重新整理 snacks 表主键序号...');

    // 动态获取 snacks 表列信息，避免与实际表结构不一致
    const [columns] = await connection.execute('SHOW COLUMNS FROM snacks');
    const allFields = columns.map((c) => c.Field);
    if (!allFields.includes('id')) {
      throw new Error('snacks 表中缺少 id 字段，无法重排。');
    }

    const otherFields = allFields.filter((f) => f !== 'id');
    const selectFieldList = ['id', ...otherFields].map((f) => `\`${f}\``).join(', ');

    // 读取当前 snacks 数据，按旧 id 排序
    const [rows] = await connection.execute(
      `SELECT ${selectFieldList} FROM snacks ORDER BY id ASC`,
    );

    if (!rows.length) {
      console.log('snacks 表为空，无需处理。');
      await connection.end();
      return;
    }

    // 构建 oldId -> newId 映射
    const mappings = rows.map((row, index) => ({
      oldId: row.id,
      newId: index + 1,
    }));

    await connection.beginTransaction();

    // 暂时关闭外键检查，避免在重排和更新关联过程中被约束阻断
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

    console.log(`共 ${rows.length} 条记录，将重排 id 为 1 ~ ${rows.length}。`);

    // 创建临时表存放重排后的数据
    await connection.execute('CREATE TABLE IF NOT EXISTS snacks_reindexed LIKE snacks');
    await connection.execute('TRUNCATE TABLE snacks_reindexed');

    const insertFieldList = ['id', ...otherFields].map((f) => `\`${f}\``).join(', ');
    const placeholders = ['?', ...otherFields.map(() => '?')].join(', ');

    // 将原数据按新 id 顺序插入临时表
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const map = mappings[i];

      const values = [map.newId];
      otherFields.forEach((field) => {
        values.push(row[field]);
      });

      // eslint-disable-next-line no-await-in-loop
      await connection.execute(
        `INSERT INTO snacks_reindexed (${insertFieldList}) VALUES (${placeholders})`,
        values,
      );
    }

    console.log('已将 snacks 数据写入临时表 snacks_reindexed。开始更新 favorites 关联...');

    // 逐条更新 favorites 表中的 product_id，保持收藏关系不丢失
    // 数据量不大时，这种方式更直观、安全
    for (let i = 0; i < mappings.length; i += 1) {
      const { oldId, newId } = mappings[i];
      // eslint-disable-next-line no-await-in-loop
      await connection.execute(
        'UPDATE favorites SET product_id = ? WHERE product_id = ?',
        [newId, oldId],
      );
    }

    console.log('favorites 表中的 product_id 已根据新 id 对应关系更新完成。');

    // 用重排后的表覆盖原 snacks 表
    await connection.execute('TRUNCATE TABLE snacks');
    await connection.execute(
      `INSERT INTO snacks (${insertFieldList})
       SELECT ${insertFieldList}
       FROM snacks_reindexed
       ORDER BY id ASC`,
    );

    // 把自增起点调到新的最大 id + 1
    const nextId = rows.length + 1;
    await connection.execute(`ALTER TABLE snacks AUTO_INCREMENT = ${nextId}`);

    await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
    await connection.commit();

    console.log('✅ snacks 表主键序号重排完成，favorites 关联已同步更新。');
  } catch (err) {
    console.error('❌ 处理过程中出错，正在回滚事务：', err);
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

