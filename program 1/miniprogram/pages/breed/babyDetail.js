Page({
  data: { id: null, baby: null, buyerName: '', buyerPhone: '', price: '', sellRemark: '' },
  onLoad(options) {
    this.setData({ id: options.id })
    this.loadBaby()
  },
  loadBaby() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/breed/baby/detail',
      data: { id: this.data.id },
      success: res => this.setData({ baby: res.data || {} })
    })
  },
  setName(e) { this.setData({ 'baby.name': e.detail.value }) },
  setColor(e) { this.setData({ 'baby.color': e.detail.value }) },
  setWeight(e) { this.setData({ 'baby.weight': e.detail.value }) },
  saveBaby() {
    const app = getApp()
    const b = this.data.baby
    wx.request({
      url: app.globalData.baseUrl + '/breed/baby/update',
      method: 'POST',
      data: { id: b.id, name: b.name, color: b.color, weight: b.weight },
      success: () => {
        wx.showToast({ title: '保存成功' })
        this.loadBaby()
      }
    })
  },
  setBuyerName(e) { this.setData({ buyerName: e.detail.value }) },
  setBuyerPhone(e) { this.setData({ buyerPhone: e.detail.value }) },
  setPrice(e) { this.setData({ price: e.detail.value }) },
  setSellRemark(e) { this.setData({ sellRemark: e.detail.value }) },
  doSell() {
    if (!this.data.buyerName || !this.data.price) {
      return wx.showToast({ title: '请填写买家和价格', icon: 'none' })
    }
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/breed/baby/sell',
      method: 'POST',
      data: {
        id: this.data.id,
        buyerName: this.data.buyerName,
        buyerPhone: this.data.buyerPhone,
        price: parseFloat(this.data.price),
        remark: this.data.sellRemark
      },
      success: () => {
        wx.showToast({ title: '出售完成' })
        setTimeout(() => wx.navigateBack(), 1200)
      }
    })
  }
})
