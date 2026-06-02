## 1. 架构设计

```mermaid
graph TD
    A["用户触屏交互"] --> B["Vue3 视图层 (Views)"]
    B --> C["Pinia 状态管理层 (Stores)"]
    C --> D["API 请求层 (Services)"]
    C --> E["Socket.io 实时通信层"]
    D --> F["后端预留接口"]
    E --> F
    G["本地存储 (LocalStorage)"] <--> C
    H["Mock 数据层"] --> B
```

## 2. 技术说明

- **前端框架**: Vue@3.4 + TypeScript@5.4 + Vite@5.2
- **状态管理**: Pinia@2.1
- **路由管理**: Vue Router@4.3
- **实时通信**: Socket.io-client@4.7
- **HTTP客户端**: Axios@1.7
- **样式方案**: SCSS + CSS变量，固定1920×1080布局
- **图标**: Lucide Vue Next
- **开发工具**: ESLint + Prettier
- **无后端/数据库**: 预留API接口，使用Mock数据

## 3. 项目目录结构

```
ktv/
├── src/
│   ├── api/              # 接口请求层
│   │   ├── song.ts       # 歌曲相关接口
│   │   ├── singer.ts     # 歌手相关接口
│   │   ├── playlist.ts   # 歌单相关接口
│   │   └── request.ts    # Axios封装
│   ├── assets/           # 静态资源
│   │   └── styles/       # 全局样式
│   ├── components/       # 公共组件
│   │   ├── SongCard.vue  # 歌曲卡片
│   │   ├── Keyboard.vue  # 软键盘
│   │   └── PlayerBar.vue # 播放控制栏
│   ├── mock/             # Mock数据
│   ├── router/           # 路由配置
│   ├── stores/           # Pinia状态管理
│   │   ├── song.ts       # 歌曲状态
│   │   ├── player.ts     # 播放器状态
│   │   └── favorite.ts   # 收藏状态
│   ├── types/            # TypeScript类型定义
│   ├── utils/            # 工具函数
│   ├── views/            # 页面视图
│   │   ├── Home.vue      # 首页导航
│   │   ├── Search.vue    # 搜索点歌
│   │   ├── Singer.vue    # 歌手列表
│   │   ├── Rank.vue      # 分类榜单
│   │   ├── Playlist.vue  # 已点歌单
│   │   └── Favorite.vue  # 我的收藏
│   ├── App.vue
│   └── main.ts
├── public/
├── index.html
├── vite.config.ts
└── package.json
```

## 4. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| / | 首页导航 | 6大功能入口 |
| /search | 搜索点歌 | 拼音软键盘搜索 |
| /singer | 歌手列表 | 歌手分类和歌曲列表 |
| /rank | 分类榜单 | 多分类歌曲榜单 |
| /playlist | 已点歌单 | 播放队列管理 |
| /favorite | 我的收藏 | 收藏歌曲管理 |

## 5. 接口定义

### 5.1 歌曲相关接口

```typescript
// 歌曲信息类型
interface Song {
  id: string;           // 歌曲ID
  name: string;         // 歌曲名称
  singer: string;       // 歌手名称
  singerId: string;     // 歌手ID
  cover: string;        // 封面图片URL
  duration: number;     // 时长(秒)
  language: string;     // 语言
  category: string;     // 分类
  hot: number;          // 热度
  pinyin: string;       // 拼音首字母
}

// 搜索歌曲
// GET /api/song/search?keyword={keyword}
// Request: { keyword: string }
// Response: { code: number, data: Song[], message: string }

// 获取歌曲详情
// GET /api/song/{id}
// Request: { id: string }
// Response: { code: number, data: Song, message: string }

// 获取热门新歌
// GET /api/song/hot
// Request: { page?: number, size?: number }
// Response: { code: number, data: Song[], message: string }

// 按分类获取歌曲
// GET /api/song/category?category={category}
// Request: { category: string, page?: number, size?: number }
// Response: { code: number, data: Song[], message: string }
```

### 5.2 歌手相关接口

```typescript
// 歌手信息类型
interface Singer {
  id: string;           // 歌手ID
  name: string;         // 歌手名称
  avatar: string;       // 头像URL
  gender: 'male' | 'female' | 'group'; // 性别/组合
  hot: number;          // 热度
}

// 获取歌手列表
// GET /api/singer/list?gender={gender}
// Request: { gender?: string, page?: number, size?: number }
// Response: { code: number, data: Singer[], message: string }

// 获取歌手歌曲
// GET /api/singer/{id}/songs
// Request: { id: string, page?: number, size?: number }
// Response: { code: number, data: Song[], message: string }
```

### 5.3 歌单相关接口

```typescript
// 歌单项类型
interface PlayItem {
  id: string;           // 唯一标识
  song: Song;           // 歌曲信息
  addTime: number;      // 添加时间戳
  status: 'playing' | 'waiting' | 'played'; // 状态
}

// 获取当前歌单
// GET /api/playlist/current?roomId={roomId}
// Request: { roomId: string }
// Response: { code: number, data: PlayItem[], message: string }

// 添加歌曲到歌单
// POST /api/playlist/add
// Request: { roomId: string, songId: string }
// Response: { code: number, data: PlayItem, message: string }

// 从歌单删除歌曲
// DELETE /api/playlist/{id}
// Request: { id: string, roomId: string }
// Response: { code: number, message: string }

// 歌曲置顶
// POST /api/playlist/top
// Request: { id: string, roomId: string }
// Response: { code: number, message: string }

// 切歌
// POST /api/playlist/next
// Request: { roomId: string }
// Response: { code: number, data: PlayItem, message: string }

// 清空歌单
// DELETE /api/playlist/clear?roomId={roomId}
// Request: { roomId: string }
// Response: { code: number, message: string }
```

### 5.4 播放控制接口

```typescript
// 播放状态类型
interface PlayerState {
  isPlaying: boolean;   // 是否播放
  isOriginal: boolean;  // 是否原唱
  volume: number;       // 音量 0-100
  currentTime: number;  // 当前播放进度
  currentSong: Song | null; // 当前播放歌曲
}

// 播放/暂停
// POST /api/player/toggle
// Request: { roomId: string, isPlaying: boolean }
// Response: { code: number, message: string }

// 原唱/伴奏切换
// POST /api/player/original
// Request: { roomId: string, isOriginal: boolean }
// Response: { code: number, message: string }

// 音量调节
// POST /api/player/volume
// Request: { roomId: string, volume: number }
// Response: { code: number, message: string }

// 上一曲
// POST /api/player/prev
// Request: { roomId: string }
// Response: { code: number, message: string }

// 下一曲
// POST /api/player/next
// Request: { roomId: string }
// Response: { code: number, message: string }
```

### 5.5 Socket.io 实时事件

```typescript
// 客户端监听事件
// 'playlist:update' - 歌单更新
// 'player:state' - 播放状态更新
// 'song:add' - 歌曲添加通知

// 客户端发送事件
// 'room:join' - 加入房间
// 'song:add' - 添加歌曲
// 'playlist:action' - 歌单操作
// 'player:control' - 播放控制
```

## 6. 数据模型

### 6.1 数据关系图

```mermaid
erDiagram
    SONG ||--o{ PLAY_ITEM : "in"
    SINGER ||--o{ SONG : "sings"
    PLAY_ITEM }o--|| ROOM : "belongs to"
    FAVORITE }o--|| SONG : "refs"
```

### 6.2 本地存储数据

收藏数据使用 LocalStorage 本地缓存：
- Key: `ktv_favorites`
- Value: `string[]` (歌曲ID数组)

### 6.3 Pinia 状态管理

**Song Store**: 管理搜索结果、歌曲列表、分类榜单
**Player Store**: 管理播放状态、音量、原唱/伴奏、当前歌曲
**Playlist Store**: 管理已点歌单、播放队列
**Favorite Store**: 管理收藏列表（本地缓存）
