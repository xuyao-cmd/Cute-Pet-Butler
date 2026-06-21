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
  },
  loadPet(id) {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/pet/detail',
      data: { id, openid: app.globalData.openid },
      success: res => {
        const d = res.data
        const avatar = this.sanitizeAvatar(d.avatar)
        this.setData({
          name: d.name, birthday: d.birthday, type: d.type, breed: d.breed,
          gender: d.gender, sterilize: d.sterilize, avatar, color: d.color
        })
        if (d.type) this.updateBreeds(d.type)
      }
    })
  },
  up() {
    wx.chooseImage({
      count: 1,
      success: res => {
        const tempPath = res.tempFilePaths[0]
        const app = getApp()
        wx.showLoading({ title: '上传中...' })
        wx.uploadFile({
          url: app.globalData.baseUrl + '/upload/avatar',
          filePath: tempPath,
          name: 'file',
          success: upRes => {
            wx.hideLoading()
            try {
              const data = JSON.parse(upRes.data)
              if (data.ok) {
                this.setData({ avatar: data.url })
                this.aiRecognize(tempPath)
              } else {
                wx.showToast({ title: data.msg || '上传失败', icon: 'none' })
              }
            } catch (e) {
              wx.showToast({ title: '上传异常', icon: 'none' })
            }
          },
          fail: () => {
            wx.hideLoading()
            wx.showToast({ title: '上传失败，请检查后端', icon: 'none' })
          }
        })
      }
    })
  },
  aiRecognize(filePath) {
    const fp = filePath || this.data.avatar
    if (!fp) {
      this.up()
      return
    }
    if (fp.startsWith('http')) {
      wx.showModal({
        title: '重新识别',
        content: '已上传的图片无法再次识别，是否重新选择图片？',
        success: res => { if (res.confirm) this.up() }
      })
      return
    }
    const app = getApp()
    wx.uploadFile({
      url: app.globalData.baseUrl + "/ai/recognize",
      filePath: fp,
      name: "file",
      success: ret => {
        const data = JSON.parse(ret.data)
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
      },
      fail: () => {
        wx.showToast({ title: '识别失败，请手动填写', icon: 'none' })
      }
    })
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
    this.setData({ breedTags: BREED_MAP[type] || [] })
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
  sanitizeAvatar(url) {
    if (!url) return ''
    const badPatterns = ['tmp_', 'tmp/', '__store__', 'wxfile://', 'blob:', '127.0.0.1']
    for (const p of badPatterns) {
      if (url.includes(p)) return ''
    }
    return url
  }
})
