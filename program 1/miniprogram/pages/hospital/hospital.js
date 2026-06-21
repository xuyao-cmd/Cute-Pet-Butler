const QQ_MAP_KEY = 'RCNBZ-J6RCB-NKBUQ-NM77I-LIQCJ-CTFEK'

Page({
  data: {
    hospitalList: [],
    keyword: '',
    loc: '江夏区武汉学院',
    lat: 30.4839,
    lng: 114.3162,
    isDemo: true
  },

  onLoad() {
    this.getLocation()
  },

  /* 获取当前定位 */
  getLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        this.setData({ lat: res.latitude, lng: res.longitude })
        this.reverseGeocoder(res.latitude, res.longitude)
      },
      fail: () => {
        // 定位失败用默认位置直接搜腾讯地图
        this.searchNearby()
      }
    })
  },

  /* 逆地址解析获取位置名称 */
  reverseGeocoder(lat, lng) {
    wx.request({
      url: `https://apis.map.qq.com/ws/geocoder/v1/?location=${lat},${lng}&key=${QQ_MAP_KEY}&get_poi=0`,
      success: res => {
        if (res.data.status === 0) {
          const ad = res.data.result.address_component
          this.setData({ loc: `${ad.district || ''}${ad.street || ''}` })
        }
        // 获取位置名称后，直接调腾讯地图搜索附近医院
        this.searchNearby()
      },
      fail: () => this.searchNearby()
    })
  },

  /* 搜索附近宠物医院 */
  searchNearby() {
    const { lat, lng, keyword } = this.data
    wx.request({
      url: `https://apis.map.qq.com/ws/place/v1/search?keyword=${encodeURIComponent(keyword || '宠物医院')}&boundary=nearby(${lat},${lng},10000)&page_size=20&output=json&key=${QQ_MAP_KEY}`,
      success: res => {
        if (res.data.status === 0) {
          const raw = res.data.data || []
          if (raw.length === 0) {
            this.setData({ hospitalList: this.getDemoData(), isDemo: true })
            return
          }
          const list = raw.map(item => ({
            id: item.id,
            name: item.title,
            address: item.address,
            lat: item.location.lat,
            lng: item.location.lng,
            distance: item._distance ? `${(item._distance / 1000).toFixed(1)}km` : '未知距离',
            score: '4.8',
            openTime: '09:00-21:00',
            phone: '',
            tags: '综合医院,24小时',
            service: '疫苗接种 · 绝育手术 · 体检'
          }))
          this.setData({ hospitalList: list, isDemo: false })
        } else {
          this.setData({ hospitalList: this.getDemoData(), isDemo: true })
        }
      },
      fail: () => {
        this.setData({ hospitalList: this.getDemoData(), isDemo: true })
      }
    })
  },

  /* 演示数据兜底（武汉地区） */
  getDemoData() {
    return [
      { id: 1, name: '瑞派宠物医院（光谷店）', address: '武汉市洪山区光谷大道光谷天地', lat: 30.508, lng: 114.408, distance: '1.2km', score: '4.9', openTime: '24小时', phone: '027-87800001', tags: '综合医院,24小时', service: '疫苗接种 · 绝育手术 · 体检' },
      { id: 2, name: '芭比堂动物医院（武昌分院）', address: '武汉市武昌区中北路凯德1818', lat: 30.560, lng: 114.343, distance: '3.5km', score: '4.8', openTime: '09:00-21:00', phone: '027-87286666', tags: '连锁品牌,骨科专科', service: '骨科手术 · 牙科 · 皮肤病' },
      { id: 3, name: '联合动物医院（汉口总院）', address: '武汉市江汉区解放大道武商MALL', lat: 30.590, lng: 114.280, distance: '5.8km', score: '4.7', openTime: '09:00-22:00', phone: '027-85800088', tags: '大型综合,影像中心', service: 'CT核磁 · 心脏专科 · 肿瘤' },
      { id: 4, name: '瑞鹏宠物医院（江夏分院）', address: '武汉市江夏区文化大道联投广场', lat: 30.375, lng: 114.320, distance: '2.1km', score: '4.6', openTime: '09:00-21:00', phone: '027-87990001', tags: '社区医院,疫苗定点', service: '疫苗接种 · 常规体检 · 驱虫' },
      { id: 5, name: '爱诺动物医院（南湖店）', address: '武汉市洪山区南湖大道保利心语', lat: 30.495, lng: 114.315, distance: '0.8km', score: '4.8', openTime: '09:00-20:00', phone: '027-87778899', tags: '猫友好,异宠', service: '猫咪专科 · 兔子仓鼠 · 绝育' },
      { id: 6, name: '科道动物医院（徐东店）', address: '武汉市武昌区徐东大街销品茂', lat: 30.585, lng: 114.355, distance: '4.2km', score: '4.5', openTime: '09:00-21:00', phone: '027-86770022', tags: '眼科专科,转诊中心', service: '眼科手术 · 转诊急救 · 住院护理' }
    ]
  },

  loadHospital() {
    const app = getApp()
    wx.request({
      url: app.globalData.baseUrl + '/hospital/list',
      data: { keyword: this.data.keyword },
      success: res => {
        const list = res.data.list || []
        if (list.length > 0) {
          this.setData({ hospitalList: list, isDemo: false })
        } else {
          // 后端无数据时展示演示数据
          this.setData({ hospitalList: this.getDemoData(), isDemo: true })
        }
      },
      fail: () => {
        // 网络异常也展示演示数据
        this.setData({ hospitalList: this.getDemoData(), isDemo: true })
      }
    })
  },

  setKey(e) {
    this.setData({ keyword: e.detail.value })
  },

  search() {
    this.searchNearby()
  },

  changeLoc() {
    wx.chooseLocation({
      success: res => {
        this.setData({ lat: res.latitude, lng: res.longitude, loc: res.name })
        this.searchNearby()
      }
    })
  },

  callPhone(e) {
    const phone = e.currentTarget.dataset.phone
    if (phone) {
      wx.makePhoneCall({ phoneNumber: phone })
    } else {
      wx.showToast({ title: '暂无电话信息', icon: 'none' })
    }
  },

  openMap(e) {
    const { lng, lat, name, addr } = e.currentTarget.dataset
    if (lng && lat) {
      wx.openLocation({
        latitude: Number(lat),
        longitude: Number(lng),
        name: name,
        address: addr,
        scale: 15
      })
    } else {
      wx.showToast({ title: '暂无坐标信息', icon: 'none' })
    }
  }
})
