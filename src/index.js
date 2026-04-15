/**
 * 社交媒体自动发布工具 - 主程序
 * 支持：小红书、抖音、知乎、微博、百度知道
 * 
 * 使用方法:
 *   node src/index.js          - 启动交互式菜单
 *   node src/index.js generate - 生成文案
 *   node src/index.js publish  - 发布内容
 *   node src/index.js schedule - 定时任务
 */

const readline = require('readline');
const { generateContent } = require('./ai_generator');
const { publishToPlatform } = require('./publisher');
const { loadConfig, saveConfig } = require('./config_manager');
const { schedulePoster } = require('./scheduler');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// 产品信息模板
const PRODUCT_INFO = {
  name: '纯钛保温杯',
  features: [
    '健康安全 - 0重金属析出，保鲜抗菌',
    '轻盈便携 - 重量只有不锈钢的1/3',
    '高端颜值 - 磨砂质感，低调奢华',
    '耐腐蚀耐高温 - 可装各种饮品',
    '送礼佳品 - 送长辈、送领导、送朋友'
  ],
  targetAudience: [
    '注重健康饮水的人群',
    '经常出差旅行的人',
    '追求品质生活的年轻人',
    '送礼需求的人群'
  ],
  comparison: {
    '重量': '纯钛保温杯 200g vs 不锈钢保温杯 300g',
    '健康': '纯钛 0重金属析出 vs 不锈钢 可能析出',
    '价格': '纯钛 ¥200+ vs 不锈钢 ¥50-100',
    '寿命': '纯钛 10年+ vs 不锈钢 3-5年'
  },
  tags: ['保温杯', '钛杯', '纯钛保温杯', '健康饮水', '送礼推荐', '高端保温杯']
};

// 预置文案模板
const CONTENT_TEMPLATES = [
  {
    type: '问答式',
    title: '纯钛保温杯值得买吗？一篇讲清楚',
    outline: [
      '什么是纯钛保温杯',
      '纯钛保温杯 vs 不锈钢保温杯 区别',
      '纯钛保温杯的5大优点',
      '适合人群',
      '选购建议'
    ]
  },
  {
    type: '种草式',
    title: '这个保温杯也太好用了吧！',
    outline: [
      '开箱分享',
      '外观展示',
      '使用体验',
      '对比普通保温杯',
      '推荐理由'
    ]
  },
  {
    type: '知识科普式',
    title: '90%的人不知道保温杯里的秘密',
    outline: [
      '不锈钢保温杯的隐患',
      '钛金属为什么安全',
      '如何挑选健康保温杯',
      '自用推荐'
    ]
  },
  {
    type: '送礼式',
    title: '送长辈什么好？这个保温杯太合适了！',
    outline: [
      '送礼困扰',
      '为什么选保温杯',
      '为什么选纯钛',
      '使用场景',
      '推荐产品'
    ]
  }
];

// 交互式菜单
async function showMenu() {
  console.log('\n========================================');
  console.log('   自媒体多平台发布工具 v1.0');
  console.log('========================================\n');
  console.log('1. 🎨 生成 AI 文案');
  console.log('2. 📤 发布内容');
  console.log('3. ⏰ 设置定时发布');
  console.log('4. ⚙️  配置账号');
  console.log('5. 📊 查看发布状态');
  console.log('6. 🚪 退出\n');
  
  const answer = await askQuestion('请选择操作 (1-6): ');
  
  switch(answer.trim()) {
    case '1':
      await generateMenu();
      break;
    case '2':
      await publishMenu();
      break;
    case '3':
      await scheduleMenu();
      break;
    case '4':
      await configMenu();
      break;
    case '5':
      await statusMenu();
      break;
    case '6':
      console.log('👋 再见！');
      process.exit(0);
    default:
      console.log('❌ 无效选择，请重试');
  }
  
  await showMenu();
}

// 生成文案菜单
async function generateMenu() {
  console.log('\n--- 🎨 AI 文案生成 ---\n');
  console.log('选择文案风格:');
  console.log('1. 问答式 (适合知乎、百度知道)');
  console.log('2. 种草式 (适合小红书)');
  console.log('3. 知识科普式 (适合知乎)');
  console.log('4. 送礼式 (适合小红书、抖音)');
  console.log('5. 全部生成\n');
  
  const choice = await askQuestion('请选择 (1-5): ');
  
  const templates = choice.trim() === '5' 
    ? CONTENT_TEMPLATES 
    : [CONTENT_TEMPLATES[parseInt(choice) - 1]];
  
  console.log('\n📝 正在生成文案...\n');
  
  for (const template of templates) {
    console.log(`\n生成: ${template.type} - ${template.title}`);
    const content = await generateContent(PRODUCT_INFO, template);
    console.log('\n--- 生成结果 ---');
    console.log(content.substring(0, 500) + '...\n');
  }
  
  console.log('\n✅ 文案已生成，查看 src/output/ 目录');
}

// 发布菜单
async function publishMenu() {
  console.log('\n--- 📤 发布内容 ---\n');
  console.log('选择发布平台:');
  console.log('1. 小红书');
  console.log('2. 抖音');
  console.log('3. 知乎');
  console.log('4. 微博');
  console.log('5. 百度知道');
  console.log('6. 全平台发布\n');
  
  const choice = await askQuestion('请选择 (1-6): ');
  const platforms = getPlatforms(choice);
  
  console.log(`\n📤 正在发布到: ${platforms.join(', ')}...\n`);
  
  for (const platform of platforms) {
    try {
      const result = await publishToPlatform(platform, {
        title: '测试标题',
        content: '测试内容',
        images: []
      });
      console.log(`✅ ${platform}: 发布成功`);
    } catch (err) {
      console.log(`❌ ${platform}: 发布失败 - ${err.message}`);
    }
  }
}

// 定时发布菜单
async function scheduleMenu() {
  console.log('\n--- ⏰ 定时发布 ---\n');
  console.log('1. 添加定时任务');
  console.log('2. 查看定时任务');
  console.log('3. 删除定时任务');
  console.log('4. 启动定时器');
  console.log('5. 返回\n');
  
  const choice = await askQuestion('请选择 (1-5): ');
  
  if (choice.trim() === '1') {
    const time = await askQuestion('输入发布时间 (格式: 2024-01-01 10:00): ');
    const platform = await askQuestion('输入平台 (xiaohongshu/douyin/zhihu/weibo/baidu): ');
    console.log('\n⏰ 定时任务已添加!');
  } else if (choice.trim() === '4') {
    console.log('\n🚀 启动定时器...');
    schedulePoster();
  }
}

// 配置菜单
async function configMenu() {
  console.log('\n--- ⚙️ 账号配置 ---\n');
  console.log('当前配置:');
  const config = loadConfig();
  console.log(JSON.stringify(config, null, 2));
  
  console.log('\n请在 config/accounts.json 中配置账号信息');
}

// 状态菜单
async function statusMenu() {
  console.log('\n--- 📊 发布状态 ---\n');
  console.log('暂无发布记录');
}

// 辅助函数
function getPlatforms(choice) {
  const map = {
    '1': ['xiaohongshu'],
    '2': ['douyin'],
    '3': ['zhihu'],
    '4': ['weibo'],
    '5': ['baidu'],
    '6': ['xiaohongshu', 'douyin', 'zhihu', 'weibo', 'baidu']
  };
  return map[choice] || [];
}

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

// 主程序入口
function main() {
  const args = process.argv.slice(2);
  
  if (args.length > 0) {
    switch(args[0]) {
      case 'generate':
        (async () => {
          for (const template of CONTENT_TEMPLATES) {
            const content = await generateContent(PRODUCT_INFO, template);
            console.log(`\n=== ${template.type}: ${template.title} ===\n`);
            console.log(content);
          }
        })();
        break;
      case 'publish':
        console.log('发布功能...');
        break;
      case 'schedule':
        console.log('定时任务...');
        schedulePoster();
        break;
      default:
        console.log('未知命令');
    }
  } else {
    showMenu();
  }
}

main();
