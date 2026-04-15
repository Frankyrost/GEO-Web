# 自媒体多平台发布工具 (Social Poster)

一款支持 **AI 自动生成文案** + **多平台定时发布** 的自媒体运营工具。

---

## ✨ 功能特性

| 功能 | 说明 |
|------|------|
| 🤖 AI 文案生成 | 基于通义千问，自动生成多种风格文案 |
| 📤 多平台发布 | 小红书、抖音、知乎、微博、百度知道 |
| ⏰ 定时发布 | 设置时间自动发布，无需手动 |
| 👥 矩阵管理 | 支持多账号管理 |
| 📊 状态追踪 | 查看发布记录和状态 |

---

## 🚀 快速开始

### 1. 安装依赖

```bash
cd social-poster
npm install
```

### 2. 配置账号

编辑 `config/accounts.json`：

```json
{
  "accounts": {
    "xiaohongshu": {
      "cookie": "你的小红书Cookie",
      "xsec_token": "你的xsec_token"
    },
    "douyin": {
      "cookie": "你的抖音Cookie"
    },
    "zhihu": {
      "cookie": "你的知乎Cookie",
      "z_c0": "你的z_c0"
    }
  },
  "settings": {
    "apiKey": "你的通义千问API Key"
  }
}
```

### 3. 使用方法

#### 交互式菜单
```bash
node src/index.js
```

#### 生成文案
```bash
node src/index.js generate
```

#### 发布内容
```bash
node src/index.js publish
```

#### 启动定时任务
```bash
node src/index.js schedule
```

---

## 📖 使用示例

### 生成文案

```javascript
const { generateContent } = require('./ai_generator');

const productInfo = {
  name: '纯钛保温杯',
  features: ['健康安全', '轻盈便携', '高端颜值'],
  tags: ['保温杯', '钛杯']
};

const template = {
  type: '种草式',
  title: '这个保温杯太好用了'
};

const content = await generateContent(productInfo, template);
console.log(content);
```

### 发布到平台

```javascript
const { publishToPlatform } = require('./publisher');

await publishToPlatform('xiaohongshu', {
  title: '纯钛保温杯推荐',
  content: '内容正文...',
  images: ['image1.jpg']
});
```

### 定时发布

```javascript
const { addTask, schedulePoster } = require('./scheduler');

addTask({
  title: '早上10点发布',
  content: { title: '标题', content: '内容' },
  platforms: ['xiaohongshu', 'zhihu'],
  scheduledTime: '2024-01-01 10:00:00'
});

schedulePoster(); // 启动定时器
```

---

## 📁 项目结构

```
social-poster/
├── src/
│   ├── index.js           # 主程序入口
│   ├── ai_generator.js   # AI 文案生成
│   ├── publisher.js       # 多平台发布
│   ├── scheduler.js       # 定时任务
│   └── config_manager.js  # 配置管理
├── config/
│   ├── accounts.json      # 账号配置
│   └── tasks.json        # 定时任务
├── data/
│   └── publish_records.json  # 发布记录
├── output/
│   └── *.md              # 生成的文案
└── README.md
```

---

## ⚠️ 注意事项

1. **账号安全**: Cookie 等敏感信息请妥善保管
2. **平台规则**: 遵守各平台社区规范，避免违规
3. **API 限制**: 注意各平台 API 调用频率限制
4. **模拟发布**: 未配置账号时默认为模拟发布

---

## 🔧 进阶配置

### 添加更多平台

编辑 `src/publisher.js` 中的 `PLATFORMS` 对象：

```javascript
const PLATFORMS = {
  newplatform: {
    name: '新平台',
    requires: ['cookie'],
    apiEndpoint: 'https://api.newplatform.com/publish'
  }
};
```

### 自定义 AI 模型

修改 `src/ai_generator.js` 中的 `API_URL` 和 `model`：

```javascript
const API_URL = 'https://your-api.com/v1/chat';
const MODEL = 'gpt-4';
```

---

## 📝 更新日志

### v1.0.0 (2026-03-28)
- ✅ AI 文案生成（问答式、种草式、知识科普式、送礼式）
- ✅ 多平台发布（小红书、抖音、知乎、微博、百度知道）
- ✅ 定时任务管理
- ✅ 交互式命令行界面
