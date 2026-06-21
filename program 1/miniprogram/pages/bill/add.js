Page({
  data: {
    recordType: 2,
    classifyIndex: 0,
    classifyList: ['伙食', '医疗', '疫苗', '用品', '配种', '幼崽售卖', '其他'],
    incomeClassifyList: ['配种', '幼崽售卖', '其他'],
    currentClassify: '伙食',
    petIndex: 0,
    petList: [],
    currentPetName: '不关联宠物',
    money: '',
    remark: '',
    recordDate: ''
  },

  onLoad() {
    const now = new Date()
    const date = now.getFullYear() + '-' +
      (now.getMonth() + 1).toString().padStart(2, '0') + '-' +
      now.getDate().toString().padStart(2, '0')
    this.setData({ recordDate: date })
    this.loadPets()
    this.updateCurrentClassify()
  },

  updateCurrentClassify() {
    const list = this.data.recordType === 1 ? this.data.incomeClassifyList : this.data.classifyList
    this.setData({ currentClassify: list[this.data.classifyIndex] || '' })
  },

  updateCurrentPet() {
    const pet = this.data.petList[this.data.petIndex]
    this.setData({ currentPetName: pet ? pet.name : '不关联宠物' })
  },

  loadPets() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/pet/list',
      data: { openid: app.globalData.openid },
      success: res => {
        const data = res.data
        this.setData({ petList: [{ id: 0, name: '不关联宠物' }, ...(data.list || [])] }, () => this.updateCurrentPet())
      }
    })
  },

  switchType(e) {
    const t = parseInt(e.currentTarget.dataset.type)
    this.setData({ recordType: t, classifyIndex: 0 }, () => this.updateCurrentClassify())
  },

  selClassify(e) {
    this.setData({ classifyIndex: e.detail.value }, () => this.updateCurrentClassify())
  },
  selPet(e) {
    this.setData({ petIndex: e.detail.value }, () => this.updateCurrentPet())
  },
  setMoney(e) { this.setData({ money: e.detail.value }) },
  setRemark(e) { this.setData({ remark: e.detail.value }) },
  setDate(e) { this.setData({ recordDate: e.detail.value }) },

  submit() {
    if (!this.data.money || parseFloat(this.data.money) <= 0) {
      return wx.showToast({ title: '请输入金额', icon: 'none' })
    }
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/finance/add',
      method: 'POST',
      data: {
        userOpenid: app.globalData.openid,
        petId: this.data.petList[this.data.petIndex]?.id || null,
        money: parseFloat(this.data.money),
        recordType: this.data.recordType,
        classify: this.data.currentClassify,
        recordDate: this.data.recordDate,
        remark: this.data.remark
      },
      success: () => {
        wx.showToast({ title: '记账成功' })
        setTimeout(() => wx.navigateBack(), 1200)
      }
    })
  }
})
