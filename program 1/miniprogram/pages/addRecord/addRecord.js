const app = getApp()
Page({
  data: {
    petList: [],
    petIndex: 0,
    recordDate: '',
    weight: '',
    height: '',
    remark: ''
  },
  onLoad() {
    const now = new Date()
    this.setData({
      recordDate: now.getFullYear() + '-' +
        (now.getMonth() + 1).toString().padStart(2, '0') + '-' +
        now.getDate().toString().padStart(2, '0')
    })
    app.onReady(() => this.loadPets())
  },
  loadPets() {
    const openid = app.globalData.openid
    if (!openid) {
      wx.showToast({ title: '未获取到用户信息，请重试', icon: 'none' })
      return
    }
    wx.showLoading({ title: '加载中...', mask: true })
    wx.request({
      url: app.globalData.baseUrl + '/pet/list/active',
      data: { openid },
      success: res => {
        wx.hideLoading()
        if (res.statusCode !== 200) {
          console.error('loadPets 状态码异常', res.statusCode, res.data)
          wx.showToast({ title: '服务器繁忙，请稍后重试', icon: 'none' })
          return
        }
        // 安全读取：优先数组，否则取对象中的 list 字段，兜底空数组
        const data = res.data
        const list = Array.isArray(data) ? data : (Array.isArray(data && data.list) ? data.list : [])
        this.setData({ petList: list })
        if (list.length === 0) {
          wx.showModal({
            title: '暂无宠物',
            content: '您还没有添加宠物，是否先去添加？',
            confirmText: '去添加',
            cancelText: '取消',
            success: r => {
              if (r.confirm) {
                wx.switchTab({
                  url: '/pages/addPet/addPet',
                  fail: () => wx.showToast({ title: '跳转失败，请手动切换', icon: 'none' })
                })
              }
            }
          })
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('loadPets 请求失败', err)
        wx.showToast({ title: '加载宠物失败，请检查网络', icon: 'none' })
      }
    })
  },
  petChange(e) { this.setData({ petIndex: e.detail.value }) },
  setDate(e) { this.setData({ recordDate: e.detail.value }) },
  setWeight(e) { this.setData({ weight: e.detail.value }) },
  setHeight(e) { this.setData({ height: e.detail.value }) },
  setRemark(e) { this.setData({ remark: e.detail.value }) },
  submit() {
    const openid = app.globalData.openid
    if (!openid) {
      wx.showToast({ title: '未获取到用户信息，请重试', icon: 'none' })
      return
    }
    const pet = this.data.petList[this.data.petIndex]
    if (!pet) return wx.showToast({ title: '请选择宠物', icon: 'none' })
    const w = parseFloat(this.data.weight)
    const h = parseFloat(this.data.height)
    if (isNaN(w) && isNaN(h)) return wx.showToast({ title: '请填写体重或身长', icon: 'none' })
    wx.showLoading({ title: '保存中...', mask: true })
    wx.request({
      url: app.globalData.baseUrl + '/pet_record/add',
      method: 'POST',
      data: {
        userOpenid: openid,
        petId: pet.id,
        weight: isNaN(w) ? null : w,
        height: isNaN(h) ? null : h,
        recordDate: this.data.recordDate,
        remark: this.data.remark
      },
      success: res => {
        wx.hideLoading()
        if (res.statusCode !== 200) {
          console.error('submit 状态码异常', res.statusCode, res.data)
          wx.showToast({ title: '服务器繁忙，请稍后重试', icon: 'none' })
          return
        }
        if (res.data && res.data.ok) {
          wx.showToast({ title: '保存成功', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 1200)
        } else {
          wx.showToast({ title: '保存失败：' + (res.data && res.data.msg || '未知错误'), icon: 'none' })
        }
      },
      fail: err => {
        wx.hideLoading()
        console.error('保存健康记录失败', err)
        wx.showToast({ title: '网络错误，请检查后端是否启动', icon: 'none' })
      }
    })
  }
})
