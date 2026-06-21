Page({
  data: {
    userInfo: {},
    openid: ''
  },

  onLoad() {
    const app = getApp()
    const cachedUser = wx.getStorageSync('userInfo') || {}
    this.setData({
      userInfo: { ...cachedUser },
      openid: app.globalData.openid || wx.getStorageSync('openid') || ''
    })
  },

  chooseAvatar() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success(res) {
        const tempPath = res.tempFilePaths[0]
        const app = getApp()
        wx.showLoading({ title: '上传中...' })
        wx.uploadFile({
          url: app.globalData.baseUrl + '/upload/avatar',
          filePath: tempPath,
          name: 'file',
          timeout: 30000,
          success(upRes) {
            wx.hideLoading()
            try {
              const data = JSON.parse(upRes.data)
              if (data.ok) {
                const userInfo = { ...that.data.userInfo, avatarUrl: data.url }
                that.setData({ userInfo })
              } else {
                wx.showToast({ title: data.msg || '上传失败', icon: 'none' })
              }
            } catch (e) {
              wx.showToast({ title: '上传异常', icon: 'none' })
            }
          },
          fail(err) {
            wx.hideLoading()
            console.error('[上传头像失败]', err)
            const msg = err && err.errMsg ? err.errMsg : '上传失败'
            wx.showToast({ title: msg.length > 20 ? msg.substring(0, 20) + '...' : msg, icon: 'none', duration: 3000 })
          }
        })
      }
    })
  },

  onNameInput(e) {
    const userInfo = { ...this.data.userInfo, nickName: e.detail.value }
    this.setData({ userInfo })
  },

  save() {
    const app = getApp()
    const { userInfo } = this.data

    if (!userInfo.nickName || !userInfo.nickName.trim()) {
      wx.showToast({ title: '请输入昵称', icon: 'none' })
      return
    }

    // 保存到全局和本地缓存
    app.globalData.userInfo = userInfo
    wx.setStorageSync('userInfo', userInfo)

    wx.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 1000)
  }
})
