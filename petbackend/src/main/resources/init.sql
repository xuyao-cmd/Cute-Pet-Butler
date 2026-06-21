-- ============================================
-- 宠物管理系统 - MySQL 数据库初始化脚本
-- ============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS pet_db
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE pet_db;

-- ----------------------------
-- 1. 用户表
-- ----------------------------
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
DROP TABLE IF EXISTS `pet`;
CREATE TABLE `pet` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '宠物ID',
    `user_id`     INT          NOT NULL COMMENT '所属用户ID',
    `name`        VARCHAR(50)  NOT NULL COMMENT '宠物名称',
    `type`        VARCHAR(20)  NOT NULL COMMENT '类型(猫/狗/其他)',
    `age`         INT          DEFAULT 0 COMMENT '年龄(月)',
    `sex`         VARCHAR(10)  DEFAULT '未知' COMMENT '性别',
    `avatar`      VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='宠物档案表';

-- ----------------------------
-- 3. 健康记录表
-- ----------------------------
DROP TABLE IF EXISTS `health_record`;
CREATE TABLE `health_record` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
    `pet_id`      INT          NOT NULL COMMENT '宠物ID',
    `content`     TEXT         NOT NULL COMMENT '健康记录内容',
    `record_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '记录时间',
    FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='健康记录表';

-- ----------------------------
-- 4. 喂养计划表
-- ----------------------------
DROP TABLE IF EXISTS `feed_plan`;
CREATE TABLE `feed_plan` (
    `id`        INT AUTO_INCREMENT PRIMARY KEY COMMENT '计划ID',
    `pet_id`    INT          NOT NULL COMMENT '宠物ID',
    `feed_time` VARCHAR(50)  NOT NULL COMMENT '喂养时间(如: 08:00)',
    `food`      VARCHAR(100) NOT NULL COMMENT '食物名称',
    `remark`    VARCHAR(255) DEFAULT NULL COMMENT '备注',
    FOREIGN KEY (`pet_id`) REFERENCES `pet`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='喂养计划表';

-- ----------------------------
-- 5. 消费记录表
-- ----------------------------
DROP TABLE IF EXISTS `cost_record`;
CREATE TABLE `cost_record` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY COMMENT '记录ID',
    `user_id`     INT          NOT NULL COMMENT '用户ID',
    `type`        VARCHAR(50)  NOT NULL COMMENT '消费类型(食品/医疗/玩具/其他)',
    `money`       DECIMAL(10,2) NOT NULL COMMENT '金额',
    `create_time` DATETIME     DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='消费记录表';

-- ----------------------------
-- 6. 插入测试数据
-- ----------------------------
INSERT INTO `user` (username, password, nickname, phone) VALUES
('admin', 'admin', '管理员', '13800138000'),
('test', 'test', '测试用户', '13900139000');

INSERT INTO `pet` (user_id, name, type, age, sex) VALUES
(1, '小白', '猫', 12, '母'),
(1, '大黄', '狗', 24, '公');

INSERT INTO `health_record` (pet_id, content) VALUES
(1, '年度体检一切正常，体重4.5kg'),
(2, '打狂犬疫苗，状态良好');

INSERT INTO `feed_plan` (pet_id, feed_time, food, remark) VALUES
(1, '08:00', '猫粮', '50g干粮'),
(1, '18:00', '罐头', '半罐湿粮'),
(2, '07:30', '狗粮', '200g'),
(2, '19:00', '鸡胸肉', '100g加蔬菜');

INSERT INTO `cost_record` (user_id, type, money) VALUES
(1, '食品', 158.00),
(1, '医疗', 320.00),
(1, '玩具', 45.50);
