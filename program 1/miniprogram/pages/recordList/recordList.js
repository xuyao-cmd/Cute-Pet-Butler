Page({
  data: {
    petList: [],
    petIndex: -1,  // -1 = 全部宠物
    pickerIndex: 0,  // picker 中的索引（0=全部）
    pickerRange: [{ id: 0, name: '🐾 全部宠物' }],
    recordList: [],
    loading: false
  },
  onLoad() {
    const app = getApp()
    app.onReady(() => this.loadPets())
  },
  loadPets() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/pet/list/active',
      data: { openid: app.globalData.openid },
      success: res => {
        const list = res.data.list || []
        const pickerRange = [{ id: 0, name: '🐾 全部宠物' }, ...list]
        this.setData({ petList: list, pickerRange })
        this.loadRecords()
      }
    })
  },
  petChange(e) {
    const pickerIdx = parseInt(e.detail.value)
    const petIndex = pickerIdx - 1  // 0=全部, 1=第一只...
    this.setData({ pickerIndex: pickerIdx, petIndex })
    this.loadRecords()
  },
  loadRecords() {
    const app = getApp()
    const petIdx = this.data.petIndex
    const pet = petIdx >= 0 ? this.data.petList[petIdx] : null
    this.setData({ loading: true })
    wx.request({
      url: app.globalData.baseUrl + '/pet_record/list',
      data: {
        openid: app.globalData.openid,
        petId: pet ? pet.id : 0,
        period: 'all'
      },
      success: res => {
        const list = res.data.list || []
        // 添加宠物名到记录（如果后端没关联）
        const enrichedList = list.map(r => {
          if (!r.petName && pet) r.petName = pet.name
          return r
        })
        this.setData({ recordList: enrichedList, loading: false })
      },
      fail: () => this.setData({ loading: false })
    })
  },
  goAdd() {
    wx.navigateTo({ url: '/pages/addRecord/addRecord' })
  },
  goCurve() {
    wx.navigateTo({ url: '/pages/curve/curve' })
  }
})
