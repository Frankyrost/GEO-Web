/**
 * 定时任务管理器
 * 自动执行定时发布任务
 */

const { loadTasks, getPendingTasks, updateTaskStatus } = require('./config_manager');
const { publishToPlatform, publishToMultiple } = require('./publisher');
const { generateContent } = require('./ai_generator');

let isRunning = false;
let checkInterval = null;

/**
 * 启动定时任务检查
 */
function schedulePoster(intervalMs = 60000) {
  if (isRunning) {
    console.log('⏰ 定时器已经在运行中...');
    return;
  }
  
  isRunning = true;
  console.log('🚀 定时任务已启动，每分钟检查一次...\n');
  
  // 立即执行一次
  executePendingTasks();
  
  // 设置定时检查
  checkInterval = setInterval(() => {
    executePendingTasks();
  }, intervalMs);
}

/**
 * 停止定时任务
 */
function stopSchedule() {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
  isRunning = false;
  console.log('⏹️ 定时任务已停止');
}

/**
 * 执行待发布的任务
 */
async function executePendingTasks() {
  const tasks = getPendingTasks();
  
  if (tasks.length === 0) {
    return;
  }
  
  console.log(`\n⏰ 发现 ${tasks.length} 个待执行任务\n`);
  
  for (const task of tasks) {
    console.log(`\n📤 执行任务: ${task.title}`);
    console.log(`   平台: ${task.platforms.join(', ')}`);
    console.log(`   预定时间: ${task.scheduledTime}`);
    
    try {
      // 生成内容（如果需要）
      let content = task.content;
      if (!content || !content.content) {
        console.log('   🤖 正在生成内容...');
        // 如果没有内容，可以使用默认模板生成
        content = {
          title: task.title,
          content: `这是一篇关于纯钛保温杯的推广文章...`,
          images: []
        };
      }
      
      // 发布到各平台
      const results = await publishToMultiple(task.platforms, content);
      
      // 检查结果
      const successCount = results.filter(r => r.success).length;
      if (successCount > 0) {
        updateTaskStatus(task.id, 'completed', results);
        console.log(`   ✅ 成功发布到 ${successCount}/${task.platforms.length} 个平台`);
      } else {
        updateTaskStatus(task.id, 'failed', results);
        console.log(`   ❌ 所有平台发布失败`);
      }
    } catch (err) {
      updateTaskStatus(task.id, 'failed', { error: err.message });
      console.log(`   ❌ 执行失败: ${err.message}`);
    }
  }
}

/**
 * 添加定时任务（通过命令行）
 */
async function addScheduledTask(options) {
  const { loadTasks, saveTasks, addTask } = require('./config_manager');
  
  const task = {
    title: options.title || '定时发布任务',
    content: options.content || { 
      title: '纯钛保温杯推荐', 
      content: '内容待生成',
      images: [] 
    },
    platforms: options.platforms || ['xiaohongshu'],
    scheduledTime: options.time || new Date(Date.now() + 3600000).toISOString()
  };
  
  return addTask(task);
}

/**
 * 查看任务状态
 */
function showTaskStatus() {
  const tasks = loadTasks();
  
  console.log('\n📋 定时任务状态\n');
  console.log('ID        | 标题                  | 平台            | 状态    | 预定时间');
  console.log('-'.repeat(80));
  
  for (const task of tasks) {
    const id = task.id.padEnd(10);
    const title = (task.title || '无标题').substring(0, 20).padEnd(20);
    const platforms = (task.platforms || []).join(', ').padEnd(15);
    const status = task.status.padEnd(8);
    const time = task.scheduledTime || '';
    
    console.log(`${id} | ${title} | ${platforms} | ${status} | ${time}`);
  }
  
  console.log('');
}

/**
 * 清理已完成的任务
 */
function cleanCompleted() {
  const tasks = loadTasks();
  const filtered = tasks.filter(t => t.status !== 'completed');
  require('./config_manager').saveTasks(filtered);
  console.log(`🧹 已清理 ${tasks.length - filtered.length} 个已完成任务`);
}

module.exports = {
  schedulePoster,
  stopSchedule,
  executePendingTasks,
  addScheduledTask,
  showTaskStatus,
  cleanCompleted
};
