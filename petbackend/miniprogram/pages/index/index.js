/**
 * 首页 - 产品介绍
 * 参考宠客帮设计风格：现代简约、卡片化、品牌蓝紫主色调
 */
Page({
    data: {
        // 功能卡片列表
        features: [
            {
                icon: '🐱',
                title: '宠物档案',
                desc: '记录宠物基本信息、品种、年龄、性别，支持多宠物管理',
                bg: '#EEF1FE'
            },
            {
                icon: '💊',
                title: '健康记录',
                desc: '追踪疫苗、驱虫、体检等健康数据，生成完整健康档案',
                bg: '#FFF3E0'
            },
            {
                icon: '🍖',
                title: '喂养提醒',
                desc: '自定义喂养计划，定时提醒喂食，科学管理宠物饮食',
                bg: '#E8F5E9'
            },
            {
                icon: '💰',
                title: '消费记账',
                desc: '记录食品、医疗、美容等消费，清晰掌握养宠花费',
                bg: '#FCE4EC'
            },
            {
                icon: '📸',
                title: '照片管理',
                desc: '上传宠物萌照，记录成长瞬间，一键分享给好友',
                bg: '#E3F2FD'
            },
            {
                icon: '📊',
                title: '数据看板',
                desc: '可视化展示喂养、消费趋势，智能分析宠物健康状况',
                bg: '#F3E5F5'
            }
        ],

        // 应用场景
        scenes: [
            {
                title: '新手养宠',
                desc: '不知道如何科学喂养？系统提供完整指导方案'
            },
            {
                title: '多宠家庭',
                desc: '同时管理多只宠物，每只独立档案互不干扰'
            },
            {
                title: '健康管理',
                desc: '按时疫苗驱虫提醒，记录每一次体检数据'
            },
            {
                title: '消费管控',
                desc: '清晰分类记账，合理规划养宠预算'
            }
        ]
    },

    onLoad() {
        console.log('智能宠物管家首页加载');
    },

    onShow() {
        // 检查登录状态，更新按钮行为
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo) {
            getApp().globalData.userInfo = userInfo;
        }
    },

    /**
     * 进入系统 - 跳转到功能页面
     * 已登录 → 跳转宠物管理页
     * 未登录 → 跳转登录页
     */
    goToSystem() {
        const userInfo = wx.getStorageSync('userInfo');
        if (userInfo) {
            // 已登录，切换 tab 到宠物页面
            wx.switchTab({ url: '/pages/pet/pet' });
        } else {
            // 未登录，跳转登录页
            wx.navigateTo({ url: '/pages/login/login' });
        }
    },

    /**
     * 了解详情 - 跳转到详情介绍页面
     */
    goToDetail() {
        wx.navigateTo({ url: '/pages/detail/detail' });
    },

    /**
     * 分享配置
     */
    onShareAppMessage() {
        return {
            title: '智能宠物管家 - 一站式宠物管理平台',
            path: '/pages/index/index',
            imageUrl: ''
        };
    }
});
