const x = require('../../utils/xiaoliuren.js');
const themeUtil = require('../../utils/theme.js');
Page({
  data: { theme: 'dark', palaces: x.PALACES.map(p => Object.assign({}, p, { wxClass: { '木':'mu','火':'huo','土':'tu','金':'jin','水':'shui' }[p.wuxing] })) },
  onShow() { const t = themeUtil.getTheme(); this.setData({ theme: t }); themeUtil.applyTabBar(t); if (this.getTabBar) { const tb = this.getTabBar(); if (tb) tb.setData({ selected: 2, theme: t }); } }
});
