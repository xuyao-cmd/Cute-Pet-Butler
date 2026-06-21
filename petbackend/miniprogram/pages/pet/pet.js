/**
 * 宠物管理页面
 */
const api = require('../../utils/api.js');

Page({
    data: {
        petList: [],
        // 添加宠物表单
        petName: '',
        petType: '猫',
        petAge: 0,
        petSex: '未知',
        typeArray: ['猫', '狗', '兔子', '其他'],
        typeIndex: 0,
        sexArray: ['公', '母', '未知'],
        sexIndex: 2
    },

    onShow() {
        this.loadPetList();
    },

    // 加载宠物列表
    loadPetList() {
        const userInfo = wx.getStorageSync('userInfo');
        const userId = userInfo ? userInfo.id : 1;

        api.getPetList(userId).then(res => {
            if (res.code === 200) {
                this.setData({ petList: res.data || [] });
            }
        });
    },

    // 表单输入
    onNameInput(e) { this.setData({ petName: e.detail.value }); },
    onAgeInput(e) { this.setData({ petAge: parseInt(e.detail.value) || 0 }); },
    onTypeChange(e) {
        const index = parseInt(e.detail.value);
        this.setData({ typeIndex: index, petType: this.data.typeArray[index] });
    },
    onSexChange(e) {
        const index = parseInt(e.detail.value);
        this.setData({ sexIndex: index, petSex: this.data.sexArray[index] });
    },

    // 添加宠物
    addPet() {
        const { petName, petType, petAge, petSex } = this.data;
        if (!petName) {
            wx.showToast({ title: '请输入宠物名称', icon: 'none' });
            return;
        }

        const userInfo = wx.getStorageSync('userInfo');
        const userId = userInfo ? userInfo.id : 1;

        wx.showLoading({ title: '保存中...' });

        api.addPet(userId, petName, petType, petAge, petSex).then(res => {
            wx.hideLoading();
            wx.showToast({ title: res.msg, icon: res.code === 200 ? 'success' : 'none' });
            if (res.code === 200) {
                this.loadPetList();
            }
        });
    },

    // 选择头像
    chooseAvatar() {
        wx.chooseImage({
            count: 1,
            success: (res) => {
                const filePath = res.tempFilePaths[0];
                api.uploadImage(filePath).then(res => {
                    console.log('上传结果:', res);
                    wx.showToast({ title: res.msg, icon: 'none' });
                });
            }
        });
    }
});
