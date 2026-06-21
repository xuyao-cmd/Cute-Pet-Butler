Page({
  data: {
    maleList: [], maleIndex: 0,
    femaleList: [], femaleIndex: 0,
    mateDate: '', expectDate: '', remark: ''
  },
  onLoad() {
    this.loadPets()
  },
  loadPets() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/pet/list/active',
      data: { openid: app.globalData.openid },
      success: res => {
        const all = res.data || []
        const males = all.filter(p => p.gender === '弟弟')
        const females = all.filter(p => p.gender === '妹妹')
        this.setData({
          maleList: males.length ? males : [{ id: 0, name: '没有公猫' }],
          femaleList: females.length ? females : [{ id: 0, name: '没有母猫' }]
        })
      }
    })
  },
  selMale(e) { this.setData({ maleIndex: e.detail.value }) },
  selFemale(e) { this.setData({ femaleIndex: e.detail.value }) },
  setRemark(e) { this.setData({ remark: e.detail.value }) },
  setMateDate(e) {
    const mateDate = e.detail.value
    const expect = this.calcExpect(mateDate)
    this.setData({ mateDate, expectDate: expect })
  },
  calcExpect(mateDate) {
    if (!mateDate) return ''
    const d = new Date(mateDate)
    d.setDate(d.getDate() + 63)
    return d.getFullYear() + '-' +
      (d.getMonth() + 1).toString().padStart(2, '0') + '-' +
      d.getDate().toString().padStart(2, '0')
  },
  submit() {
    const app = getApp()
    const male = this.data.maleList[this.data.maleIndex]
    const female = this.data.femaleList[this.data.femaleIndex]
    if (!male || !male.id || !female || !female.id) {
      return wx.showToast({ title: '请选择公母猫', icon: 'none' })
    }
    if (!this.data.mateDate) {
      return wx.showToast({ title: '请选择配种日期', icon: 'none' })
    }
    wx.request({
      url: app.globalData.baseUrl + '/breed/create',
      method: 'POST',
      data: {
        userOpenid: app.globalData.openid,
        malePetId: male.id,
        femalePetId: female.id,
        mateDate: this.data.mateDate,
        expectDate: this.data.expectDate,
        remark: this.data.remark
      },
      success: () => {
        wx.showToast({ title: '创建成功' })
        setTimeout(() => wx.navigateBack(), 1200)
      }
    })
  }
})
