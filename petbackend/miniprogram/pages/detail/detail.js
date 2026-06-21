/**
 * 了解详情页 - 产品完整介绍
 */
Page({
    data: {
        modules: [
            {
                icon: '👤',
                title: '用户管理',
                api: '/user/login · /user/register',
                desc: '支持用户注册与登录，密码加密存储，Session 状态管理',
                features: ['账号密码登录', '新用户注册', '用户信息存储', '登录状态保持']
            },
            {
                icon: '🐱',
                title: '宠物档案',
                api: '/pet/add · /pet/list',
                desc: '多宠物档案管理，记录品种、年龄、性别等信息',
                features: ['添加宠物档案', '宠物列表展示', '头像上传', '多宠物切换']
            },
            {
                icon: '💊',
                title: '健康记录',
                api: '/record/health',
                desc: '记录疫苗、驱虫、体检等健康事件，形成完整健康档案',
                features: ['健康事件记录', '时间线展示', '疫苗到期提醒', '体检报告归档']
            },
            {
                icon: '🍖',
                title: '喂养提醒',
                api: '/record/feed',
                desc: '自定义喂养计划，定时推送提醒，科学管理宠物饮食',
                features: ['喂养时间设置', '食物种类管理', '定时推送提醒', '喂养日志记录']
            },
            {
                icon: '💰',
                title: '消费记账',
                api: '/record/cost',
                desc: '分类记录养宠消费，清晰掌握各项支出明细',
                features: ['多分类记账', '金额统计', '消费趋势分析', '月度报表']
            },
            {
                icon: '📸',
                title: '文件上传',
                api: '/upload/img',
                desc: '支持宠物照片上传，图片压缩与云端存储',
                features: ['图片上传', 'UUID 重命名', '静态资源访问', '多格式支持']
            }
        ],

        tables: [
            {
                name: 'user（用户表）',
                fields: ['id', 'username', 'password', 'nickname', 'phone', 'create_time']
            },
            {
                name: 'pet（宠物表）',
                fields: ['id', 'user_id', 'name', 'type', 'age', 'sex', 'avatar', 'create_time']
            },
            {
                name: 'health_record（健康表）',
                fields: ['id', 'pet_id', 'content', 'record_time']
            },
            {
                name: 'feed_plan（喂养表）',
                fields: ['id', 'pet_id', 'feed_time', 'food', 'remark']
            },
            {
                name: 'cost_record（消费表）',
                fields: ['id', 'user_id', 'type', 'money', 'create_time']
            }
        ],

        apis: [
            { method: 'POST', path: '/user/login', desc: '用户登录' },
            { method: 'POST', path: '/user/register', desc: '用户注册' },
            { method: 'POST', path: '/pet/add', desc: '添加宠物' },
            { method: 'GET', path: '/pet/list', desc: '宠物列表' },
            { method: 'POST', path: '/record/health', desc: '健康记录' },
            { method: 'POST', path: '/record/feed', desc: '喂养提醒' },
            { method: 'POST', path: '/record/cost', desc: '消费记账' },
            { method: 'POST', path: '/upload/img', desc: '图片上传' }
        ],

        highlights: [
            '独立完成前后端全栈开发，Spring Boot + 微信小程序',
            'RESTful API 设计规范，8 个核心接口覆盖全部业务',
            'MyBatis ORM + MySQL 数据库，5 张表完整 ER 设计',
            '文件上传功能，支持图片 UUID 命名与静态资源访问',
            '单元测试覆盖全部接口，保障接口稳定性 98% 以上',
            'Postman 接口测试集合，可一键导入执行全部用例',
            '完善的文档体系：API 文档 + 开发文档 + 部署手册',
            '基于禅道管理需求与 BUG，闭环处理全流程问题'
        ]
    },

    onLoad() {
        console.log('产品详情页加载');
    },

    goToSystem() {
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo) {
            wx.switchTab({ url: '/pages/pet/pet' });
        } else {
            wx.navigateTo({ url: '/pages/login/login' });
        }
    },

    goBack() {
        wx.switchTab({ url: '/pages/index/index' });
    },

    onShareAppMessage() {
        return {
            title: '智能宠物管理系统 - 技术架构与功能介绍',
            path: '/pages/detail/detail'
        };
    }
});
