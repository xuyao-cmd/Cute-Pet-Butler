Page({
  data: {
    id: null,
    mating: null,
    babies: [],
    birthDate: '',
    totalCount: '4',
    aliveCount: '4'
  },
  onLoad(options) {
    this.setData({ id: options.id })
    this.loadDetail()
  },
  onShow() { this.loadBabies() },

  loadDetail() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/breed/detail',
      data: { id: this.data.id },
      success: res => this.setData({ mating: res.data })
    })
  },
  loadBabies() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/breed/babies',
      data: { matingId: this.data.id },
      success: res => this.setData({ babies: res.data || [] })
    })
  },
  setBirthDate(e) { this.setData({ birthDate: e.detail.value }) },
  setTotal(e) { this.setData({ totalCount: e.detail.value }) },
  setAlive(e) { this.setData({ aliveCount: e.detail.value }) },

  submitBirth() {
    if (!this.data.birthDate) {
      return wx.showToast({ title: '请选择出生日期', icon: 'none' })
    }
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/breed/confirmBirth',
      method: 'POST',
      data: {
        id: this.data.id,
        actualDate: this.data.birthDate,
        totalCount: parseInt(this.data.totalCount) || 0,
        aliveCount: parseInt(this.data.aliveCount) || 0
      },
      success: () => {
        wx.showToast({ title: '生产记录完成，幼崽已生成' })
        this.loadDetail()
        this.loadBabies()
      }
    })
  },
  goBaby(e) {
    wx.navigateTo({ url: '/pages/breed/babyDetail?id=' + e.currentTarget.dataset.id })
  }
})
