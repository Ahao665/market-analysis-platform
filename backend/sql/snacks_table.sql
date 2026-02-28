-- 零食数据表结构（与前端/爬虫当前使用字段对齐）
-- 如果表已存在，本脚本不会破坏现有数据

CREATE TABLE IF NOT EXISTS `snacks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL COMMENT '商品标题',
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0 COMMENT '原始价格（例如美元）',
  `sales` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '销量',
  `price_cny` DECIMAL(10, 2) NULL DEFAULT NULL COMMENT '折算成人民币的价格',
  `cost_price` DECIMAL(10, 2) NULL DEFAULT NULL COMMENT '成本价格（用于利润分析）',
  `profit_margin` DECIMAL(5, 2) NULL DEFAULT NULL COMMENT '利润率，百分比数值，例如 20.50',
  `description` TEXT NULL COMMENT '商品描述或补充说明',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_snacks_title` (`title`),
  KEY `idx_snacks_sales` (`sales`),
  KEY `idx_snacks_price` (`price`),
  KEY `idx_snacks_profit_margin` (`profit_margin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='零食商品基础数据';

