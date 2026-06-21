const app = getApp()
Page({
  data: {
    petList: [],
    petIndex: 0,
    period: '3month',
    records: [],
    chartError: '',
    noDataMsg: ''
  },
  onLoad() {
    app.onReady(() => this.loadPets())
  },
  onShow() {
    // 每次显示时重新加载
    if (this.data.petList.length > 0) this.loadRecords()
  },
  loadPets() {
    wx.request({
      url: app.globalData.baseUrl + '/pet/list',
      data: { openid: app.globalData.openid },
      success: res => {
        const list = res.data.list || []
        this.setData({ petList: list, chartError: '' })
        if (list.length > 0) {
          this.loadRecords()
        } else {
          this.setData({ noDataMsg: '请先添加宠物' })
        }
      },
      fail: () => {
        this.setData({ chartError: '加载宠物列表失败' })
      }
    })
  },
  petChange(e) {
    this.setData({ petIndex: e.detail.value, chartError: '' })
    this.loadRecords()
  },
  setPeriod(e) {
    this.setData({ period: e.currentTarget.dataset.p, chartError: '' })
    this.loadRecords()
  },
  loadRecords() {
    const pet = this.data.petList[this.data.petIndex]
    if (!pet) {
      this.setData({ chartError: '请选择宠物' })
      return
    }
    this.setData({ chartError: '', noDataMsg: '' })
    wx.request({
      url: app.globalData.baseUrl + '/pet_record/list',
      data: { openid: app.globalData.openid, petId: pet.id, period: this.data.period },
      success: res => {
        const records = res.data.list || []
        this.setData({ records })
        if (records.length === 0) {
          this.setData({ noDataMsg: '该宠物暂无健康记录，请先添加' })
        }
        // 延迟绘制，确保 canvas 已挂载
        setTimeout(() => this.drawChart(records), 200)
      },
      fail: () => {
        this.setData({ chartError: '加载记录失败' })
      }
    })
  },
  drawChart(records, retryCount) {
    retryCount = retryCount || 0
    const that = this

    // 每次重试前重新查询，避免缓存 node 失效
    wx.createSelectorQuery().select('#chart').fields({ node: true, size: true }).exec(res => {
      if (!res || !res[0] || !res[0].node) {
        if (retryCount < 8) {
          setTimeout(() => that.drawChart(records, retryCount + 1), 400)
        } else {
          that.setData({ chartError: '画布加载失败，请返回重进' })
        }
        return
      }

      try {
        const canvas = res[0].node
        const ctx = canvas.getContext('2d')

        let dpr = 1
        try { dpr = wx.getSystemInfoSync().pixelRatio || 1 } catch (e) {}

        const w = res[0].width || 340
        const h = res[0].height || 200

        canvas.width = Math.floor(w * dpr)
        canvas.height = Math.floor(h * dpr)
        ctx.scale(dpr, dpr)

        // 白底
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, w, h)

        if (records.length === 0) {
          ctx.fillStyle = '#999'
          ctx.font = '14px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('暂无数据', w / 2, h / 2)
          return
        }

        // 数据提取
        const wData = []
        const hData = []
        records.forEach(r => {
          if (r.weight) wData.push({ date: r.recordDate || '', val: parseFloat(r.weight) || 0 })
          if (r.height) hData.push({ date: r.recordDate || '', val: parseFloat(r.height) || 0 })
        })

        const allVals = [...wData.map(d => d.val), ...hData.map(d => d.val)]
        if (allVals.length === 0) {
          ctx.fillStyle = '#999'
          ctx.font = '12px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('未记录体重或身长', w / 2, h / 2)
          return
        }

        // 坐标
        const PL = 42, PR = 16, PT = 24, PB = 36
        const cw = w - PL - PR, ch = h - PT - PB
        const L = PL, R = w - PR, T = PT, B = h - PB

        const minVal = Math.min(...allVals)
        const maxVal = Math.max(...allVals)
        const gap = (maxVal - minVal) * 0.2 || 1
        const yMin = Math.max(0, minVal - gap)
        const yMax = maxVal + gap
        const yRange = yMax - yMin || 1
        const yToPos = v => B - ((v - yMin) / yRange) * ch

        const dataLen = Math.max(wData.length, hData.length)
        const totalCount = Math.max(dataLen, 2)
        const xGap = cw / (totalCount - 1)

        // 背景网格
        ctx.strokeStyle = '#f5f5f5'
        ctx.lineWidth = 0.4
        for (let i = 0; i <= 4; i++) {
          const y = T + ch * i / 4
          ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke()
        }

        // 轴线
        ctx.strokeStyle = '#ddd'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(L, T); ctx.lineTo(L, B)
        ctx.moveTo(L, B); ctx.lineTo(R, B)
        ctx.stroke()

        // Y轴刻度文字
        ctx.fillStyle = '#aaa'
        ctx.font = '10px sans-serif'
        ctx.textAlign = 'right'
        ctx.textBaseline = 'middle'
        for (let i = 0; i <= 4; i++) {
          const v = yMax - (yRange / 4) * i
          ctx.fillText(v.toFixed(1), L - 4, T + ch * i / 4)
        }

        // 绘制体重点
        wData.forEach((d, i) => {
          const x = L + i * xGap, y = yToPos(d.val)
          ctx.fillStyle = '#FFB300'
          ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI); ctx.fill()
        })

        // 绘制体重折线（≥2个点）
        if (wData.length >= 2) {
          ctx.strokeStyle = '#FFB300'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          wData.forEach((d, i) => {
            const x = L + i * xGap, y = yToPos(d.val)
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          })
          ctx.stroke()
        }

        // 绘制身长点
        hData.forEach((d, i) => {
          const x = L + i * xGap, y = yToPos(d.val)
          ctx.fillStyle = '#4BC0C0'
          ctx.beginPath(); ctx.arc(x, y, 5, 0, 2 * Math.PI); ctx.fill()
        })

        // 绘制身长虚线（≥2个点）
        if (hData.length >= 2) {
          ctx.strokeStyle = '#4BC0C0'
          ctx.lineWidth = 2.5
          // 手动虚线，不用 setLineDash
          ctx.beginPath()
          hData.forEach((d, i) => {
            const x = L + i * xGap, y = yToPos(d.val)
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
          })
          ctx.stroke()
        }

        // X轴日期标签
        const allDates = [...wData.map(d => d.date), ...hData.map(d => d.date)]
        if (allDates.length > 0) {
          ctx.fillStyle = '#aaa'
          ctx.font = '9px sans-serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'top'
          allDates.forEach((date, i) => {
            if (date) {
              const d = date.length >= 10 ? date.slice(5) : date
              ctx.fillText(d, L + i * xGap, B + 6)
            }
          })
        }

        // 图例
        ctx.fillStyle = '#FFB300'
        ctx.font = '10px sans-serif'
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        ctx.fillText('● 体重', L, B + 20)
        ctx.fillStyle = '#4BC0C0'
        ctx.textAlign = 'right'
        ctx.fillText('● 身长', R, B + 20)

        console.log('[curve] 绘制完成', wData.length, '个体重点', hData.length, '个身长点')
      } catch (e) {
        console.error('[curve] 绘制异常:', e)
        that.setData({ chartError: '绘制失败: ' + (e.message || '未知') })
      }
    })
  },
  goList() { wx.navigateTo({ url: '/pages/recordList/recordList' }) },
  goAdd() { wx.navigateTo({ url: '/pages/addRecord/addRecord' }) }
})
