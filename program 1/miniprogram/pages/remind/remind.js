const app = getApp()
const TYPE_MAP = {
  1: 'vaccine', 2: 'worm', 3: 'hospital', 4: 'shop',
  5: 'bath', 6: 'beauty', 7: 'feed', 8: 'breed'
}
const TYPE_NAMES = { 1: '疫苗', 2: '驱虫', 3: '就医', 4: '采购', 5: '洗澡', 6: '美容', 7: '喂食', 8: '繁育节点' }
Page({
  data: { latestList: [], allList: [] },
  onShow() {
    const app = getApp()
    app.onReady(() => this.getList())
  },
  getList() {
    wx.request({
      url: app.globalData.baseUrl + '/remind/list',
      data: { openid: app.globalData.openid },
      success: res => {
        const list = (res.data.list || []).map(item => ({
          ...item,
          type: TYPE_NAMES[item.remindType] || '其他',
          typeClass: TYPE_MAP[item.remindType] || 'other'
        }))
        this.setData({
          latestList: list.slice(0, 5),
          allList: list
        })
      }
    })
  },
  goAdd() { wx.navigateTo({ url: '/pages/remind/add' }) },
  toggleDone(e) {
    const id = e.currentTarget.dataset.id
    wx.request({
      url: app.globalData.baseUrl + '/remind/done',
      method: 'POST',
      data: { id },
      success: () => this.getList()
    })
  }
})
