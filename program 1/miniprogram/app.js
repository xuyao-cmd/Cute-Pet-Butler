App({
  globalData: {
    openid: "",
    userInfo: null,
    baseUrl: "http://localhost:8080",
    _ready: false,
    _callbacks: []
  },
  onLaunch() {
    const cachedOpenid = wx.getStorageSync('openid')
    const cachedUser = wx.getStorageSync('userInfo')
    if (cachedOpenid) {
      this.globalData.openid = cachedOpenid
      console.log('使用缓存 openid：', cachedOpenid)
    }
    if (cachedUser) {
      this.globalData.userInfo = cachedUser
      console.log('使用缓存 userInfo：', cachedUser.nickName)
    }

    // 如果没有 openid，静默获取（用于数据隔离）
    if (!cachedOpenid) {
      this.wxLogin()
    } else {
      // 已有缓存 openid 时，尝试从后端恢复完整的用户信息
      this.syncUserFromBackend(cachedOpenid)
      this._triggerReady()
    }
  },
  // 从后端同步用户最新信息（换设备登录时恢复数据）
  syncUserFromBackend(openid) {
    const that = this
    wx.request({
      url: that.globalData.baseUrl + '/user/info',
      data: { openid },
      timeout: 5000, // 5秒超时
      success: res => {
        const data = res.data || {}
        if (data.nickName) {
          const userInfo = {
            nickName: data.nickName,
            avatarUrl: data.avatarUrl || ''
          }
          that.globalData.userInfo = userInfo
          wx.setStorageSync('userInfo', userInfo)
          console.log('从后端恢复用户信息：', data.nickName)
        }
      },
      fail: () => {
        console.log('后端同步用户信息失败，使用本地缓存')
      }
    })
  },
  wxLogin() {
    const that = this
    wx.login({
      success(res) {
        if (res.code) {
          wx.request({
            url: that.globalData.baseUrl + '/user/login',
            data: { code: res.code },
            timeout: 5000, // 5秒超时，避免长时间等待
            success(result) {
              const data = result.data || {}
              that.globalData.openid = data.openid || ''
              console.log("登录成功 openid：", that.globalData.openid)
              if (!that.globalData.openid) {
                that.useMockOpenid()
              }
              wx.setStorageSync('openid', that.globalData.openid)
              that._triggerReady()
            },
            fail() {
              that.useMockOpenid()
              wx.setStorageSync('openid', that.globalData.openid)
              that._triggerReady()
            }
          })
        } else {
          that.useMockOpenid()
          wx.setStorageSync('openid', that.globalData.openid)
          that._triggerReady()
        }
      },
      fail() {
        that.useMockOpenid()
        wx.setStorageSync('openid', that.globalData.openid)
        that._triggerReady()
      }
    })
  },
  useMockOpenid() {
    this.globalData.openid = 'dev_openid_001'
    console.log("使用模拟 openid：", this.globalData.openid)
  },
  onReady(callback) {
    if (this.globalData._ready) {
      callback()
    } else {
      this.globalData._callbacks.push(callback)
    }
  },
  _triggerReady() {
    this.globalData._ready = true
    this.globalData._callbacks.forEach(cb => cb())
    this.globalData._callbacks = []
  }
})
