Page({
  data: {
    list: [],
    income: 0,
    out: 0,
    net: 0,
    curMonth: '本月',
    month: '',
    pieData: [],
    filterRecordType: 0,
    filterPetId: 0,
    classifyList: ['全部', '支出', '收入'],
    petList: []
  },

  onLoad() {
    this.setMonth('本月')
    const app = getApp()
    app.onReady(() => {
      this.loadPets()
      this.getFinance()
    })
  },

  onShow() {
    if (this.data.petList.length > 0) this.getFinance()
  },

  loadPets() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/pet/list',
      data: { openid: app.globalData.openid },
      success: res => {
        const data = res.data
        this.setData({ petList: [{ id: 0, name: '全部宠物' }, ...(data.list || [])] })
      }
    })
  },

  setMonth(type) {
    const now = new Date()
    if (type === '本月') {
      const m = (now.getMonth() + 1).toString().padStart(2, '0')
      this.setData({ month: now.getFullYear() + '-' + m, curMonth: '本月' })
    } else {
      this.setData({ month: '', curMonth: '全部' })
    }
  },

  selMonth(e) {
    const type = e.currentTarget.dataset.month
    this.setMonth(type)
    this.getFinance()
  },

  selType(e) {
    const v = parseInt(e.detail.value)
    // picker: ['全部', '支出', '收入'] → 后端: 0=全部, 1=收入, 2=支出
    const map = [0, 2, 1]  // 全部→0, 支出→2, 收入→1
    this.setData({ filterRecordType: map[v] })
    this.getFinance()
  },

  selPet(e) {
    this.setData({ filterPetId: this.data.petList[e.detail.value].id })
    this.getFinance()
  },

  getFinance() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/finance/list',
      data: {
        openid: app.globalData.openid,
        month: this.data.month || undefined,
        recordType: this.data.filterRecordType || undefined,
        petId: this.data.filterPetId || undefined
      },
      success: res => {
        const data = res.data
        const list = data.list || []
        let income = 0, out = 0
        list.forEach(item => {
          if (item.recordType === 1) income += item.money
          else out += item.money
        })
        this.setData({ list, income: income.toFixed(2), out: out.toFixed(2), net: (income - out).toFixed(2) })
        this.drawPie(list)
      }
    })
  },

  drawPie(list) {
    const classifyMap = {}
    list.forEach(item => {
      if (item.recordType === 2) {
        const c = item.classify || '其他'
        classifyMap[c] = (classifyMap[c] || 0) + item.money
      }
    })
    const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40']
    const pieData = []
    let i = 0
    for (const [name, value] of Object.entries(classifyMap)) {
      pieData.push({ name, value: value.toFixed(2), color: colors[i % colors.length] })
      i++
    }
    this.setData({ pieData })
    if (pieData.length === 0) return
    const ctx = wx.createCanvasContext('pieCanvas', this)
    const total = pieData.reduce((s, d) => s + parseFloat(d.value), 0)
    const cx = 100, cy = 100, r = 80
    let startAngle = -Math.PI / 2
    pieData.forEach(d => {
      const angle = (parseFloat(d.value) / total) * 2 * Math.PI
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, startAngle, startAngle + angle)
      ctx.setFillStyle(d.color)
      ctx.fill()
      startAngle += angle
    })
    ctx.draw()
  },

  goAddBill() {
    wx.navigateTo({ url: '/pages/bill/add' })
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: res => {
        if (res.confirm) {
          wx.request({
            url: getApp().globalData.baseUrl + '/finance/delete',
            method: 'POST',
            data: { id },
            success: () => {
              wx.showToast({ title: '已删除' })
              this.getFinance()
            }
          })
        }
      }
    })
  }
})
