const app = getApp()
Page({
  data: {
    petId: "",
    content: ""
  },
  onLoad(options) {
    this.setData({ petId: options.petId })
  },
  getContent(e) {
    this.setData({ content: e.detail.value })
  },
  save() {
    if (!this.data.content.trim()) {
      wx.showToast({ title: "内容不能为空", icon: "none" })
      return
    }
    wx.request({
      url: app.globalData.baseUrl + "/note/add",
      method: "POST",
      data: {
        userOpenid: app.globalData.openid,
        petId: parseInt(this.data.petId),
        content: this.data.content
      },
      success: () => {
        wx.showToast({ title: "保存成功" })
        setTimeout(() => wx.navigateBack(), 1200)
      }
    })
  }
})
