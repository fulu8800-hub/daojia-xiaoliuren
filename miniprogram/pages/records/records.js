const themeUtil = require('../../utils/theme.js');
Page({
  data: { theme: 'dark', records: [], detail: null },
  onShow() { const t = themeUtil.getTheme(); this.setData({ theme: t, records: wx.getStorageSync('records') || [] }); themeUtil.applyTabBar(t); if (this.getTabBar) { const tb = this.getTabBar(); if (tb) tb.setData({ selected: 1, theme: t }); } },
  onRecordTap(e) { this.setData({ detail: this.data.records[e.currentTarget.dataset.i] }); },
  onCloseDetail() { this.setData({ detail: null }); },
  onDeleteOne(e) {
    const i = e.currentTarget.dataset.i;
    const records = this.data.records.slice();
    records.splice(i, 1);
    wx.setStorageSync('records', records);
    this.setData({ records, detail: null });
  },
  onClear() {
    wx.showModal({
      title: '清空记录', content: '确定清空全部排盘记录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('records');
          this.setData({ records: [] });
        }
      }
    });
  }
});
