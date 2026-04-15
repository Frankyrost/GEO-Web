/**
 * AI 文案生成器
 * 使用通义千问 API 生成各平台风格的文案
 */

const fs = require('fs');
const path = require('path');

// API 配置 - 请替换为你的 API Key
const API_KEY = 'sk-e8cb8ad12ff842288a89002bab8ffbc2';
const API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

/**
 * 调用通义千问 API
 */
async function callQwen(prompt) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'qwen-turbo',
      messages: [
        { role: 'system', content: '你是一个专业自媒体运营助手，擅长撰写各平台风格的种草文案、知识科普问答、产品推广内容。' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 2000,
      temperature: 0.8
    })
  });

  if (!response.ok) {
    throw new Error(`API 请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

/**
 * 生成文案
 * @param {Object} productInfo 产品信息
 * @param {Object} template 文案模板
 * @returns {Promise<string>} 生成的文案
 */
async function generateContent(productInfo, template) {
  const prompt = buildPrompt(productInfo, template);
  
  try {
    let content = await callQwen(prompt);
    
    // 添加话题标签
    const tags = productInfo.tags.join(' ');
    content += `\n\n${tags}`;
    
    // 保存到文件
    saveToFile(template.type, content);
    
    return content;
  } catch (err) {
    console.error('生成失败:', err.message);
    // 降级使用模板生成
    return generateFallback(productInfo, template);
  }
}

/**
 * 构建 prompt
 */
function buildPrompt(productInfo, template) {
  const baseInfo = `
产品名称: ${productInfo.name}
产品特点:
${productInfo.features.map((f, i) => `${i + 1}. ${f}`).join('\n')}

目标人群:
${productInfo.targetAudience.map((a, i) => `${i + 1}. ${a}`).join('\n')}

与普通保温杯对比:
${Object.entries(productInfo.comparison).map(([k, v]) => `${k}: ${v}`).join('\n')}
`;

  const templates = {
    '问答式': `
请以知乎问答风格写一篇${productInfo.name}的推广文章，要求:
1. 用"问：... 答：..."的格式
2. 结构清晰，分点说明
3. 专业知识强
4. 结尾自然引导购买

文章大纲:
${template.outline.map(o => `- ${o}`).join('\n')}

产品信息:
${baseInfo}
`,
    
    '种草式': `
你是小红书爆款文案专家。请为${productInfo.name}写一篇小红书种草笔记，严格遵循以下爆款公式：

【爆款标题技巧】
- 使用数字对比制造反差（如"普通保温杯 vs 钛杯"）
- 制造焦虑或好奇心（"90%的人都选错了"）
- 蹭热点话题
- 使用emoji增加视觉吸引力
- 控制在18字以内

【正文结构】(干货满满)
1. 开头：痛点场景引入（让用户感同身受）
2. 中间：产品核心卖点 + 真实使用体验 + 对比测评
3. 结尾：引导互动（提问、评论、收藏）
4. 评论区：预埋引导评论的回复（如"评论区抽3个宝子送"）

【语言风格】
- 亲切生动，第一人称"我"
- 情绪价值拉满，多用感叹号
- 真实体验感，拒绝假大空
- 适当使用小红书热门emoji和符号
- 段落短小，每段不超过3行

【必带元素】
- 至少3个相关话题标签 #产品名 #品类 #使用场景
- 结尾必须带互动引导语

产品信息:
${baseInfo}
`,
    
    '知识科普式': `
请以知识科普风格写一篇${productInfo.name}的文章，要求:
1. 有深度有见解
2. 数据支撑
3. 客观分析
4. 结尾推荐

文章大纲:
${template.outline.map(o => `- ${o}`).join('\n')}

产品信息:
${baseInfo}
`,
    
    '送礼式': `
请以送礼推荐风格写一篇${productInfo.name}的文章，要求:
1. 情感真挚
2. 场景代入
3. 解决送礼痛点
4. 自然种草

【小红书送礼爆款结构】
1. 开头：送礼场景切入（节日、生日、见家长等）
2. 中间：为什么选这款产品（对比+亮点）+ 收礼人反馈
3. 结尾：引导评论"你送过什么最满意的礼物？"

产品信息:
${baseInfo}
`
  };

  return templates[template.type] || templates['种草式'];
}

/**
 * 降级方案：使用模板生成
 */
function generateFallback(productInfo, template) {
  let content = '';
  
  if (template.type === '问答式') {
    content = `# ${template.title}\n\n`;
    content += `问：${productInfo.name}到底怎么样？值得买吗？\n\n`;
    content += `答：作为一个关注健康饮水的人，我来详细说说...\n\n`;
    content += `**${productInfo.name}的优点：**\n\n`;
    productInfo.features.forEach((f, i) => {
      content += `${i + 1}. ${f}\n`;
    });
    content += `\n**适合人群：**\n\n`;
    productInfo.targetAudience.forEach((a, i) => {
      content += `${i + 1}. ${a}\n`;
    });
  } else {
    content = `# ${template.title}\n\n`;
    content += `姐妹们！今天必须给你们安利这个${productInfo.name}！\n\n`;
    content += `✨ **使用感受：**\n`;
    content += `${productInfo.features[0]}\n\n`;
    content += `📦 **体验总结：**\n`;
    productInfo.features.forEach(f => {
      content += `- ${f}\n`;
    });
  }
  
  content += `\n\n${productInfo.tags.join(' ')}`;
  
  saveToFile(template.type + '_fallback', content);
  return content;
}

/**
 * 保存到文件
 */
function saveToFile(type, content) {
  const outputDir = path.join(__dirname, '../output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  const filename = `${type}_${Date.now()}.md`;
  const filepath = path.join(outputDir, filename);
  
  fs.writeFileSync(filepath, content, 'utf-8');
  console.log(`📄 已保存: ${filepath}`);
}

/**
 * 批量生成多平台文案
 */
async function batchGenerate(productInfo, templates, outputDir) {
  const results = [];
  
  for (const template of templates) {
    console.log(`\n生成中: ${template.type}...`);
    const content = await generateContent(productInfo, template);
    results.push({ type: template.type, content });
    
    // 保存到指定目录
    if (outputDir) {
      const filepath = path.join(outputDir, `${template.type}.txt`);
      fs.writeFileSync(filepath, content, 'utf-8');
    }
  }
  
  return results;
}

module.exports = {
  generateContent,
  batchGenerate,
  callQwen
};
