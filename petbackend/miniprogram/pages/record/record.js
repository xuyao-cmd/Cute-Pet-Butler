/**
 * 记录页面（健康 + 喂养 + 消费）
 */
const api = require('../../utils/api.js');

Page({
    data: {
        // 当前 tab
        currentTab: 0,
        tabs: ['健康记录', '喂养提醒', '消费记账'],

        // 健康记录
        healthPetId: '',
        healthContent: '',

        // 喂养提醒
        feedPetId: '',
        feedTime: '08:00',
        feedFood: '',
        feedRemark: '',

        // 消费记账
        costType: '食品',
        costMoney: '',
        costTypeArray: ['食品', '医疗', '玩具', '美容', '其他'],
        costTypeIndex: 0
    },

    switchTab(e) {
        this.setData({ currentTab: e.currentTarget.dataset.index });
    },

    // ========== 健康记录 ==========
    onHealthPetIdInput(e) { this.setData({ healthPetId: parseInt(e.detail.value) || '' }); },
    onHealthContentInput(e) { this.setData({ healthContent: e.detail.value }); },

    saveHealth() {
        const { healthPetId, healthContent } = this.data;
        if (!healthPetId) {
            wx.showToast({ title: '请输入宠物ID', icon: 'none' });
            return;
        }
        if (!healthContent) {
            wx.showToast({ title: '请输入记录内容', icon: 'none' });
            return;
        }
        wx.showLoading({ title: '保存中...' });
        api.addHealthRecord(healthPetId, healthContent).then(res => {
            wx.hideLoading();
            wx.showToast({ title: res.msg || '保存成功', icon: res.code === 200 ? 'success' : 'none' });
        }).catch(() => {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'none' });
        });
    },

    // ========== 喂养提醒 ==========
    onFeedPetIdInput(e) { this.setData({ feedPetId: parseInt(e.detail.value) || '' }); },
    onFeedTimeChange(e) { this.setData({ feedTime: e.detail.value }); },
    onFeedTimeInput(e) { this.setData({ feedTime: e.detail.value }); },
    onFeedFoodInput(e) { this.setData({ feedFood: e.detail.value }); },
    onFeedRemarkInput(e) { this.setData({ feedRemark: e.detail.value }); },

    saveFeed() {
        const { feedPetId, feedTime, feedFood, feedRemark } = this.data;
        if (!feedPetId) {
            wx.showToast({ title: '请输入宠物ID', icon: 'none' });
            return;
        }
        if (!feedFood) {
            wx.showToast({ title: '请输入食物', icon: 'none' });
            return;
        }
        wx.showLoading({ title: '设置中...' });
        api.addFeedPlan(feedPetId, feedTime, feedFood, feedRemark).then(res => {
            wx.hideLoading();
            wx.showToast({ title: res.msg || '设置成功', icon: res.code === 200 ? 'success' : 'none' });
        }).catch(() => {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'none' });
        });
    },

    // ========== 消费记账 ==========
    onCostTypeChange(e) {
        const index = parseInt(e.detail.value);
        this.setData({ costTypeIndex: index, costType: this.data.costTypeArray[index] });
    },
    onCostMoneyInput(e) { this.setData({ costMoney: parseFloat(e.detail.value) || '' }); },

    saveCost() {
        const { costMoney } = this.data;
        if (!costMoney || costMoney <= 0) {
            wx.showToast({ title: '请输入金额', icon: 'none' });
            return;
        }
        const userInfo = wx.getStorageSync('userInfo');
        const userId = userInfo ? userInfo.id : 1;

        wx.showLoading({ title: '保存中...' });
        api.addCostRecord(userId, this.data.costType, costMoney).then(res => {
            wx.hideLoading();
            wx.showToast({ title: res.msg || '保存成功', icon: res.code === 200 ? 'success' : 'none' });
        }).catch(() => {
            wx.hideLoading();
            wx.showToast({ title: '网络错误', icon: 'none' });
        });
    }
});
