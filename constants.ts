
import { Word, Unit } from './types';

export const UNITS: Unit[] = [
  { id: '1', title: 'Unit 1: Classroom', icon: '🏫', color: 'bg-blue-400' },
  { id: '2', title: 'Unit 2: Home Life', icon: '🏠', color: 'bg-green-400' },
  { id: '3', title: 'Unit 3: Daily Routine', icon: '⏰', color: 'bg-amber-400' },
  { id: '4', title: 'Unit 4: Shopping', icon: '👕', color: 'bg-rose-400' },
  { id: '5', title: 'Unit 5: Farm Animals', icon: '🐷', color: 'bg-orange-400' },
  { id: '6', title: 'Unit 6: Food & Market', icon: '🥗', color: 'bg-purple-400' },
  { id: 'numbers', title: 'Numbers', icon: '🔢', color: 'bg-indigo-400' }
];

export const VOCABULARY: Word[] = [
  // Unit 1
  { id: 'u1-1', english: 'sorry', chinese: '对不起', pronunciation: '/ˈsɒri/', unit: '1' },
  { id: 'u1-2', english: 'hurry up', chinese: '快点；赶快', pronunciation: '/ˈhʌri ʌp/', unit: '1' },
  { id: 'u1-3', english: 'late', chinese: '迟到', pronunciation: '/leɪt/', unit: '1' },
  { id: 'u1-4', english: 'class', chinese: '课；课程', pronunciation: '/klɑːs/', unit: '1' },
  { id: 'u1-5', english: 'classroom', chinese: '教室', pronunciation: '/ˈklɑːsruːm/', unit: '1' },
  { id: 'u1-6', english: 'blackboard', chinese: '黑板', pronunciation: '/ˈblækbɔːd/', unit: '1' },
  { id: 'u1-7', english: 'window', chinese: '窗户', pronunciation: '/ˈwɪndəʊ/', unit: '1' },
  { id: 'u1-8', english: 'tidy', chinese: '整洁的', pronunciation: '/ˈtaɪdi/', unit: '1' },

  // Unit 2
  { id: 'u2-1', english: 'watch', chinese: '看', pronunciation: '/wɒtʃ/', unit: '2' },
  { id: 'u2-2', english: 'TV', chinese: '电视', pronunciation: '/ˌtiː ˈviː/', unit: '2' },
  { id: 'u2-3', english: 'homework', chinese: '家庭作业', pronunciation: '/ˈhəʊmwɜːk/', unit: '2' },
  { id: 'u2-4', english: 'bedroom', chinese: '卧室', pronunciation: '/ˈbedruːm/', unit: '2' },
  { id: 'u2-5', english: 'kitchen', chinese: '厨房', pronunciation: '/ˈkɪtʃɪn/', unit: '2' },
  { id: 'u2-6', english: 'bathroom', chinese: '浴室', pronunciation: '/ˈbɑːθruːm/', unit: '2' },

  // Unit 3
  { id: 'u3-1', english: 'art', chinese: '美术；艺术', pronunciation: '/ɑːt/', unit: '3' },
  { id: 'u3-2', english: 'lunch', chinese: '午餐', pronunciation: '/lʌntʃ/', unit: '3' },
  { id: 'u3-3', english: 'maths', chinese: '数学', pronunciation: '/mæθs/', unit: '3' },
  { id: 'u3-4', english: 'get up', chinese: '起床', pronunciation: '/ɡet ʌp/', unit: '3' },
  { id: 'u3-5', english: 'go home', chinese: '回家', pronunciation: '/ɡəʊ həʊm/', unit: '3' },
  { id: 'u3-6', english: 'clock', chinese: '时钟', pronunciation: '/klɒk/', unit: '3' },

  // Unit 4
  { id: 'u4-1', english: 'trousers', chinese: '裤子', pronunciation: '/ˈtraʊzəz/', unit: '4' },
  { id: 'u4-2', english: 'clothes', chinese: '衣服', pronunciation: '/kləʊðz/', unit: '4' },
  { id: 'u4-3', english: 'jacket', chinese: '夹克衫', pronunciation: '/ˈdʒækɪt/', unit: '4' },
  { id: 'u4-4', english: 'skirt', chinese: '裙子', pronunciation: '/skɜːt/', unit: '4' },
  { id: 'u4-5', english: 'beautiful', chinese: '美丽的', pronunciation: '/ˈbjuːtɪfl/', unit: '4' },
  { id: 'u4-6', english: 'sunglasses', chinese: '太阳镜', pronunciation: '/ˈsʌnɡlɑːsɪz/', unit: '4' },

  // Unit 5
  { id: 'u5-1', english: 'cow', chinese: '奶牛', pronunciation: '/kaʊ/', unit: '5' },
  { id: 'u5-2', english: 'horse', chinese: '马', pronunciation: '/hɔːs/', unit: '5' },
  { id: 'u5-3', english: 'sheep', chinese: '绵羊', pronunciation: '/ʃiːp/', unit: '5' },
  { id: 'u5-4', english: 'pig', chinese: '猪', pronunciation: '/pɪɡ/', unit: '5' },
  { id: 'u5-5', english: 'chicken', chinese: '鸡；肌肉', pronunciation: '/ˈtʃɪkɪn/', unit: '5' },
  { id: 'u5-6', english: 'tomato', chinese: '西红柿', pronunciation: '/təˈmɑːtəʊ/', unit: '5' },

  // Unit 6
  { id: 'u6-1', english: 'delicious', chinese: '美味的', pronunciation: '/dɪˈlɪʃəs/', unit: '6' },
  { id: 'u6-2', english: 'bowl', chinese: '碗', pronunciation: '/bəʊl/', unit: '6' },
  { id: 'u6-3', english: 'spoon', chinese: '勺；匙', pronunciation: '/spuːn/', unit: '6' },
  { id: 'u6-4', english: 'supermarket', chinese: '超市', pronunciation: '/ˈsuːpəmɑːkɪt/', unit: '6' },
  { id: 'u6-5', english: 'salad', chinese: '沙拉', pronunciation: '/ˈsæləd/', unit: '6' },

  // Numbers
  { id: 'n1', english: 'one', chinese: '一', pronunciation: '/wʌn/', unit: 'numbers' },
  { id: 'n10', english: 'ten', chinese: '十', pronunciation: '/ten/', unit: 'numbers' },
  { id: 'n20', english: 'twenty', chinese: '二十', pronunciation: '/ˈtwenti/', unit: 'numbers' },
  { id: 'n30', english: 'thirty', chinese: '三十', pronunciation: '/ˈθɜːti/', unit: 'numbers' },
  { id: 'n100', english: 'hundred', chinese: '百', pronunciation: '/ˈhʌndrəd/', unit: 'numbers' }
];
