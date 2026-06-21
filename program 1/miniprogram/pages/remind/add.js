const app = getApp()
Page({
  data: {
    typeList: ['喂食', '驱虫', '疫苗', '洗澡', '美容', '体检', '遛狗', '其他'],
    typeIndex: 0,
    petList: [],
    petIndex: 0,
    title: '',
    remindDate: '',
    remindTime: '08:00'
  },
  onLoad() {
    const now = new Date()
    this.setData({
      remindDate: now.getFullYear() + '-' + (now.getMonth() + 1).toString().padStart(2, '0') + '-' + now.getDate().toString().padStart(2, '0')
    })
    this.loadPets()
  },
  loadPets() {
    wx.request({
      url: app.globalData.baseUrl + '/pet/list',
      data: { openid: app.globalData.openid },
      success: res => this.setData({ petList: res.data.list || [] })
    })
  },
  typeChange(e) { this.setData({ typeIndex: e.detail.value }) },
  petChange(e) { this.setData({ petIndex: e.detail.value }) },
  setTitle(e) { this.setData({ title: e.detail.value }) },
  setDate(e) { this.setData({ remindDate: e.detail.value }) },
  setTime(e) { this.setData({ remindTime: e.detail.value }) },
  submit() {
    if (!this.data.title) return wx.showToast({ title: '请输入提醒内容', icon: 'none' })
    wx.request({
      url: app.globalData.baseUrl + '/remind/add',
      method: 'POST',
      data: {
        userOpenid: app.globalData.openid,
        petId: this.data.petList[this.data.petIndex] ? this.data.petList[this.data.petIndex].id : null,
        type: this.data.typeList[this.data.typeIndex],
        title: this.data.title,
        remindTime: this.data.remindDate + ' ' + this.data.remindTime + ':00'
      },
      success: () => {
        wx.showToast({ title: '保存成功', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 1200)
      }
    })
  }
})
