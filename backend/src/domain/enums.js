const ItemStatus = {
  IN_USE: '在用',
  IDLE: '闲置',
  SOLD: '已售',
  DISCARDED: '已丢弃',
};

const ItemCategory = {
  ELECTRONICS: '数码电子',
  CLOTHING: '服饰鞋包',
  BEAUTY: '美妆护肤',
  FOOD: '食品饮品',
  HOME: '家居家装',
  SPORTS: '运动户外',
  BOOKS: '图书文具',
  HOBBY: '兴趣爱好',
  TOOLS: '工具五金',
  DAILY: '日用百货',
  AUTO: '汽车用品',
  TRANSPORT: '交通出行',
  PET: '宠物用品',
  OTHER: '其他',
};

const STATUS_TRANSITIONS = {
  '在用': ['闲置', '已售', '已丢弃'],
  '闲置': ['在用', '已售', '已丢弃'],
  '已售': [],
  '已丢弃': [],
};

const CATEGORY_COLORS = {
  '数码电子': '#007AFF',
  '服饰鞋包': '#FF2D55',
  '美妆护肤': '#AF52DE',
  '食品饮品': '#FF9500',
  '家居家装': '#34C759',
  '运动户外': '#5AC8FA',
  '图书文具': '#A2845E',
  '兴趣爱好': '#FF3B30',
  '工具五金': '#8E8E93',
  '日用百货': '#64D2FF',
  '汽车用品': '#636366',
  '交通出行': '#30D158',
  '宠物用品': '#FFD60A',
  '其他': '#8E8E93',
};

module.exports = { ItemStatus, ItemCategory, STATUS_TRANSITIONS, CATEGORY_COLORS };
