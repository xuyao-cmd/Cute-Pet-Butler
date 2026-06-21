/**
 * 微信小程序 - 宠物管理系统入口
 */

App({
    onLaunch() {
        console.log('宠物管理系统小程序启动');
    },

    globalData: {
        // 登录成功后存储用户信息
        userInfo: null,
        // 后端接口地址
        baseUrl: 'http://localhost:8080'
    }
});
