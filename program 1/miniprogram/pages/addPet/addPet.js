const BREED_MAP = {
  '猫': ['布偶', '英短', '美短', '暹罗', '橘猫', '加菲', '波斯', '缅因', '无毛猫', '折耳猫', '三花', '奶牛猫', '其他'],
  '狗': ['泰迪', '金毛', '柯基', '哈士奇', '萨摩耶', '柴犬', '比熊', '博美', '法斗', '边牧', '拉布拉多', '雪纳瑞', '其他']
}

Page({
  data: {
    id: null,
    name: "", birthday: "", type: "", breed: "",
    gender: "", sterilize: 0, avatar: "", color: "",
    isEdit: false,
    breedTags: []
  },
  onLoad(options) {
    if (options.id) {
      this.setData({ id: options.id, isEdit: true })
      this.loadPet(options.id)
    }
    // 从AI识别页带入的品种信息
    if (options.breed) this.setData({ breed: options.breed })
    if (options.type) this.setData({ type: options.type })
    if (options.color) this.setData({ color: options.color })
    const now = new Date()
    this.setData({ birthday: now.getFullYear() + '-' + (now.getMonth() + 1).toString().padStart(2, '0') + '-' + now.getDate().toString().padStart(2, '0') })
    // 初始品种标签
    if (options.type) this.updateBreeds(options.type)
  },
  loadPet(id) {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/pet/detail',
      data: { id, openid: app.globalData.openid },
      success: res => {
        const d = res.data
        this.setData({
          name: d.name, birthday: d.birthday, type: d.type, breed: d.breed,
          gender: d.gender, sterilize: d.sterilize, avatar: d.avatar, color: d.color
        })
      }
    })
  },
  up() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const tempPath = res.tempFilePaths[0]
        const app = getApp()
        console.log('[上传] 文件路径:', tempPath, '目标URL:', app.globalData.baseUrl + '/upload/avatar')
        wx.showLoading({ title: '上传中...' })
        wx.uploadFile({
          url: app.globalData.baseUrl + '/upload/avatar',
          filePath: tempPath,
          name: 'file',
          timeout: 60000,
          success: upRes => {
            wx.hideLoading()
            console.log('[上传] 响应原始数据:', upRes.data)
            try {
              const data = JSON.parse(upRes.data)
              if (data.ok) {
                this.setData({ avatar: data.url })
                this.aiRecognize(tempPath)
              } else {
                wx.showToast({ title: data.msg || '上传失败', icon: 'none' })
              }
            } catch (e) {
              wx.showToast({ title: '上传响应解析异常', icon: 'none' })
            }
          },
          fail: (err) => {
            wx.hideLoading()
            console.error('[上传] 失败详情:', JSON.stringify(err))
            wx.showToast({ title: '上传超时，请重试', icon: 'none', duration: 3000 })
          }
        })
      }
    })
  },
  aiRecognize(filePath) {
    // 点击按钮时传入的是 event 对象，过滤掉只保留字符串
    const fp = (typeof filePath === 'string' && filePath) || this.data.avatar
    // 没有图片时自动打开相册选图
    if (!fp) {
      this.up()
      return
    }
    const app = getApp()
    // 判断是不是后端已上传的图片（临时文件路径里不会有 uploads/avatars）
    const isBackendUrl = typeof fp === 'string' && fp.includes('uploads/avatars')
    wx.showLoading({ title: 'AI识别中...' })
    const handleSuccess = (ret) => {
      wx.hideLoading()
      const data = typeof ret.data === 'string' ? JSON.parse(ret.data) : ret.data
      const rawName = data.rawName || data.breed || ''
      // 检测是否为非宠物（老虎/狮子/大象等非猫非狗动物）
      if (data.isPet === false && rawName) {
        wx.showModal({
          title: '提示',
          content: '识别到的是「' + rawName + '」，不是常见的宠物（猫/狗）。是否仍要添加？',
          confirmText: '仍要添加',
          cancelText: '取消',
          success: (modalRes) => {
            if (modalRes.confirm) {
              this.setData({
                breed: rawName,
                type: '其他',
                color: data.color || ''
              })
              this.updateBreeds('其他')
            }
          }
        })
        return
      }
      const updates = { breed: data.breed || '', color: data.color || '' }
      let type = data.type || ''
      if (!type && updates.breed) {
        if (BREED_MAP['猫'].includes(updates.breed)) type = '猫'
        else if (BREED_MAP['狗'].includes(updates.breed)) type = '狗'
      }
      if (type) {
        updates.type = type
        this.updateBreeds(type)
      }
      if (data.age && !this.data.birthday) {
        const now = new Date()
        const birthYear = now.getFullYear() - parseInt(data.age)
        updates.birthday = birthYear + '-' + (now.getMonth() + 1).toString().padStart(2, '0') + '-' + now.getDate().toString().padStart(2, '0')
      }
      this.setData(updates)
      wx.showToast({ title: 'AI识别成功，已自动填充' })
    }
    const handleFail = () => {
      wx.hideLoading()
      wx.showToast({ title: '识别失败，请手动填写', icon: 'none' })
    }
    if (isBackendUrl) {
      // 已上传的图片，直接传 URL 给后端识别
      wx.request({
        url: app.globalData.baseUrl + '/ai/recognize',
        method: 'POST',
        data: { imageUrl: fp },
        success: handleSuccess,
        fail: handleFail
      })
    } else {
      // 本地临时文件，用 uploadFile 上传识别
      wx.uploadFile({
        url: app.globalData.baseUrl + '/ai/recognize',
        filePath: fp,
        name: 'file',
        success: handleSuccess,
        fail: handleFail
      })
    }
  },
  submit() {
    if (!this.data.name) return wx.showToast({ title: '请输入宠物名字', icon: 'none' })
    if (!this.data.type) return wx.showToast({ title: '请选择品类', icon: 'none' })
    const app = getApp()
    const url = this.data.isEdit ? '/pet/update' : '/pet/add'
    wx.request({
      url: app.globalData.baseUrl + url,
      method: "POST",
      data: {
        id: this.data.id,
        userOpenid: app.globalData.openid,
        name: this.data.name, birthday: this.data.birthday,
        type: this.data.type, breed: this.data.breed,
        gender: this.data.gender, sterilize: this.data.sterilize,
        avatar: this.data.avatar, color: this.data.color
      },
      success: () => {
        wx.showToast({ title: this.data.isEdit ? '更新成功' : '保存成功' })
        if (!this.data.isEdit) {
          setTimeout(() => {
            wx.showModal({
              title: '宠物已添加',
              content: '是否立即录入体重身长或添加喂养提醒？',
              confirmText: '去记录',
              cancelText: '稍后',
              success: res => {
                if (res.confirm) {
                  wx.navigateTo({ url: '/pages/addRecord/addRecord' })
                } else {
                  wx.navigateBack()
                }
              }
            })
          }, 1500)
        } else {
          setTimeout(() => wx.navigateBack(), 1500)
        }
      }
    })
  },
  updateBreeds(type) {
    // "其他"品类没有预设品种标签，清空让用户手动输入
    if (type === '其他') {
      this.setData({ breedTags: [] })
    } else {
      this.setData({ breedTags: BREED_MAP[type] || [] })
    }
  },
  selectBreed(e) {
    this.setData({ breed: e.currentTarget.dataset.breed })
  },
  setName(e) { this.setData({ name: e.detail.value }) },
  setBirth(e) { this.setData({ birthday: e.detail.value }) },
  setBreed(e) { this.setData({ breed: e.detail.value }) },
  setTypeVal(e) {
    const type = e.currentTarget.dataset.val
    this.setData({ type, breed: '' })
    this.updateBreeds(type)
  },
  setGenderVal(e) { this.setData({ gender: e.currentTarget.dataset.val }) },
  setSterVal(e) { this.setData({ sterilize: e.currentTarget.dataset.val }) },
})
