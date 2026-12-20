// 阴阳主题：用户选择优先并持久化；首次进入按时间（6-18 点阳/浅色，其余阴/深色）
function getTheme() {
  const saved = wx.getStorageSync('themeMode');
  if (saved === 'light' || saved === 'dark') return saved;
  const h = new Date().getHours();
  return h >= 6 && h < 18 ? 'light' : 'dark';
}
function setTheme(mode) {
  wx.setStorageSync('themeMode', mode);
  return mode;
}
function applyTabBar(mode) {
  if (!wx.setTabBarStyle) return;
  if (mode === 'light') {
    wx.setTabBarStyle({ backgroundColor: '#F7F0DD', color: '#5C4A32', selectedColor: '#8a6420', borderStyle: 'white' });
  } else {
    wx.setTabBarStyle({ backgroundColor: '#101A2B', color: '#B8C6D8', selectedColor: '#E6C77A', borderStyle: 'black' });
  }
}
module.exports = { getTheme, setTheme, applyTabBar };
