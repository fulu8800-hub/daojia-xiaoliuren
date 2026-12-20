require('dns').setDefaultResultOrder('ipv4first'); // 强制 IPv4 优先，避免走 IPv6 被微信 CI 白名单拦截
const ci = require('miniprogram-ci');
(async () => {
  const project = new ci.Project({
    appid: 'wx952b97e5f628e35f',
    type: 'miniProgram',
    projectPath: process.env.SRC_DIR,
    privateKeyPath: process.env.WX_KEY_PATH,
    ignores: ['node_modules/**/*'],
  });
  await ci.preview({
    project,
    desc: '云端预览',
    setting: { es6: true, minified: true },
    qrcodeFormat: 'image',
    qrcodeOutputDest: process.env.RUNNER_TEMP + '/preview-qr.jpg',
    onProgressUpdate: (info) => { if (info && info.message) console.log(info.message); },
  });
  console.log('PREVIEW_OK');
})().catch((e) => { console.error('PREVIEW_FAIL', e.message); process.exit(2); });
