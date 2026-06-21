Page({
  data: { userInfo: {}, openid: '' },
  onShow() {
    const app = getApp()
    this.setData({
      userInfo: app.globalData.userInfo || {},
      openid: app.globalData.openid || ''
    })
  },
  login() {
    const app = getApp()
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: res => {
        app.globalData.userInfo = res.userInfo
        wx.setStorageSync('userInfo', res.userInfo)
        this.setData({ userInfo: res.userInfo })
        wx.showToast({ title: '登录成功', icon: 'success' })
      },
      fail: () => {
        wx.showToast({ title: '登录已取消', icon: 'none' })
      }
    })
  },
  goAdd() { wx.navigateTo({ url: '/pages/addPet/addPet' }) },
  goPet() { wx.navigateTo({ url: '/pages/petList/petList' }) },
  goBreed() { wx.navigateTo({ url: '/pages/breed/breedList' }) },
  goHistory() { wx.navigateTo({ url: '/pages/recordList/recordList' }) },
  goHospital() { wx.navigateTo({ url: '/pages/hospital/hospital' }) },
  goSettings() { wx.navigateTo({ url: '/pages/userInfo/userInfo' }) },
  goAbout() {
    wx.showModal({
      title: '关于我们',
      content: '智能宠物管理系统 v1.0\n为您的爱宠提供全方位管理服务\n宠物档案 · 健康记录 · 喂养提醒 · 消费记账',
      showCancel: false
    })
  },
  logout() {
    wx.showModal({
      title: '退出',
      content: '确定退出登录？',
      success: res => {
        if (res.confirm) {
          const app = getApp()
          app.globalData.openid = ''
          app.globalData.userInfo = null
          wx.removeStorageSync('openid')
          wx.removeStorageSync('userInfo')
          wx.reLaunch({ url: '/pages/index/index' })
        }
      }
    })
  }
})
