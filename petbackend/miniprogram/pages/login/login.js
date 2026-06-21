/**
 * 登录页面 - 智能宠物管家
 * 支持登录/注册切换、密码显隐、完整表单校验
 */
const api = require('../../utils/api.js');

Page({
    data: {
        isRegister: false,
        showPassword: false,
        username: '',
        password: '',
        nickname: '',
        phone: ''
    },

    // 切换登录/注册模式
    toggleMode() {
        this.setData({
            isRegister: !this.data.isRegister,
            username: '',
            password: '',
            nickname: '',
            phone: '',
            showPassword: false
        });
    },

    // 切换密码可见
    togglePassword() {
        this.setData({ showPassword: !this.data.showPassword });
    },

    // 输入用户名
    onUsernameInput(e) {
        this.setData({ username: e.detail.value });
    },

    // 输入密码
    onPasswordInput(e) {
        this.setData({ password: e.detail.value });
    },

    // 输入昵称
    onNicknameInput(e) {
        this.setData({ nickname: e.detail.value });
    },

    // 输入手机号
    onPhoneInput(e) {
        this.setData({ phone: e.detail.value });
    },

    // 登录
    doLogin() {
        const { username, password } = this.data;
        if (!username || !password) {
            wx.showToast({ title: '请输入账号和密码', icon: 'none' });
            return;
        }

        wx.showLoading({ title: '登录中...' });

        api.userLogin(username, password).then(res => {
            wx.hideLoading();
            if (res.code === 200) {
                // 存储用户信息
                getApp().globalData.userInfo = res.data;
                wx.setStorageSync('userInfo', res.data);

                wx.showToast({ title: '登录成功', icon: 'success' });
                // 跳转到首页
                setTimeout(() => {
                    wx.switchTab({ url: '/pages/index/index' });
                }, 1000);
            } else {
                wx.showToast({ title: res.msg || '登录失败', icon: 'none' });
            }
        }).catch(err => {
            wx.hideLoading();
            wx.showToast({ title: '网络错误，请检查后端服务', icon: 'none' });
            console.error('登录错误:', err);
        });
    },

    // 注册
    doRegister() {
        const { username, password, nickname, phone } = this.data;
        if (!username || !password) {
            wx.showToast({ title: '请输入账号和密码', icon: 'none' });
            return;
        }
        if (password.length < 6) {
            wx.showToast({ title: '密码至少6位', icon: 'none' });
            return;
        }

        wx.showLoading({ title: '注册中...' });

        const nick = nickname || username;
        api.userRegister(username, password, nick, phone || '').then(res => {
            wx.hideLoading();
            if (res.code === 200) {
                wx.showToast({ title: '注册成功，请登录', icon: 'success' });
                // 自动切换到登录模式
                this.setData({ isRegister: false, password: '' });
            } else {
                wx.showToast({ title: res.msg || '注册失败', icon: 'none' });
            }
        }).catch(err => {
            wx.hideLoading();
            wx.showToast({ title: '网络错误，请检查后端服务', icon: 'none' });
            console.error('注册错误:', err);
        });
    }
});
