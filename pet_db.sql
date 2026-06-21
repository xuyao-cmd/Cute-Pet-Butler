/*
Navicat MySQL Data Transfer

Source Server         : linux-129
Source Server Version : 50505
Source Host           : localhost:3308
Source Database       : pet_db

Target Server Type    : MYSQL
Target Server Version : 50505
File Encoding         : 65001

Date: 2026-06-21 17:14:34
*/

SET FOREIGN_KEY_CHECKS=0;

-- ----------------------------
-- Table structure for breed_baby
-- ----------------------------
DROP TABLE IF EXISTS `breed_baby`;
CREATE TABLE `breed_baby` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `mating_id` int(11) NOT NULL COMMENT '关联配种id',
  `birth_date` date NOT NULL COMMENT '出生时间',
  `total_num` int(11) DEFAULT 0 COMMENT '总出生数',
  `live_num` int(11) DEFAULT 0 COMMENT '存活数量',
  `dead_num` int(11) DEFAULT 0 COMMENT '夭折数量',
  `remark` text DEFAULT NULL COMMENT '生产详情',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `mating_id` (`mating_id`),
  CONSTRAINT `breed_baby_ibfk_1` FOREIGN KEY (`mating_id`) REFERENCES `breed_mating` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='幼崽出生汇总';

-- ----------------------------
-- Records of breed_baby
-- ----------------------------

-- ----------------------------
-- Table structure for breed_baby_detail
-- ----------------------------
DROP TABLE IF EXISTS `breed_baby_detail`;
CREATE TABLE `breed_baby_detail` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `baby_id` int(11) NOT NULL COMMENT '关联出生汇总id',
  `baby_name` varchar(30) DEFAULT NULL COMMENT '幼崽名字',
  `gender` tinyint(4) DEFAULT NULL COMMENT '0母1公',
  `color` varchar(30) DEFAULT NULL COMMENT '毛色',
  `birth_weight` decimal(5,2) DEFAULT NULL COMMENT '初生体重',
  `status` tinyint(4) DEFAULT 1 COMMENT '1存活2夭折3已售出',
  `sell_price` decimal(10,2) DEFAULT NULL COMMENT '售价',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `baby_id` (`baby_id`),
  CONSTRAINT `breed_baby_detail_ibfk_1` FOREIGN KEY (`baby_id`) REFERENCES `breed_baby` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='单只幼崽明细';

-- ----------------------------
-- Records of breed_baby_detail
-- ----------------------------

-- ----------------------------
-- Table structure for breed_feed
-- ----------------------------
DROP TABLE IF EXISTS `breed_feed`;
CREATE TABLE `breed_feed` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pet_id` int(11) NOT NULL COMMENT '母宠/幼宠id',
  `feed_date` date NOT NULL COMMENT '喂食日期',
  `feed_content` varchar(100) DEFAULT NULL COMMENT '饲喂食物',
  `feed_times` tinyint(4) DEFAULT NULL COMMENT '当日饲喂次数',
  `remark` varchar(255) DEFAULT NULL,
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `pet_id` (`pet_id`),
  CONSTRAINT `breed_feed_ibfk_1` FOREIGN KEY (`pet_id`) REFERENCES `pet_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='繁育期饲喂记录';

-- ----------------------------
-- Records of breed_feed
-- ----------------------------

-- ----------------------------
-- Table structure for breed_mating
-- ----------------------------
DROP TABLE IF EXISTS `breed_mating`;
CREATE TABLE `breed_mating` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `male_pet_id` int(11) NOT NULL COMMENT '公宠id',
  `female_pet_id` int(11) NOT NULL COMMENT '母宠id',
  `mate_date` date NOT NULL COMMENT '配种日期',
  `expect_birth` date DEFAULT NULL COMMENT '预产期',
  `mate_status` tinyint(4) DEFAULT 1 COMMENT '1待受孕2已怀孕3配种失败',
  `remark` varchar(255) DEFAULT NULL COMMENT '配种备注',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `male_pet_id` (`male_pet_id`),
  KEY `female_pet_id` (`female_pet_id`),
  CONSTRAINT `breed_mating_ibfk_1` FOREIGN KEY (`male_pet_id`) REFERENCES `pet_info` (`id`),
  CONSTRAINT `breed_mating_ibfk_2` FOREIGN KEY (`female_pet_id`) REFERENCES `pet_info` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='繁育配种记录';

-- ----------------------------
-- Records of breed_mating
-- ----------------------------

-- ----------------------------
-- Table structure for breed_sell
-- ----------------------------
DROP TABLE IF EXISTS `breed_sell`;
CREATE TABLE `breed_sell` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `baby_detail_id` int(11) NOT NULL COMMENT '幼崽id',
  `buyer_name` varchar(30) NOT NULL COMMENT '买家姓名',
  `buyer_phone` varchar(20) NOT NULL COMMENT '买家电话',
  `sell_price` decimal(10,2) NOT NULL COMMENT '成交价格',
  `sell_date` date NOT NULL COMMENT '售卖日期',
  `address` varchar(255) DEFAULT NULL COMMENT '收货地址',
  `remark` varchar(255) DEFAULT NULL,
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `baby_detail_id` (`baby_detail_id`),
  CONSTRAINT `breed_sell_ibfk_1` FOREIGN KEY (`baby_detail_id`) REFERENCES `breed_baby_detail` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='幼崽出售记录';

-- ----------------------------
-- Records of breed_sell
-- ----------------------------

-- ----------------------------
-- Table structure for feed_plan
-- ----------------------------
DROP TABLE IF EXISTS `feed_plan`;
CREATE TABLE `feed_plan` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '计划ID',
  `pet_id` int(11) NOT NULL COMMENT '宠物ID',
  `feed_time` varchar(50) NOT NULL COMMENT '喂养时间(如: 08:00)',
  `food` varchar(100) NOT NULL COMMENT '食物名称',
  `remark` varchar(255) DEFAULT NULL COMMENT '备注',
  PRIMARY KEY (`id`),
  KEY `pet_id` (`pet_id`),
  CONSTRAINT `feed_plan_ibfk_1` FOREIGN KEY (`pet_id`) REFERENCES `pet` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='喂养计划表';

-- ----------------------------
-- Records of feed_plan
-- ----------------------------

-- ----------------------------
-- Table structure for finance_record
-- ----------------------------
DROP TABLE IF EXISTS `finance_record`;
CREATE TABLE `finance_record` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_openid` varchar(64) DEFAULT NULL COMMENT '用户OpenID',
  `pet_id` int(11) DEFAULT NULL COMMENT '宠物ID（0表示通用）',
  `money` decimal(10,2) DEFAULT NULL COMMENT '金额',
  `record_type` tinyint(4) DEFAULT NULL COMMENT '类型：1收入/2支出',
  `classify` varchar(50) DEFAULT NULL COMMENT '分类：猫粮/狗粮/零食/玩具/医疗/美容/繁育/其他',
  `record_date` varchar(10) DEFAULT NULL COMMENT '记录日期 yyyy-MM-dd',
  `remark` varchar(200) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='财务记录表';

-- ----------------------------
-- Records of finance_record
-- ----------------------------

-- ----------------------------
-- Table structure for health_record
-- ----------------------------
DROP TABLE IF EXISTS `health_record`;
CREATE TABLE `health_record` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '记录ID',
  `pet_id` int(11) NOT NULL COMMENT '宠物ID',
  `content` text NOT NULL COMMENT '健康记录内容',
  `record_time` datetime DEFAULT current_timestamp() COMMENT '记录时间',
  PRIMARY KEY (`id`),
  KEY `pet_id` (`pet_id`),
  CONSTRAINT `health_record_ibfk_1` FOREIGN KEY (`pet_id`) REFERENCES `pet` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='健康记录表';

-- ----------------------------
-- Records of health_record
-- ----------------------------

-- ----------------------------
-- Table structure for pet
-- ----------------------------
DROP TABLE IF EXISTS `pet`;
CREATE TABLE `pet` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '宠物ID',
  `user_id` int(11) NOT NULL COMMENT '所属用户ID',
  `name` varchar(50) NOT NULL COMMENT '宠物名称',
  `type` varchar(20) NOT NULL COMMENT '类型(猫/狗/其他)',
  `age` int(11) DEFAULT 0 COMMENT '年龄(月)',
  `sex` varchar(10) DEFAULT '未知' COMMENT '性别',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `create_time` datetime DEFAULT current_timestamp() COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `pet_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物档案表';

-- ----------------------------
-- Records of pet
-- ----------------------------

-- ----------------------------
-- Table structure for pet_breed
-- ----------------------------
DROP TABLE IF EXISTS `pet_breed`;
CREATE TABLE `pet_breed` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cate_id` int(11) NOT NULL COMMENT '所属分类id',
  `breed_name` varchar(50) NOT NULL COMMENT '品种名：金毛、布偶',
  `remark` varchar(255) DEFAULT NULL COMMENT '品种备注',
  PRIMARY KEY (`id`),
  KEY `cate_id` (`cate_id`),
  CONSTRAINT `pet_breed_ibfk_1` FOREIGN KEY (`cate_id`) REFERENCES `pet_category` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物品种';

-- ----------------------------
-- Records of pet_breed
-- ----------------------------

-- ----------------------------
-- Table structure for pet_category
-- ----------------------------
DROP TABLE IF EXISTS `pet_category`;
CREATE TABLE `pet_category` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `cate_name` varchar(30) NOT NULL COMMENT '分类名称：犬/猫/仓鼠等',
  `sort` int(11) DEFAULT 0 COMMENT '排序',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物分类';

-- ----------------------------
-- Records of pet_category
-- ----------------------------

-- ----------------------------
-- Table structure for pet_health
-- ----------------------------
DROP TABLE IF EXISTS `pet_health`;
CREATE TABLE `pet_health` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pet_id` int(11) NOT NULL COMMENT '关联宠物id',
  `record_type` tinyint(4) NOT NULL COMMENT '1疫苗 2体检 3生病',
  `record_name` varchar(50) DEFAULT NULL COMMENT '项目名称',
  `record_date` date NOT NULL COMMENT '记录日期',
  `remark` text DEFAULT NULL COMMENT '详情备注',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `pet_id` (`pet_id`),
  CONSTRAINT `pet_health_ibfk_1` FOREIGN KEY (`pet_id`) REFERENCES `pet_info` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物健康记录';

-- ----------------------------
-- Records of pet_health
-- ----------------------------

-- ----------------------------
-- Table structure for pet_hospital
-- ----------------------------
DROP TABLE IF EXISTS `pet_hospital`;
CREATE TABLE `pet_hospital` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) DEFAULT NULL COMMENT '医院名称',
  `address` varchar(200) DEFAULT NULL COMMENT '地址',
  `lat` double DEFAULT NULL COMMENT '纬度',
  `lng` double DEFAULT NULL COMMENT '经度',
  `distance` varchar(20) DEFAULT NULL COMMENT '距离（km）',
  `score` varchar(10) DEFAULT NULL COMMENT '评分',
  `open_time` varchar(50) DEFAULT NULL COMMENT '营业时间',
  `phone` varchar(20) DEFAULT NULL COMMENT '电话',
  `tags` varchar(100) DEFAULT NULL COMMENT '标签',
  `service` varchar(200) DEFAULT NULL COMMENT '服务项目',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物医院表';

-- ----------------------------
-- Records of pet_hospital
-- ----------------------------
INSERT INTO `pet_hospital` VALUES ('1', '瑞派宠物医院（光谷店）', '武汉市洪山区光谷大道光谷天地', '30.508', '114.408', '1.2km', '4.9', '24小时', '027-87800001', '综合医院,24小时', '疫苗接种 · 绝育手术 · 体检');
INSERT INTO `pet_hospital` VALUES ('2', '芭比堂动物医院（武昌分院）', '武汉市武昌区中北路凯德1818', '30.56', '114.343', '3.5km', '4.8', '09:00-21:00', '027-87286666', '连锁品牌,骨科专科', '骨科手术 · 牙科 · 皮肤病');
INSERT INTO `pet_hospital` VALUES ('3', '联合动物医院（汉口总院）', '武汉市江汉区解放大道武商MALL', '30.59', '114.28', '5.8km', '4.7', '09:00-22:00', '027-85800088', '大型综合,影像中心', 'CT核磁 · 心脏专科 · 肿瘤');
INSERT INTO `pet_hospital` VALUES ('4', '瑞鹏宠物医院（江夏分院）', '武汉市江夏区文化大道联投广场', '30.375', '114.32', '2.1km', '4.6', '09:00-21:00', '027-87990001', '社区医院,疫苗定点', '疫苗接种 · 常规体检 · 驱虫');
INSERT INTO `pet_hospital` VALUES ('5', '爱诺动物医院（南湖店）', '武汉市洪山区南湖大道保利心语', '30.495', '114.315', '0.8km', '4.8', '09:00-20:00', '027-87778899', '猫友好,异宠', '猫咪专科 · 兔子仓鼠 · 绝育');
INSERT INTO `pet_hospital` VALUES ('6', '科道动物医院（徐东店）', '武汉市武昌区徐东大街销品茂', '30.585', '114.355', '4.2km', '4.5', '09:00-21:00', '027-86770022', '眼科专科,转诊中心', '眼科手术 · 转诊急救 · 住院护理');
INSERT INTO `pet_hospital` VALUES ('7', '瑞派宠物医院（光谷店）', '武汉市洪山区光谷大道光谷天地', '30.508', '114.408', '1.2km', '4.9', '24小时', '027-87800001', '综合医院,24小时', '疫苗接种 · 绝育手术 · 体检');
INSERT INTO `pet_hospital` VALUES ('8', '芭比堂动物医院（武昌分院）', '武汉市武昌区中北路凯德1818', '30.56', '114.343', '3.5km', '4.8', '09:00-21:00', '027-87286666', '连锁品牌,骨科专科', '骨科手术 · 牙科 · 皮肤病');
INSERT INTO `pet_hospital` VALUES ('9', '联合动物医院（汉口总院）', '武汉市江汉区解放大道武商MALL', '30.59', '114.28', '5.8km', '4.7', '09:00-22:00', '027-85800088', '大型综合,影像中心', 'CT核磁 · 心脏专科 · 肿瘤');
INSERT INTO `pet_hospital` VALUES ('10', '瑞鹏宠物医院（江夏分院）', '武汉市江夏区文化大道联投广场', '30.375', '114.32', '2.1km', '4.6', '09:00-21:00', '027-87990001', '社区医院,疫苗定点', '疫苗接种 · 常规体检 · 驱虫');
INSERT INTO `pet_hospital` VALUES ('11', '爱诺动物医院（南湖店）', '武汉市洪山区南湖大道保利心语', '30.495', '114.315', '0.8km', '4.8', '09:00-20:00', '027-87778899', '猫友好,异宠', '猫咪专科 · 兔子仓鼠 · 绝育');
INSERT INTO `pet_hospital` VALUES ('12', '科道动物医院（徐东店）', '武汉市武昌区徐东大街销品茂', '30.585', '114.355', '4.2km', '4.5', '09:00-21:00', '027-86770022', '眼科专科,转诊中心', '眼科手术 · 转诊急救 · 住院护理');

-- ----------------------------
-- Table structure for pet_info
-- ----------------------------
DROP TABLE IF EXISTS `pet_info`;
CREATE TABLE `pet_info` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL COMMENT '所属主人id',
  `cate_id` int(11) NOT NULL COMMENT '分类id',
  `breed_id` int(11) NOT NULL COMMENT '品种id',
  `pet_name` varchar(30) NOT NULL COMMENT '宠物昵称',
  `gender` tinyint(4) DEFAULT NULL COMMENT '0母1公',
  `birthday` date DEFAULT NULL COMMENT '出生日期',
  `weight` decimal(5,2) DEFAULT NULL COMMENT '体重kg',
  `color` varchar(30) DEFAULT NULL COMMENT '毛色',
  `health` tinyint(4) DEFAULT 1 COMMENT '健康0异常1正常',
  `pet_img` varchar(255) DEFAULT NULL COMMENT '头像路径',
  `status` tinyint(4) DEFAULT 1 COMMENT '0离世1在养',
  `create_time` datetime DEFAULT current_timestamp(),
  `update_time` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `cate_id` (`cate_id`),
  KEY `breed_id` (`breed_id`),
  CONSTRAINT `pet_info_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `sys_user` (`id`) ON DELETE CASCADE,
  CONSTRAINT `pet_info_ibfk_2` FOREIGN KEY (`cate_id`) REFERENCES `pet_category` (`id`),
  CONSTRAINT `pet_info_ibfk_3` FOREIGN KEY (`breed_id`) REFERENCES `pet_breed` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物基础档案';

-- ----------------------------
-- Records of pet_info
-- ----------------------------

-- ----------------------------
-- Table structure for pet_note
-- ----------------------------
DROP TABLE IF EXISTS `pet_note`;
CREATE TABLE `pet_note` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_openid` varchar(64) DEFAULT NULL COMMENT '用户OpenID',
  `pet_id` int(11) DEFAULT NULL COMMENT '宠物ID',
  `title` varchar(100) DEFAULT NULL COMMENT '笔记标题',
  `content` text DEFAULT NULL COMMENT '笔记内容',
  `create_time` datetime DEFAULT current_timestamp(),
  `update_time` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物笔记表';

-- ----------------------------
-- Records of pet_note
-- ----------------------------

-- ----------------------------
-- Table structure for pet_record
-- ----------------------------
DROP TABLE IF EXISTS `pet_record`;
CREATE TABLE `pet_record` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_openid` varchar(64) DEFAULT NULL COMMENT '用户ID',
  `pet_id` int(11) DEFAULT NULL COMMENT '宠物ID',
  `weight` decimal(5,2) DEFAULT NULL COMMENT '体重(kg)',
  `height` decimal(5,1) DEFAULT NULL COMMENT '身长(cm)',
  `record_date` varchar(10) DEFAULT NULL COMMENT '记录日期 yyyy-MM-dd',
  `remark` varchar(200) DEFAULT NULL COMMENT '备注',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物健康记录表';

-- ----------------------------
-- Records of pet_record
-- ----------------------------

-- ----------------------------
-- Table structure for pet_remind
-- ----------------------------
DROP TABLE IF EXISTS `pet_remind`;
CREATE TABLE `pet_remind` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_openid` varchar(64) DEFAULT NULL COMMENT '用户OpenID',
  `pet_id` int(11) DEFAULT NULL COMMENT '宠物ID',
  `remind_type` varchar(20) DEFAULT NULL COMMENT '提醒类型：1疫苗/2驱虫/3体检/4洗澡/5剪指甲/6喂食/7遛狗/8断奶/9其他',
  `title` varchar(100) DEFAULT NULL COMMENT '提醒标题',
  `remind_date` varchar(10) DEFAULT NULL COMMENT '提醒日期 yyyy-MM-dd',
  `remind_time` varchar(10) DEFAULT NULL COMMENT '提醒时间 HH:mm',
  `remark` varchar(200) DEFAULT NULL COMMENT '备注',
  `status` tinyint(4) DEFAULT 0 COMMENT '状态：0待完成/1已完成/2过期',
  `is_auto` tinyint(4) DEFAULT 0 COMMENT '是否自动生成：0手动/1系统自动',
  `create_time` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='宠物提醒表';

-- ----------------------------
-- Records of pet_remind
-- ----------------------------

-- ----------------------------
-- Table structure for sys_user
-- ----------------------------
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `username` varchar(50) NOT NULL COMMENT '登录账号',
  `password` varchar(100) NOT NULL DEFAULT '123456' COMMENT '密码',
  `nick_name` varchar(30) DEFAULT NULL COMMENT '昵称',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `role` tinyint(4) DEFAULT 1 COMMENT '角色：0管理员 1普通用户',
  `status` tinyint(4) DEFAULT 1 COMMENT '状态0禁用1正常',
  `create_time` datetime DEFAULT current_timestamp(),
  `update_time` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='系统用户表';

-- ----------------------------
-- Records of sys_user
-- ----------------------------
INSERT INTO `sys_user` VALUES ('1', 'admin', '123456', '系统管理员', null, '0', '1', '2026-06-06 17:37:47', '2026-06-06 17:37:47');
INSERT INTO `sys_user` VALUES ('2', 'user01', '123456', '饲养员', null, '1', '1', '2026-06-06 17:37:47', '2026-06-06 17:37:47');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `id` int(11) NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `create_time` datetime DEFAULT current_timestamp() COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES ('1', 'admin', 'admin', null, null, '2026-06-19 15:50:46');
INSERT INTO `user` VALUES ('2', 'xy', '1234', '猫猫狗狗', '11111111111', '2026-06-19 15:51:29');
