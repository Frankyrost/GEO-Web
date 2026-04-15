/**
 * 配置管理器
 * 管理账号、定时任务等配置
 */

const fs = require('fs');
const path = require('path');

const CONFIG_DIR = path.join(__dirname, '../config');
const CONFIG_FILE = path.join(CONFIG_DIR, 'accounts.json');
const TASKS_FILE = path.join(CONFIG_DIR, 'tasks.json');

/**
 * 确保配置目录存在
 */
function ensureDir() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

/**
 * 加载配置
 */
function loadConfig() {
  ensureDir();
  
  let config = {
    accounts: {},
    settings: {
      apiKey: 'sk-e8cb8ad12ff842288a89002bab8ffbc2',
      defaultPlatforms: ['xiaohongshu', 'zhihu'],
      autoGenerate: true
    }
  };
  
  if (fs.existsSync(CONFIG_FILE)) {
    const saved = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
    config = { ...config, ...saved };
  } else {
    // 创建默认配置
    saveConfig(config);
  }
  
  return config;
}

/**
 * 保存配置
 */
function saveConfig(config) {
  ensureDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

/**
 * 保存账号配置
 */
function saveAccount(platform, account) {
  const config = loadConfig();
  config.accounts[platform] = account;
  saveConfig(config);
  console.log(`✅ ${platform} 账号已保存`);
}

/**
 * 获取账号配置
 */
function getAccount(platform) {
  const config = loadConfig();
  return config.accounts[platform];
}

/**
 * 加载定时任务
 */
function loadTasks() {
  ensureDir();
  
  if (!fs.existsSync(TASKS_FILE)) {
    return [];
  }
  
  return JSON.parse(fs.readFileSync(TASKS_FILE, 'utf-8'));
}

/**
 * 保存定时任务
 */
function saveTasks(tasks) {
  ensureDir();
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

/**
 * 添加定时任务
 */
function addTask(task) {
  const tasks = loadTasks();
  const newTask = {
    id: Date.now().toString(),
    ...task,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  tasks.push(newTask);
  saveTasks(tasks);
  console.log(`⏰ 定时任务已添加: ${task.title}`);
  return newTask;
}

/**
 * 删除定时任务
 */
function deleteTask(taskId) {
  const tasks = loadTasks();
  const filtered = tasks.filter(t => t.id !== taskId);
  saveTasks(filtered);
  console.log(`🗑️ 任务已删除: ${taskId}`);
}

/**
 * 获取待执行的任务
 */
function getPendingTasks() {
  const tasks = loadTasks();
  const now = new Date();
  
  return tasks.filter(task => {
    if (task.status !== 'pending') return false;
    const scheduleTime = new Date(task.scheduledTime);
    return scheduleTime <= now;
  });
}

/**
 * 更新任务状态
 */
function updateTaskStatus(taskId, status, result = null) {
  const tasks = loadTasks();
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.status = status;
    task.executedAt = new Date().toISOString();
    task.result = result;
    saveTasks(tasks);
  }
}

/**
 * 交互式添加任务
 */
async function addTaskInteractive(rl) {
  const question = (q) => new Promise(r => rl.question(q, r));
  
  console.log('\n--- 添加定时任务 ---\n');
  
  const title = await question('输入任务标题: ');
  const content = await question('输入内容: ');
  const platforms = await question('输入平台 (逗号分隔, 如 xiaohongshu,douyin): ');
  const time = await question('输入发布时间 (格式: 2024-01-01 10:00): ');
  
  const task = {
    title,
    content: { title, content, images: [] },
    platforms: platforms.split(',').map(p => p.trim()),
    scheduledTime: time
  };
  
  return addTask(task);
}

module.exports = {
  loadConfig,
  saveConfig,
  saveAccount,
  getAccount,
  loadTasks,
  saveTasks,
  addTask,
  deleteTask,
  getPendingTasks,
  updateTaskStatus,
  addTaskInteractive
};
