const app = getApp()
Page({
  data: {
    logoUrl: '/images/猫狗.png',
    isLogging: false  // 防止重复点击
  },

  onLoad() {
    // 如果已登录（有 openid 且有用户昵称），直接进入首页
    const savedOpenid = wx.getStorageSync('openid')
    const savedUser = wx.getStorageSync('userInfo')
    if (savedOpenid && savedUser && savedUser.nickName) {
      app.globalData.openid = savedOpenid
      app.globalData.userInfo = savedUser
      this.goHome()
    }
  },

  handleLogin() {
    if (this.data.isLogging) return
    this.setData({ isLogging: true })

    // 第一步：静默登录获取 openid
    this.doWxLogin().then(openid => {
      // 第二步：获取用户信息（昵称+头像）
      return this.getUserProfile(openid)
    }).then(() => {
      // 第三步：保存到数据库
      return this.saveToBackend()
    }).then(() => {
      // 第四步：跳转首页
      this.goHome()
    }).catch(err => {
      console.error('登录失败', err)
      wx.showToast({ title: '登录失败，请重试', icon: 'none' })
    }).finally(() => {
      this.setData({ isLogging: false })
    })
  },

  // 微信静默登录：获取 code 换取 openid
  doWxLogin() {
    return new Promise((resolve, reject) => {
      const cachedOpenid = wx.getStorageSync('openid')
      if (cachedOpenid) {
        app.globalData.openid = cachedOpenid
        resolve(cachedOpenid)
        return
      }
      wx.login({
        success: res => {
          if (!res.code) return reject('wx.login 返回空 code')
          wx.request({
            url: app.globalData.baseUrl + '/user/login',
            data: { code: res.code },
            timeout: 5000, // 5秒超时
            success: result => {
              const openid = (result.data && result.data.openid) || ''
              if (!openid) return reject('服务端未返回 openid')
              app.globalData.openid = openid
              wx.setStorageSync('openid', openid)
              resolve(openid)
            },
            fail: err => {
              // 降级：使用 mock openid
              console.log('后端未连接，使用模拟 openid')
              const mock = 'dev_openid_001'
              app.globalData.openid = mock
              wx.setStorageSync('openid', mock)
              resolve(mock)
            }
          })
        },
        fail: reject
      })
    })
  },

  // 获取微信用户信息（昵称+头像）
  getUserProfile(openid) {
    return new Promise((resolve, reject) => {
      const cachedUser = wx.getStorageSync('userInfo')
      if (cachedUser && cachedUser.nickName) {
        app.globalData.userInfo = cachedUser
        resolve(cachedUser)
        return
      }
      wx.getUserProfile({
        desc: '用于完善您的个人资料',
        success: res => {
          const userInfo = res.userInfo || {}
          app.globalData.userInfo = userInfo
          wx.setStorageSync('userInfo', userInfo)
          resolve(userInfo)
        },
        fail: err => {
          // 用户拒绝授权时，使用默认昵称仍可继续
          const defaultUser = { nickName: '铲屎官-' + openid.substring(0, 4), avatarUrl: '' }
          app.globalData.userInfo = defaultUser
          wx.setStorageSync('userInfo', defaultUser)
          resolve(defaultUser)
        }
      })
    })
  },

  // 保存用户信息到后端数据库（持久化，免二次登录）
  saveToBackend() {
    return new Promise((resolve, reject) => {
      const openid = app.globalData.openid
      const user = app.globalData.userInfo || {}
      wx.request({
        url: app.globalData.baseUrl + '/user/save',
        method: 'POST',
        timeout: 5000,
        data: {
          openid: openid,
          nickName: user.nickName || '',
          avatarUrl: user.avatarUrl || ''
        },
        success: res => {
          if (res.data && res.data.ok) {
            console.log('用户信息已同步到数据库')
          } else {
            console.warn('用户信息同步失败', res.data)
          }
          resolve()
        },
        fail: err => {
          console.warn('用户信息同步网络异常', err)
          resolve() // 即使同步失败也不阻断登录流程
        }
      })
    })
  },

  // 跳转到首页（reLaunch 清空页面栈，防止返回到欢迎页）
  goHome() {
    wx.reLaunch({ url: '/pages/index/index' })
  }
})
