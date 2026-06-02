import type { Singer } from '@/types'

const generateAvatarUrl = (seed: string) => 
  `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(seed)}&image_size=square`

export const mockSingers: Singer[] = [
  {
    id: 's1',
    name: '周杰伦',
    avatar: generateAvatarUrl('male singer portrait jay chou style'),
    gender: 'male',
    hot: 9999
  },
  {
    id: 's2',
    name: '陈奕迅',
    avatar: generateAvatarUrl('male singer portrait eason chan style'),
    gender: 'male',
    hot: 9800
  },
  {
    id: 's3',
    name: '刘若英',
    avatar: generateAvatarUrl('female singer portrait rene liu style'),
    gender: 'female',
    hot: 8800
  },
  {
    id: 's4',
    name: '邓紫棋',
    avatar: generateAvatarUrl('female singer portrait gem tang style'),
    gender: 'female',
    hot: 9000
  },
  {
    id: 's5',
    name: '薛之谦',
    avatar: generateAvatarUrl('male singer portrait xue zhiqian style'),
    gender: 'male',
    hot: 8700
  },
  {
    id: 's6',
    name: 'Ed Sheeran',
    avatar: generateAvatarUrl('male singer portrait ed sheeran style'),
    gender: 'male',
    hot: 9500
  },
  {
    id: 's7',
    name: 'Beyond',
    avatar: generateAvatarUrl('rock band group portrait beyond style'),
    gender: 'group',
    hot: 9600
  },
  {
    id: 's8',
    name: '田馥甄',
    avatar: generateAvatarUrl('female singer portrait hebe tian style'),
    gender: 'female',
    hot: 8600
  },
  {
    id: 's9',
    name: '于文文',
    avatar: generateAvatarUrl('female singer portrait kelly yu style'),
    gender: 'female',
    hot: 8200
  },
  {
    id: 's10',
    name: '袁娅维',
    avatar: generateAvatarUrl('female singer portrait tia ray style'),
    gender: 'female',
    hot: 8300
  },
  {
    id: 's11',
    name: 'Luis Fonsi',
    avatar: generateAvatarUrl('male singer portrait luis fonsi style'),
    gender: 'male',
    hot: 9400
  },
  {
    id: 's12',
    name: 'Imagine Dragons',
    avatar: generateAvatarUrl('rock band group imagine dragons style'),
    gender: 'group',
    hot: 9200
  },
  {
    id: 's13',
    name: '买辣椒也用券',
    avatar: generateAvatarUrl('female singer portrait indie style'),
    gender: 'female',
    hot: 8500
  },
  {
    id: 's14',
    name: '音阙诗听',
    avatar: generateAvatarUrl('music group chinese style'),
    gender: 'group',
    hot: 8100
  },
  {
    id: 's15',
    name: '萨顶顶',
    avatar: generateAvatarUrl('female singer portrait sa dingding style'),
    gender: 'female',
    hot: 8000
  },
  {
    id: 's16',
    name: '林俊杰',
    avatar: generateAvatarUrl('male singer portrait jj lin style'),
    gender: 'male',
    hot: 9300
  },
  {
    id: 's17',
    name: '王力宏',
    avatar: generateAvatarUrl('male singer portrait wang leehom style'),
    gender: 'male',
    hot: 9100
  },
  {
    id: 's18',
    name: '张惠妹',
    avatar: generateAvatarUrl('female singer portrait a-mei style'),
    gender: 'female',
    hot: 8900
  },
  {
    id: 's19',
    name: '五月天',
    avatar: generateAvatarUrl('rock band mayday group portrait'),
    gender: 'group',
    hot: 9700
  },
  {
    id: 's20',
    name: 'S.H.E',
    avatar: generateAvatarUrl('girl group S.H.E portrait'),
    gender: 'group',
    hot: 9000
  },
]
