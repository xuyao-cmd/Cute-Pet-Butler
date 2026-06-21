Page({
  data: { list: [] },
  onShow() { this.getList() },
  getList() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/breed/list',
      data: { openid: app.globalData.openid },
      success: res => this.setData({ list: res.data || [] })
    })
  },
  goAdd() { wx.navigateTo({ url: '/pages/breed/breedAdd' }) },
  goDetail(e) { wx.navigateTo({ url: '/pages/breed/breedDetail?id=' + e.currentTarget.dataset.id }) }
})
