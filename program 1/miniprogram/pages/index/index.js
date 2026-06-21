Page({
  data: {
    greeting: '',
    userName: '铲屎官',
    today: '',
    todoCount: { total: 0, today: 0, overdue: 0 },
    petList: [],
    remindList: [],
    financeSum: { income: 0, out: 0, net: 0 },
    isLoginReady: false,
    userInfo: null,
    // 宠物卡片弹窗
    showPetCard: false,
    selectedPet: null
  },

  onShow() {
    this.setData({
      today: this.getToday(),
      greeting: this.getGreeting()
    })
    const app = getApp()
    app.onReady(() => {
      const userInfo = app.globalData.userInfo
      const isLogin = !!(userInfo && userInfo.nickName)
      const nick = (userInfo && userInfo.nickName) || ''
      this.setData({ isLoginReady: true, userInfo, userName: nick || this.data.userName })
      if (isLogin) {
        this.loadAll()
      } else {
        // 未登录：清空所有数据，只显示引导
        this.setData({
          petList: [],
          todoCount: { total: 0, today: 0, overdue: 0 },
          remindList: [],
          financeSum: { income: 0, out: 0, net: 0 }
        })
      }
    })
  },

  loadAll() {
    this.loadTodo()
    this.loadPets()
    this.loadRemind()
    this.loadFinance()
  },

  loadTodo() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/home/todo/count',
      data: { openid: app.globalData.openid },
      success: res => {
        const data = res.data || {}
        this.setData({
          todoCount: {
            total: data.total || 0,
            today: data.today || 0,
            overdue: data.overdue || 0
          }
        })
      }
    })
  },

  loadPets() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/home/pet/list/home',
      data: { openid: app.globalData.openid },
      success: res => {
        const data = res.data
        const list = (Array.isArray(data) ? data : (data.list || [])).map(p => ({
          ...p,
          avatar: this.sanitizeAvatar(p.avatar),
          age: p.birthday ? this.calcAge(p.birthday) : ''
        }))
        this.setData({ petList: list })
      }
    })
  },

  sanitizeAvatar(url) {
    if (!url) return ''
    // 过滤所有会失效的本地/临时路径（保留 127.0.0.1 开发环境地址）
    const badPatterns = ['tmp_', 'tmp/', '__store__', 'wxfile://', 'blob:']
    for (const p of badPatterns) {
      if (url.includes(p)) {
        console.log('sanitizeAvatar 过滤掉无效头像:', url)
        return ''
      }
    }
    return url
  },

  loadRemind() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/remind/list',
      data: { openid: app.globalData.openid },
      success: res => {
        const data = res.data
        this.setData({ remindList: (data.list || []).slice(0, 5) })
      }
    })
  },

  loadFinance() {
    const app = getApp()
    const now = new Date()
    const month = now.getFullYear() + '-' + (now.getMonth() + 1).toString().padStart(2, '0')
    wx.request({
      url: app.globalData.baseUrl + '/home/finance/sum/month',
      data: { openid: app.globalData.openid, month },
      success: res => {
        const data = res.data || {}
        const income = parseFloat(data.income || 0)
        const out = parseFloat(data.out || 0)
        this.setData({ financeSum: { income: income.toFixed(2), out: out.toFixed(2), net: (income - out).toFixed(2) } })
      }
    })
  },

  calcAge(birthday) {
    if (!birthday) return ''
    const birth = new Date(birthday)
    const now = new Date()
    const months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
    if (months < 12) return months + '个月'
    return Math.floor(months / 12) + '岁'
  },

  getToday() {
    const d = new Date()
    return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'
  },

  getGreeting() {
    const h = new Date().getHours()
    if (h < 6) return '夜深了'
    if (h < 9) return '早上好'
    if (h < 12) return '上午好'
    if (h < 14) return '中午好'
    if (h < 18) return '下午好'
    return '晚上好'
  },

  goPetList() { wx.switchTab({ url: '/pages/addPet/addPet' }) },
  goAddPet() { wx.switchTab({ url: '/pages/addPet/addPet' }) },
  goPetDetail(e) {
    const id = e.currentTarget.dataset.id
    const pet = this.data.petList.find(p => p.id == id)
    if (pet) {
      this.setData({ selectedPet: pet, showPetCard: true })
    }
  },
  closePetCard() {
    this.setData({ showPetCard: false, selectedPet: null })
  },
  goEditPet() {
    const pet = this.data.selectedPet
    if (!pet) return
    this.setData({ showPetCard: false, selectedPet: null })
    wx.navigateTo({ url: '/pages/editPet/editPet?id=' + pet.id })
  },

  exportCard() {
    const pet = this.data.selectedPet
    if (!pet) return
    const that = this
    wx.showLoading({ title: '生成中...' })

    const query = wx.createSelectorQuery()
    query.select('#exportCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res || !res[0] || !res[0].node) {
          wx.hideLoading()
          wx.showToast({ title: 'Canvas初始化失败', icon: 'none' })
          return
        }
        const canvas = res[0].node
        const dpr = wx.getWindowInfo().pixelRatio || 2
        const w = 620
        const imgH = 520
        // 信息区：标签行~34 + 间距50 + 名字42 + 间距56 + 分隔线~30 + N行信息(每行48)
        const infoLines = []
        if (pet.color) infoLines.push({ label: '毛色', value: pet.color })
        if (pet.birthday) infoLines.push({ label: '出生', value: pet.birthday })
        if (pet.age) infoLines.push({ label: '年龄', value: pet.age })
        if (pet.sterilize !== undefined && pet.sterilize !== null) {
          infoLines.push({ label: '绝育', value: pet.sterilize == 1 ? '已绝育' : '未绝育' })
        }
        const infoH = 28 + 50 + 56 + 20 + infoLines.length * 48 + 28
        const totalH = imgH + infoH

        canvas.width = w * dpr
        canvas.height = totalH * dpr
        const ctx = canvas.getContext('2d')
        ctx.scale(dpr, dpr)

        // 加载背景图（宠物头像在canvas上绘制）
        const drawCard = (img) => {
          // 顶部图片区域
          if (img) {
            // 居中裁剪绘制，保持比例填充
            const imgRatio = img.width / img.height
            const targetRatio = w / imgH
            let sx = 0, sy = 0, sw = img.width, sh = img.height
            if (imgRatio > targetRatio) {
              sw = img.height * targetRatio
              sx = (img.width - sw) / 2
            } else {
              sh = img.width / targetRatio
              sy = (img.height - sh) / 2
            }
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, imgH)
          } else {
            // 无图时画渐变背景
            const grd = ctx.createLinearGradient(0, 0, w, imgH)
            grd.addColorStop(0, '#E8EAF6')
            grd.addColorStop(1, '#D1C4E9')
            ctx.fillStyle = grd
            ctx.fillRect(0, 0, w, imgH)
          }

          // 白色信息区
          ctx.fillStyle = '#fff'
          ctx.fillRect(0, imgH, w, infoH)

          const padX = 32
          let y = imgH + 28

          // 标签：类型
          const type = pet.type || ''
          const breed = pet.breed || ''
          if (type) {
            ctx.fillStyle = '#EDE7F6'
            const typeText = (pet.type === '猫' ? '🐱 ' : pet.type === '狗' ? '🐶 ' : '🐾 ') + type
            ctx.font = '22px sans-serif'
            const typeW = ctx.measureText(typeText).width + 36
            this.drawRoundRect(ctx, padX, y - 18, typeW, 34, 8)
            ctx.fill()
            ctx.fillStyle = '#6A3FB5'
            ctx.textBaseline = 'middle'
            ctx.fillText(typeText, padX + 18, y)
          }
          if (breed) {
            ctx.fillStyle = '#E8F5E9'
            const breedW = ctx.measureText(breed).width + 36
            const breedX = type ? padX + ctx.measureText((pet.type === '猫' ? '🐱 ' : pet.type === '狗' ? '🐶 ' : '🐾 ') + type).width + 54 : padX
            this.drawRoundRect(ctx, breedX, y - 18, breedW, 34, 8)
            ctx.fill()
            ctx.fillStyle = '#388E3C'
            ctx.fillText(breed, breedX + 18, y)
          }

          // 性别图标
          if (pet.gender) {
            ctx.fillStyle = '#7C6FF7'
            ctx.font = '36px sans-serif'
            ctx.textAlign = 'right'
            ctx.fillText(pet.gender === '公' ? '♂️' : '♀️', w - padX, y)
            ctx.textAlign = 'left'
          }

          y += 50

          // 宠物名字
          ctx.fillStyle = '#1A1A2E'
          ctx.font = 'bold 42px sans-serif'
          ctx.fillText(pet.name || '', padX, y)

          y += 56

          // 分隔线
          ctx.strokeStyle = '#F0F0F0'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(padX, y - 10)
          ctx.lineTo(w - padX, y - 10)
          ctx.stroke()

          // 信息行
          infoLines.forEach((line, i) => {
            const rowY = y + i * 48 + 10

            // 紫色圆点
            ctx.fillStyle = '#B39DDB'
            ctx.beginPath()
            ctx.arc(padX + 5, rowY - 6, 5, 0, Math.PI * 2)
            ctx.fill()

            // 标签
            ctx.fillStyle = '#888'
            ctx.font = '26px sans-serif'
            ctx.fillText(line.label, padX + 20, rowY - 8)

            // 值
            ctx.fillStyle = '#333'
            ctx.textAlign = 'right'
            ctx.fillText(line.value, w - padX, rowY - 8)
            ctx.textAlign = 'left'

            // 底部分隔线
            if (i < infoLines.length - 1) {
              ctx.strokeStyle = '#F0F0F0'
              ctx.beginPath()
              ctx.moveTo(padX, rowY + 18)
              ctx.lineTo(w - padX, rowY + 18)
              ctx.stroke()
            }
          })

          // 导出
          wx.canvasToTempFilePath({
            canvas,
            fileType: 'png',
            quality: 0.95,
            success(tmpRes) {
              wx.hideLoading()
              // 保存到相册
              wx.saveImageToPhotosAlbum({
                filePath: tmpRes.tempFilePath,
                success() {
                  wx.showToast({ title: '已保存到相册', icon: 'success' })
                },
                fail() {
                  // 没授权就预览
                  wx.previewImage({
                    urls: [tmpRes.tempFilePath],
                    current: tmpRes.tempFilePath
                  })
                }
              })
            },
            fail(err) {
              wx.hideLoading()
              console.error('导出失败', err)
              wx.showToast({ title: '导出失败', icon: 'none' })
            }
          })
        }

        // 加载宠物头像
        const avatarUrl = pet.avatar
        if (avatarUrl) {
          const img = canvas.createImage()
          img.onload = () => drawCard(img)
          img.onerror = () => drawCard(null)
          img.src = avatarUrl
        } else {
          drawCard(null)
        }
      })
  },

  // Canvas 辅助：绘制圆角矩形
  drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + w - r, y)
    ctx.arcTo(x + w, y, x + w, y + r, r)
    ctx.lineTo(x + w, y + h - r)
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r)
    ctx.lineTo(x + r, y + h)
    ctx.arcTo(x, y + h, x, y + h - r, r)
    ctx.lineTo(x, y + r)
    ctx.arcTo(x, y, x + r, y, r)
    ctx.closePath()
  },
  goRemind() { wx.switchTab({ url: '/pages/remind/remind' }) },
  goFinance() { wx.switchTab({ url: '/pages/bill/bill' }) },
  goAI() { wx.navigateTo({ url: '/pages/aiRecognition/aiRecognition' }) },
  goCurve() { wx.navigateTo({ url: '/pages/curve/curve' }) },
  goBreedAdd() { wx.navigateTo({ url: '/pages/breed/breedAdd' }) },
  goNote() { wx.navigateTo({ url: '/pages/note/list' }) },
  goMy() { wx.switchTab({ url: '/pages/my/my' }) },
  preventClose() {} // 阻止卡片点击冒泡关闭
})
