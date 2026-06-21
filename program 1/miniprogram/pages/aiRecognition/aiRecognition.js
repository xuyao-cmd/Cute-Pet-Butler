Page({
  data: {
    imagePath: '',
    loading: false,
    errorMsg: '',
    result: { show: false, breed: '', confidence: 0, description: '', icon: '' }
  },

  // 拍照
  takePhoto() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['camera'],
      success(res) {
        that.setData({ imagePath: res.tempFilePaths[0], result: { show: false }, errorMsg: '' })
        that.recognize(res.tempFilePaths[0])
      },
      fail() {
        wx.showToast({ title: '取消拍照', icon: 'none' })
      }
    })
  },

  // 从相册选择
  chooseImage() {
    const that = this
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album'],
      success(res) {
        that.setData({ imagePath: res.tempFilePaths[0], result: { show: false }, errorMsg: '' })
        that.recognize(res.tempFilePaths[0])
      }
    })
  },

  // 调用后端 AI 识别接口
  recognize(filePath) {
    console.log('[AI] 开始识别，图片路径:', filePath)
    this.setData({ loading: true, errorMsg: '' })
    const app = getApp()

    wx.uploadFile({
      url: app.globalData.baseUrl + '/ai/recognize',
      filePath: filePath,
      name: 'file',
      success: res => {
        console.log('[AI] 接口返回状态码:', res.statusCode)
        console.log('[AI] 接口返回数据:', res.data)
        this.setData({ loading: false })

        if (res.statusCode !== 200) {
          this.setData({ errorMsg: '服务器错误 (状态码:' + res.statusCode + ')' })
          wx.showToast({ title: '服务器错误:' + res.statusCode, icon: 'none' })
          return
        }

        try {
          const data = JSON.parse(res.data)
          console.log('[AI] 解析后数据:', data)

          if (data.code && data.code !== 200) {
            this.setData({ errorMsg: data.msg || '识别失败' })
            wx.showToast({ title: data.msg || '识别失败', icon: 'none' })
            return
          }

          if (data.breed || data.data?.breed) {
            const result = data.data || data
            this.setData({
              result: {
                show: true,
                breed: result.breed,
                confidence: result.confidence || 95,
                description: result.description || '',
                type: result.type || '',
                color: result.color || '',
                icon: this.getIconByType(result.type)
              }
            })
          } else {
            this.setData({ errorMsg: '未识别出宠物品种，请换一张清晰的正面照片' })
            wx.showToast({ title: '未识别出品种', icon: 'none' })
          }
        } catch (e) {
          console.error('[AI] JSON解析失败:', e, res.data)
          this.setData({ errorMsg: '返回数据格式错误' })
          wx.showToast({ title: '识别失败，请重试', icon: 'none' })
        }
      },
      fail: err => {
        console.error('[AI] 请求失败:', err)
        this.setData({ loading: false, errorMsg: '网络请求失败，请检查后端是否启动' })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
      }
    })
  },

  // 跳转宠物信息页，携带识别结果
  goAddPet() {
    const r = this.data.result
    wx.navigateTo({
      url: '/pages/addPet/addPet?breed=' + encodeURIComponent(r.breed)
           + '&type=' + encodeURIComponent(r.type || '')
           + '&color=' + encodeURIComponent(r.color || '')
    })
  },

  // 根据品类返回图标
  getIconByType(type) {
    if (type === '猫') return '🐱'
    if (type === '狗') return '🐶'
    return '🐾'
  }
})
