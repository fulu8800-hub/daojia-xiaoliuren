// 自定义底部菜单：原生 tabBar 字号固定改不了，这里放大到 34rpx 并跟随阴阳主题
const themeUtil = require('../utils/theme.js');

Component({
  data: {
    selected: 0,
    theme: 'dark',
    list: [
      { pagePath: '/pages/index/index', text: '起卦' },
      { pagePath: '/pages/records/records', text: '记录' },
      { pagePath: '/pages/learn/learn', text: '学习资料' }
    ]
  },
  lifetimes: {
    attached() {
      this.setData({ theme: themeUtil.getTheme() });
    }
  },
  pageLifetimes: {
    show() {
      this.setData({ theme: themeUtil.getTheme() });
    }
  },
  methods: {
    switchTab(e) {
      const i = e.currentTarget.dataset.index;
      if (i === this.data.selected) return;
      wx.switchTab({ url: this.data.list[i].pagePath });
    }
  }
});
