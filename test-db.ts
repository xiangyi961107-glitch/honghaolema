import { config } from 'dotenv';
import { getSupabaseClient } from './src/storage/database/supabase-client';

// 加载 .env.local 文件
config({ path: '.env.local' });

async function testDatabaseConnection() {
  try {
    console.log('正在测试数据库连接...');
    const client = getSupabaseClient();
    console.log('Supabase 客户端创建成功！');
    
    // 测试简单查询
    const { data, error } = await client
      .from('blog_posts')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('查询错误:', error.message);
      console.error('完整错误:', error);
      return false;
    }
    
    console.log('数据库连接正常！');
    console.log('查询结果:', data);
    return true;
  } catch (error) {
    console.error('连接失败:', error);
    return false;
  }
}

testDatabaseConnection();
