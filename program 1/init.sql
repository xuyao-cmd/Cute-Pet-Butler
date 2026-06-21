-- ============================================
-- 智能宠物管理小程序 - 数据库初始化脚本
-- 使用方法：在 Navicat/MySQL Workbench 中打开此文件直接运行
-- ============================================

CREATE DATABASE IF NOT EXISTS pet_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE pet_db;

-- ============================================
-- 0. 用户信息表（免二次登录）
-- ============================================
CREATE TABLE IF NOT EXISTS user_info (
    openid          VARCHAR(64) PRIMARY KEY COMMENT '微信OpenID（主键）',
    nick_name       VARCHAR(50)  COMMENT '用户昵称',
    avatar_url      VARCHAR(500) COMMENT '头像URL',
    last_login_time DATETIME     COMMENT '最近登录时间',
    create_time     DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='用户信息表';

-- ============================================
-- 1. 宠物基本信息表
-- ============================================
CREATE TABLE IF NOT EXISTS pet_info (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    name        VARCHAR(50)   COMMENT '宠物名字',
    type        VARCHAR(10)   COMMENT '品类：猫/狗',
    breed       VARCHAR(50)   COMMENT '品种',
    color       VARCHAR(50)   COMMENT '颜色',
    gender      VARCHAR(10)   COMMENT '性别：公/母',
    sterilize   TINYINT DEFAULT 0 COMMENT '绝育：0未绝育/1已绝育',
    birthday    VARCHAR(10)   COMMENT '生日 yyyy-MM-dd',
    avatar      VARCHAR(500)  COMMENT '头像URL',
    status      TINYINT DEFAULT 0 COMMENT '状态：0正常/1已删除',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='宠物基本信息表';

-- ============================================
-- 2. 提醒表
-- ============================================
CREATE TABLE IF NOT EXISTS pet_remind (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    pet_id      INT           COMMENT '宠物ID',
    remind_type VARCHAR(20)   COMMENT '提醒类型：1疫苗/2驱虫/3体检/4洗澡/5剪指甲/6喂食/7遛狗/8断奶/9其他',
    title       VARCHAR(100)  COMMENT '提醒标题',
    remind_date VARCHAR(10)   COMMENT '提醒日期 yyyy-MM-dd',
    remind_time VARCHAR(10)   COMMENT '提醒时间 HH:mm',
    remark      VARCHAR(200)  COMMENT '备注',
    status      TINYINT DEFAULT 0 COMMENT '状态：0待完成/1已完成/2过期',
    is_auto     TINYINT DEFAULT 0 COMMENT '是否自动生成：0手动/1系统自动',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='宠物提醒表';

-- ============================================
-- 3. 财务记录表
-- ============================================
CREATE TABLE IF NOT EXISTS finance_record (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    pet_id      INT           COMMENT '宠物ID（0表示通用）',
    money       DECIMAL(10,2) COMMENT '金额',
    record_type TINYINT       COMMENT '类型：1收入/2支出',
    classify    VARCHAR(50)   COMMENT '分类：猫粮/狗粮/零食/玩具/医疗/美容/繁育/其他',
    record_date VARCHAR(10)   COMMENT '记录日期 yyyy-MM-dd',
    remark      VARCHAR(200)  COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='财务记录表';

-- ============================================
-- 4. 繁育窝次表
-- ============================================
CREATE TABLE IF NOT EXISTS breed_mating (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_openid   VARCHAR(64)   COMMENT '用户OpenID',
    male_pet_id   INT           COMMENT '公宠物ID',
    female_pet_id INT           COMMENT '母宠物ID',
    mate_date     VARCHAR(10)   COMMENT '配种日期 yyyy-MM-dd',
    expect_date   VARCHAR(10)   COMMENT '预产日期 yyyy-MM-dd',
    actual_date   VARCHAR(10)   COMMENT '实际生产日期 yyyy-MM-dd',
    total_count   INT DEFAULT 0 COMMENT '总产仔数',
    alive_count   INT DEFAULT 0 COMMENT '存活数',
    status        TINYINT DEFAULT 1 COMMENT '状态：1待产/2已生产/3已结束',
    remark        VARCHAR(200)  COMMENT '备注',
    create_time   DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='繁育窝次表';

-- ============================================
-- 5. 幼崽表
-- ============================================
CREATE TABLE IF NOT EXISTS breed_baby (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    mating_id   INT           COMMENT '窝次ID',
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    name        VARCHAR(50)   COMMENT '幼崽名称',
    birth_date  VARCHAR(10)   COMMENT '出生日期 yyyy-MM-dd',
    color       VARCHAR(50)   COMMENT '颜色花纹',
    weight      VARCHAR(20)   COMMENT '体重(g)',
    sell_status TINYINT DEFAULT 0 COMMENT '出售状态：0在售/1已预定/2已售出',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='繁育幼崽表';

-- ============================================
-- 6. 幼崽销售记录表
-- ============================================
CREATE TABLE IF NOT EXISTS breed_sell (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    baby_id     INT           COMMENT '幼崽ID',
    buyer_name  VARCHAR(50)   COMMENT '买家姓名',
    buyer_phone VARCHAR(20)   COMMENT '买家电话',
    price       DECIMAL(10,2) COMMENT '售价',
    sell_date   VARCHAR(10)   COMMENT '出售日期 yyyy-MM-dd',
    remark      VARCHAR(200)  COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='幼崽销售记录表';

-- ============================================
-- 7. 健康记录表（体重/身长）
-- ============================================
CREATE TABLE IF NOT EXISTS pet_record (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户ID',
    pet_id      INT           COMMENT '宠物ID',
    weight      DECIMAL(5,2)  COMMENT '体重(kg)',
    height      DECIMAL(5,1)  COMMENT '身长(cm)',
    record_date VARCHAR(10)   COMMENT '记录日期 yyyy-MM-dd',
    remark      VARCHAR(200)  COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='宠物健康记录表';

-- ============================================
-- 8. 宠物医院表
-- ============================================
CREATE TABLE IF NOT EXISTS pet_hospital (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    name      VARCHAR(100)  COMMENT '医院名称',
    address   VARCHAR(200)  COMMENT '地址',
    lat       DOUBLE        COMMENT '纬度',
    lng       DOUBLE        COMMENT '经度',
    distance  VARCHAR(20)   COMMENT '距离（km）',
    score     VARCHAR(10)   COMMENT '评分',
    open_time VARCHAR(50)   COMMENT '营业时间',
    phone     VARCHAR(20)   COMMENT '电话',
    tags      VARCHAR(100)  COMMENT '标签',
    service   VARCHAR(200)  COMMENT '服务项目'
) COMMENT='宠物医院表';

-- ============================================
-- 9. 笔记表
-- ============================================
CREATE TABLE IF NOT EXISTS pet_note (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    pet_id      INT           COMMENT '宠物ID',
    title       VARCHAR(100)  COMMENT '笔记标题',
    content     TEXT          COMMENT '笔记内容',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='宠物笔记表';

-- ============================================
-- 10. 医院演示数据（武汉地区 6 家）
-- ============================================
INSERT INTO pet_hospital (name, address, lat, lng, distance, score, open_time, phone, tags, service) VALUES
('瑞派宠物医院（光谷店）',   '武汉市洪山区光谷大道光谷天地',        30.508, 114.408, '1.2km', '4.9', '24小时',       '027-87800001', '综合医院,24小时',     '疫苗接种 · 绝育手术 · 体检'),
('芭比堂动物医院（武昌分院）', '武汉市武昌区中北路凯德1818',          30.560, 114.343, '3.5km', '4.8', '09:00-21:00',  '027-87286666', '连锁品牌,骨科专科',   '骨科手术 · 牙科 · 皮肤病'),
('联合动物医院（汉口总院）',   '武汉市江汉区解放大道武商MALL',       30.590, 114.280, '5.8km', '4.7', '09:00-22:00',  '027-85800088', '大型综合,影像中心',   'CT核磁 · 心脏专科 · 肿瘤'),
('瑞鹏宠物医院（江夏分院）',   '武汉市江夏区文化大道联投广场',       30.375, 114.320, '2.1km', '4.6', '09:00-21:00',  '027-87990001', '社区医院,疫苗定点',   '疫苗接种 · 常规体检 · 驱虫'),
('爱诺动物医院（南湖店）',    '武汉市洪山区南湖大道保利心语',        30.495, 114.315, '0.8km', '4.8', '09:00-20:00',  '027-87778899', '猫友好,异宠',         '猫咪专科 · 兔子仓鼠 · 绝育'),
('科道动物医院（徐东店）',    '武汉市武昌区徐东大街销品茂',          30.585, 114.355, '4.2km', '4.5', '09:00-21:00',  '027-86770022', '眼科专科,转诊中心',   '眼科手术 · 转诊急救 · 住院护理');
