// 城市微光：放好今天的色紙之後，看整座城市今晚是什麼顏色。
PLAZA.init({ game: 'glimmer', theme: { bg: '#1b1830', fg: '#f1ecdf', accent: '#ffc978', line: '#4b4668', btn: '#2a2646', radius: '12px' }, words: {}, lines: [] });
window.PZ_CITY = function (mood, i) {
  return PLAZA.open({ poll: { id: 'win-' + PLAZA.day(), mine: i, view: i < 0, now: true, empty: '今天還沒有人放。完成「對面的窗」，就是第一扇。', title: '今晚的城市', sub: '每個人今天放上窗台的紙。', opts: mood.map(function (m) { return m[0]; }),
    foot: function (c, n) { return n > 1 && i >= 0 && c[i] > 1 ? '今晚有 ' + (c[i] - 1) + ' 扇窗和你同一個顏色。' : ''; } } });
};
