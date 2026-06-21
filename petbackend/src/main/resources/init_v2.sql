-- ============================================
-- 智能宠物管理系统 - 完整数据库初始化 (V2)
-- ============================================

CREATE DATABASE IF NOT EXISTS pet_db DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci;
USE pet_db;

-- ----------------------------
-- 1. 用户表
-- ----------------------------
DROP TABLE IF EXISTS `reminder`;
DROP TABLE IF EXISTS `cost_record`;
DROP TABLE IF EXISTS `feed_plan`;
DROP TABLE IF EXISTS `health_record`;
DROP TABLE IF EXISTS `pet`;
DROP TABLE IF EXISTS `user`;

CREATE TABLE `user` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    `username`    VARCHAR(50)  NOT NULL UNIQUE COMMENT '用户名',
    `password`    VARCHAR(100) NOT NULL COMMENT '密码',
    `nickname`    VARCHAR(50)  DEFAULT NULL COMMENT '昵称',
    `phone`       VARCHAR(20)  DEFAULT NULL COMMENT '手机号',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ----------------------------
-- 2. 宠物档案表
-- ----------------------------
CREATE TABLE `pet` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '宠物ID',
    `user_id`     INT          NOT NULL COMMENT '所属用户ID',
    `name`        VARCHAR(50)  NOT NULL COMMENT '宠物名称',
    `breed`       VARCHAR(100) DEFAULT NULL COMMENT '品种(如金毛、英短)',
    `gender`      VARCHAR(10)  DEFAULT '公' COMMENT '性别(公/母)',
    `birth`       VARCHAR(20)  DEFAULT NULL COMMENT '出生日期',
    `weight`      VARCHAR(20)  DEFAULT NULL COMMENT '体重(kg)',
    `color`       VARCHAR(50)  DEFAULT NULL COMMENT '毛色',
    `chip_no`     VARCHAR(100) DEFAULT NULL COMMENT '芯片号',
    `avatar`      VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物档案表';

-- ----------------------------
-- 3. 健康记录表
-- ----------------------------
CREATE TABLE `health_record` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
    `user_id`     INT          NOT NULL COMMENT '用户ID',
    `pet_id`      INT          NOT NULL COMMENT '宠物ID',
    `type`        VARCHAR(50)  NOT NULL COMMENT '类型(体检/疫苗/驱虫/就诊/手术/其他)',
    `record_date` VARCHAR(20)  DEFAULT NULL COMMENT '记录日期',
    `hospital`    VARCHAR(100) DEFAULT NULL COMMENT '医院/机构',
    `detail`      TEXT         DEFAULT NULL COMMENT '详情描述',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健康记录表';

-- ----------------------------
-- 4. 喂养计划表
-- ----------------------------
CREATE TABLE `feed_plan` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '计划ID',
    `user_id`     INT          NOT NULL COMMENT '用户ID',
    `pet_id`      INT          NOT NULL COMMENT '宠物ID',
    `food_type`   VARCHAR(100) NOT NULL COMMENT '食物类型',
    `amount`      VARCHAR(50)  DEFAULT NULL COMMENT '喂食量(如:200g)',
    `frequency`   VARCHAR(50)  DEFAULT NULL COMMENT '频率(每天1次/每天2次)',
    `feed_time`   VARCHAR(50)  DEFAULT NULL COMMENT '喂食时间(如:08:00,18:00)',
    `status`      VARCHAR(20)  DEFAULT '进行中' COMMENT '状态(进行中/已完成)',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='喂养计划表';

-- ----------------------------
-- 5. 消费记账表
-- ----------------------------
CREATE TABLE `cost_record` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
    `user_id`     INT            NOT NULL COMMENT '用户ID',
    `pet_id`      INT            DEFAULT 0 COMMENT '关联宠物ID',
    `type`        VARCHAR(20)    NOT NULL COMMENT '类型(收入/支出)',
    `category`    VARCHAR(50)    DEFAULT NULL COMMENT '类别(粮食/医疗/美容/玩具/寄养/其他)',
    `amount`      DECIMAL(10,2)  NOT NULL DEFAULT 0 COMMENT '金额',
    `record_date` VARCHAR(20)    DEFAULT NULL COMMENT '记录日期',
    `note`        VARCHAR(255)   DEFAULT NULL COMMENT '备注',
    `create_time` DATETIME       DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消费记录表';

-- ----------------------------
-- 6. 智能提醒表 (新增)
-- ----------------------------
CREATE TABLE `reminder` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '提醒ID',
    `user_id`     INT          NOT NULL COMMENT '用户ID',
    `pet_id`      INT          NOT NULL COMMENT '宠物ID',
    `type`        VARCHAR(50)  NOT NULL COMMENT '类型(疫苗/驱虫/体检/美容/喂药/其他)',
    `remind_date` VARCHAR(20)  DEFAULT NULL COMMENT '提醒日期',
    `status`      VARCHAR(20)  DEFAULT '待处理' COMMENT '状态(待处理/已完成)',
    `note`        VARCHAR(255) DEFAULT NULL COMMENT '备注',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='智能提醒表';

-- ----------------------------
-- 7. 测试数据
-- ----------------------------
INSERT INTO `user` (username, password, nickname, phone) VALUES
('admin', 'admin', '管理员', '13800138000'),
('test', 'test', '测试用户', '13900139000');

INSERT INTO `pet` (user_id, name, breed, gender, birth, weight, color, chip_no) VALUES
(1, '豆豆', '金毛', '公', '2023-03-15', '28', '金色', '9002-1880-0012-3456'),
(1, '咪咪', '英短', '母', '2022-06-20', '4.5', '蓝金渐层', '9002-1880-0012-3457'),
(1, '旺财', '柯基', '公', '2024-01-10', '12', '黄白', NULL);

INSERT INTO `health_record` (user_id, pet_id, type, record_date, hospital, detail) VALUES
(1, 1, '体检', '2025-06-01', '爱宠动物医院', '年度体检一切正常，体重28kg'),
(1, 1, '疫苗', '2025-03-15', '爱宠动物医院', '狂犬疫苗加强针'),
(1, 2, '驱虫', '2025-05-10', '萌宠诊所', '体内外驱虫');

INSERT INTO `feed_plan` (user_id, pet_id, food_type, amount, frequency, feed_time, status) VALUES
(1, 1, '狗粮', '300g', '每天2次', '08:00, 18:00', '进行中'),
(1, 2, '猫粮', '50g', '每天2次', '08:00, 18:00', '进行中'),
(1, 3, '狗粮', '150g', '每天2次', '08:00, 18:00', '进行中');

INSERT INTO `cost_record` (user_id, pet_id, type, category, amount, record_date, note) VALUES
(1, 1, '支出', '粮食', 280.00, '2025-06-01', '狗粮一袋'),
(1, 1, '支出', '医疗', 520.00, '2025-05-20', '体检费用'),
(1, 2, '支出', '美容', 180.00, '2025-05-15', '洗澡护理'),
(1, 0, '收入', '其他', 2000.00, '2025-06-01', '二手宠物用品出售');

INSERT INTO `reminder` (user_id, pet_id, type, remind_date, status, note) VALUES
(1, 1, '疫苗', '2025-07-01', '待处理', '年度狂犬疫苗'),
(1, 2, '驱虫', '2025-06-20', '待处理', '季度驱虫'),
(1, 1, '体检', '2025-08-01', '待处理', '半年体检');
