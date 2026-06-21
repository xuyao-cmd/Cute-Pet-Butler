Page({
  data: { petList: [] },
  onShow() {
    const app = getApp()
    app.onReady(() => this.loadPets())
  },
  loadPets() {
    const app = getApp()
    console.log('petList 请求 openid:', app.globalData.openid)
    wx.request({
      url: app.globalData.baseUrl + '/pet/list',
      data: { openid: app.globalData.openid },
      success: res => {
        console.log('petList 返回:', res.data)
        const data = res.data
        const list = (data.list || []).map(p => ({
          ...p,
          avatar: this.sanitizeAvatar(p.avatar)
        }))
        this.setData({ petList: list })
      },
      fail: err => {
        console.error('petList 请求失败:', err)
        wx.showToast({ title: '加载失败，请检查网络', icon: 'none' })
      }
    })
  },
  sanitizeAvatar(url) {
    if (!url) return ''
    const badPatterns = ['tmp_', 'tmp/', '__store__', 'wxfile://', 'blob:', '127.0.0.1']
    for (const p of badPatterns) {
      if (url.includes(p)) return ''
    }
    return url
  },
  goAdd() { wx.switchTab({ url: '/pages/addPet/addPet' }) },
  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: '/pages/editPet/editPet?id=' + id })
  }
})
