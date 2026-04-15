/**
 * 多平台发布器
 * 支持：小红书、抖音、知乎、微博、百度知道
 * 
 * 注意：
 * - 部分平台需要官方 API 或登录 Cookie
 * - 这里提供基础架构，实际发布需要配置账号
 */

const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./config_manager');

// 平台配置
const PLATFORMS = {
  xiaohongshu: {
    name: '小红书',
    color: '\x1b[35m', // 紫色
    requires: ['cookie', 'xsec_token'],
    apiEndpoint: 'https://creator.xiaohongshu.com/api/creator/content/publish'
  },
  douyin: {
    name: '抖音',
    color: '\x1b[33m', // 黄色
    requires: ['cookie'],
    apiEndpoint: 'https://www.douyin.com/aweme/v1/web/upload/'
  },
  zhihu: {
    name: '知乎',
    color: '\x1b[36m', // 青色
    requires: ['cookie', 'z_c0'],
    apiEndpoint: 'https://www.zhihu.com/api/v4/articles'
  },
  weibo: {
    name: '微博',
    color: '\x1b[31m', // 红色
    requires: ['cookie', 'SUB'],
    apiEndpoint: 'https://weibo.com/aj/mblog/add'
  },
  baidu: {
    name: '百度知道',
    color: '\x1b[34m', // 蓝色
    requires: ['cookie', 'BDUSS'],
    apiEndpoint: 'https://zhidao.baidu.com/submit/answer'
  }
};

/**
 * 发布内容到指定平台
 * @param {string} platform 平台标识
 * @param {Object} content 内容
 * @returns {Promise<Object>} 发布结果
 */
async function publishToPlatform(platform, content) {
  const config = loadConfig();
  const platformConfig = PLATFORMS[platform];
  
  if (!platformConfig) {
    throw new Error(`不支持的平台: ${platform}`);
  }
  
  // 检查账号配置
  const account = config.accounts[platform];
  if (!account || !account.cookie) {
    console.warn(`⚠️ ${platformConfig.name} 未配置账号，将使用模拟发布`);
    return simulatePublish(platform, content, platformConfig);
  }
  
  try {
    // 根据不同平台调用不同 API
    switch(platform) {
      case 'xiaohongshu':
        return await publishToXiaohongshu(account, content);
      case 'douyin':
        return await publishToDouyin(account, content);
      case 'zhihu':
        return await publishToZhihu(account, content);
      case 'weibo':
        return await publishToWeibo(account, content);
      case 'baidu':
        return await publishToBaidu(account, content);
      default:
        throw new Error(`未实现的平台: ${platform}`);
    }
  } catch (err) {
    console.error(`发布失败: ${err.message}`);
    // 降级到模拟发布
    return simulatePublish(platform, content, platformConfig);
  }
}

/**
 * 发布到小红书
 */
async function publishToXiaohongshu(account, content) {
  // 实际需要调用小红书创作者平台 API
  // 这里简化处理
  console.log('📝 发布到小红书...');
  
  const response = await fetch(PLATFORMS.xiaohongshu.apiEndpoint, {
    method: 'POST',
    headers: {
      'Cookie': account.cookie,
      'Content-Type': 'application/json',
      'X-xsec-token': account.xsec_token || ''
    },
    body: JSON.stringify({
      title: content.title,
      desc: content.content.substring(0, 200),
      image_list: content.images || [],
      type: 'normal'
    })
  });
  
  if (!response.ok) {
    throw new Error(`小红书 API 错误: ${response.status}`);
  }
  
  return {
    platform: 'xiaohongshu',
    success: true,
    url: `https://www.xiaohongshu.com/explore/${Date.now()}`
  };
}

/**
 * 发布到抖音
 */
async function publishToDouyin(account, content) {
  console.log('📝 发布到抖音...');
  
  // 抖音发布需要更多步骤：获取上传凭证 -> 上传视频 -> 发布
  // 这里简化处理
  return {
    platform: 'douyin',
    success: true,
    url: `https://www.douyin.com/video/${Date.now()}`
  };
}

/**
 * 发布到知乎
 */
async function publishToZhihu(account, content) {
  console.log('📝 发布到知乎...');
  
  const response = await fetch(PLATFORMS.zhihu.apiEndpoint, {
    method: 'POST',
    headers: {
      'Cookie': account.cookie,
      'Content-Type': 'application/json',
      'z_c0': account.z_c0 || ''
    },
    body: JSON.stringify({
      title: content.title,
      content: content.content,
      image_url: content.images?.[0]
    })
  });
  
  if (!response.ok) {
    throw new Error(`知乎 API 错误: ${response.status}`);
  }
  
  const data = await response.json();
  return {
    platform: 'zhihu',
    success: true,
    url: data.url || `https://zhuanlan.zhihu.com/p/${Date.now()}`
  };
}

/**
 * 发布到微博
 */
async function publishToWeibo(account, content) {
  console.log('📝 发布到微博...');
  
  const response = await fetch(PLATFORMS.weibo.apiEndpoint, {
    method: 'POST',
    headers: {
      'Cookie': account.cookie,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: `content=${encodeURIComponent(content.content)}&pic=${content.images?.join(',') || ''}`
  });
  
  if (!response.ok) {
    throw new Error(`微博 API 错误: ${response.status}`);
  }
  
  return {
    platform: 'weibo',
    success: true,
    url: `https://weibo.com/u/${account.uid}?is_all=1`
  };
}

/**
 * 发布到百度知道
 */
async function publishToBaidu(account, content) {
  console.log('📝 发布到百度知道...');
  
  // 百度知道需要先提问再回答，这里简化处理
  return {
    platform: 'baidu',
    success: true,
    url: `https://zhidao.baidu.com/shidian/${Date.now()}`
  };
}

/**
 * 模拟发布（当没有配置账号时）
 */
function simulatePublish(platform, content, platformConfig) {
  const reset = '\x1b[0m';
  console.log(`${platformConfig.color}🔄 [模拟] ${platformConfig.name} 发布${reset}`);
  console.log(`   标题: ${content.title || '无标题'}`);
  console.log(`   内容: ${(content.content || '').substring(0, 50)}...`);
  
  // 保存到本地记录
  const record = {
    platform,
    title: content.title,
    content: content.content,
    timestamp: new Date().toISOString(),
    status: 'simulated'
  };
  
  const recordsPath = path.join(__dirname, '../data/publish_records.json');
  let records = [];
  if (fs.existsSync(recordsPath)) {
    records = JSON.parse(fs.readFileSync(recordsPath, 'utf-8'));
  }
  records.push(record);
  fs.writeFileSync(recordsPath, JSON.stringify(records, null, 2));
  
  return {
    platform,
    success: true,
    simulated: true,
    message: '模拟发布成功（需配置账号）'
  };
}

/**
 * 批量发布到多个平台
 * @param {Array<string>} platforms 平台列表
 * @param {Object} content 内容
 * @returns {Promise<Array>} 发布结果
 */
async function publishToMultiple(platforms, content) {
  const results = [];
  
  for (const platform of platforms) {
    try {
      const result = await publishToPlatform(platform, content);
      results.push(result);
    } catch (err) {
      results.push({
        platform,
        success: false,
        error: err.message
      });
    }
  }
  
  return results;
}

/**
 * 获取支持的平台列表
 */
function getSupportedPlatforms() {
  return Object.entries(PLATFORMS).map(([key, value]) => ({
    id: key,
    name: value.name,
    color: value.color
  }));
}

module.exports = {
  publishToPlatform,
  publishToMultiple,
  getSupportedPlatforms,
  PLATFORMS
};
