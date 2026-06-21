const app = getApp()
Page({
  data: {
    petList: [],
    petNames: [],
    petIndex: 0,
    currPetId: 0,
    noteList: []
  },
  onLoad() {
    this.getPetList()
  },
  onShow() {
    if (this.data.currPetId) {
      this.getNote()
    }
  },
  getPetList() {
    wx.request({
      url: app.globalData.baseUrl + "/pet/list?openid=" + app.globalData.openid,
      success: res => {
        let list = res.data.list
        if (list && list.length > 0) {
          let names = list.map(p => p.name)
          this.setData({ petList: list, petNames: names, currPetId: list[0].id })
          this.getNote()
        }
      }
    })
  },
  changePet(e) {
    let idx = e.detail.value
    this.setData({ petIndex: idx, currPetId: this.data.petList[idx].id })
    this.getNote()
  },
  getNote() {
    wx.request({
      url: app.globalData.baseUrl + "/note/list?openid=" + app.globalData.openid + "&petId=" + this.data.currPetId,
      success: res => this.setData({ noteList: res.data.list })
    })
  },
  goAdd() {
    wx.navigateTo({
      url: `/pages/note/add?petId=${this.data.currPetId}`
    })
  }
})
