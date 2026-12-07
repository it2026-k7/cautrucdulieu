/* =====================================================================
   Bộ mô phỏng trực quan – Cấu trúc dữ liệu & Giải thuật
   Cách dùng trong slide:
     <div class="viz" data-algo="bubble" data-array="7 3 9 2 5"></div>
     <div class="viz" data-algo="binary" data-array="2 5 7 8 12 20 25" data-x="20"></div>
     <div class="viz" data-algo="stack" data-array="5 8" data-cap="6"></div>
   algo: selection | insertion | bubble | quick | merge | linear | binary |
         max | sum | counteven | minmax | list | stack | queue
   ===================================================================== */
(function () {
  'use strict';

  var LEGEND = {
    cmp: ['Đang so sánh', '#facc15'],
    swap: ['Đổi chỗ / dịch chuyển', '#ef4444'],
    sorted: ['Đã đúng vị trí', '#16a34a'],
    pivot: ['Chốt (pivot)', '#8b5cf6'],
    max: ['Lớn nhất hiện tại', '#8b5cf6'],
    key: ['Khóa (key) đang chèn', '#06b6d4'],
    min: ['Nhỏ nhất hiện tại', '#f97316'],
    found: ['Tìm thấy / thỏa điều kiện', '#22c55e'],
    no: ['Đã xét, bị loại', '#1e293b'],
    part: ['Đoạn đã sắp xếp (tạm thời)', '#0f766e'],
    seen: ['Đã cộng vào tổng', '#0369a1'],
    newv: ['Phần tử mới thêm', '#06b6d4'],
    out: ['Phần tử bị lấy ra / xóa', '#ef4444']
  };

  /* ---------------- Bộ ghi khung hình ---------------- */
  function Rec(values, cap) {
    this.items = {};
    this.nid = 0;
    this.order = [];
    this.buf = null;
    var self = this;
    cap = Math.max(cap || values.length, values.length);
    values.forEach(function (v) { self.order.push(self.newItem(v)); });
    while (this.order.length < cap) this.order.push(null);
    this.sorted = {};
    this.part = {};
    this.stats = {};
    this.vars = {};
    this.frames = [];
  }
  Rec.prototype.newItem = function (v) { var id = 'e' + (this.nid++); this.items[id] = v; return id; };
  Rec.prototype.v = function (s) { return this.items[this.order[s]]; };
  Rec.prototype.swap = function (a, b) { var t = this.order[a]; this.order[a] = this.order[b]; this.order[b] = t; };
  Rec.prototype.markSorted = function (s) { if (this.order[s]) this.sorted[this.order[s]] = 1; };
  Rec.prototype.allSorted = function () { var self = this; this.part = {}; this.order.forEach(function (id) { if (id) self.sorted[id] = 1; }); };
  Rec.prototype.arrStr = function () { var self = this; return this.order.filter(Boolean).map(function (id) { return self.items[id]; }).join('&nbsp; '); };
  Rec.prototype.snap = function (o) {
    o = o || {};
    var cls = {}, k, id;
    for (k in this.part) cls[k] = 'part';
    for (k in this.sorted) cls[k] = 'sorted';
    if (o.cls) for (k in o.cls) { id = this.order[k]; if (id) cls[id] = o.cls[k]; }
    if (o.bcls && this.buf) for (k in o.bcls) { id = this.buf[k]; if (id) cls[id] = o.bcls[k]; }
    if (o.icls) for (k in o.icls) cls[k] = o.icls[k];
    var vars = {}; for (k in this.vars) vars[k] = this.vars[k];
    if (o.vars) for (k in o.vars) vars[k] = o.vars[k];
    var stats = {}; for (k in this.stats) stats[k] = this.stats[k];
    this.frames.push({
      order: this.order.slice(),
      buf: this.buf ? this.buf.slice() : null,
      cls: cls,
      ptr: (o.ptr || []).filter(Boolean),
      range: o.range || null,
      active: o.active == null ? null : o.active,
      msg: o.msg || '',
      line: o.line == null ? -1 : o.line,
      stats: stats,
      vars: vars,
      lift: o.lift || null
    });
  };

  function sortedAsc(a) { return a.slice().sort(function (x, y) { return x - y; }); }

  /* ---------------- Các giải thuật ---------------- */
  var ALG = {};

  ALG.selection = {
    title: 'Sắp xếp chọn (Selection Sort)',
    legend: ['cmp', 'min', 'swap', 'sorted'],
    code: [
      'void selectionSort(int a[], int n) {',
      '  for (int i = 0; i < n - 1; i++) {',
      '    int min = i;',
      '    for (int j = i + 1; j < n; j++)',
      '      if (a[j] < a[min]) min = j;',
      '    swap(a[i], a[min]);',
      '  }',
      '}'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, i, j, m;
      R.stats = { 'Số phép so sánh': 0, 'Số lần đổi chỗ': 0 };
      R.snap({ line: 0, msg: 'Dãy ban đầu. Mỗi lượt <b>i</b>: tìm phần tử <b>nhỏ nhất</b> trong đoạn chưa sắp xếp a[i..n-1] rồi đổi chỗ về vị trí i.' });
      for (i = 0; i < n - 1; i++) {
        m = i;
        R.vars = { i: i, min: m };
        R.snap({ line: 2, range: [i, n - 1], cls: mk(i, 'min'), ptr: [{ s: i, t: 'i' }, { s: m, t: 'min', c: 'min' }],
          msg: 'Lượt i = ' + i + ': tạm coi <b>a[' + i + '] = ' + R.v(i) + '</b> là nhỏ nhất (min = ' + i + ').' });
        for (j = i + 1; j < n; j++) {
          R.stats['Số phép so sánh']++;
          R.vars = { i: i, j: j, min: m };
          var less = R.v(j) < R.v(m), c = {}; c[m] = 'min'; c[j] = 'cmp';
          R.snap({ line: 4, range: [i, n - 1], cls: c, ptr: [{ s: i, t: 'i' }, { s: j, t: 'j', c: 'cmp' }, { s: m, t: 'min', c: 'min' }],
            msg: 'So sánh a[' + j + '] = <b>' + R.v(j) + '</b> với a[min] = <b>' + R.v(m) + '</b> → ' +
              (less ? R.v(j) + ' &lt; ' + R.v(m) + ' nên <b>cập nhật min = ' + j + '</b>' : 'không nhỏ hơn, giữ nguyên min') });
          if (less) m = j;
        }
        R.vars = { i: i, min: m };
        if (m !== i) {
          var s = {}; s[i] = 'swap'; s[m] = 'swap';
          R.snap({ line: 5, range: [i, n - 1], cls: s, ptr: [{ s: i, t: 'i' }, { s: m, t: 'min', c: 'min' }],
            msg: 'Nhỏ nhất là <b>' + R.v(m) + '</b> → đổi chỗ a[' + i + '] = ' + R.v(i) + ' và a[' + m + '] = ' + R.v(m) });
          R.swap(i, m); R.stats['Số lần đổi chỗ']++;
        }
        R.markSorted(i);
        R.snap({ line: 5, range: [i, n - 1], ptr: [{ s: i, t: 'i' }],
          msg: (m === i ? 'min = i nên không cần đổi chỗ. ' : 'Sau khi đổi chỗ: ') + '<b>' + R.v(i) + '</b> đã nằm đúng vị trí ' + i + '.' });
      }
      R.allSorted();
      R.snap({ line: 7, msg: 'Hoàn tất! Dãy tăng dần: <b>' + R.arrStr() + '</b>' });
      return R;
    }
  };

  ALG.insertion = {
    title: 'Sắp xếp chèn (Insertion Sort)',
    legend: ['key', 'cmp', 'swap', 'part', 'sorted'],
    lift: true,
    code: [
      'void insertionSort(int a[], int n) {',
      '  for (int i = 1; i < n; i++) {',
      '    int key = a[i], j = i - 1;',
      '    while (j >= 0 && a[j] > key) {',
      '      a[j + 1] = a[j];   // dịch phải',
      '      j--;',
      '    }',
      '    a[j + 1] = key;     // chèn key',
      '  }',
      '}'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, i, j;
      R.stats = { 'Số phép so sánh': 0, 'Số lần dịch': 0 };
      R.part[R.order[0]] = 1;
      R.snap({ line: 0, msg: 'Coi <b>a[0] = ' + R.v(0) + '</b> là đoạn đã sắp xếp (1 phần tử). Lần lượt lấy a[i] chèn vào đoạn này.' });
      for (i = 1; i < n; i++) {
        var kid = R.order[i], key = R.items[kid], ic = {}; ic[kid] = 'key';
        R.order[i] = null; j = i - 1;
        R.vars = { i: i, key: key, j: j };
        R.snap({ line: 2, icls: ic, lift: { id: kid, slot: i }, ptr: [{ s: i, t: 'i' }],
          msg: 'i = ' + i + ': nhấc <b>key = a[' + i + '] = ' + key + '</b> lên, để lại một ô trống.' });
        while (j >= 0) {
          R.stats['Số phép so sánh']++;
          var big = R.v(j) > key, c = {}; c[j] = 'cmp';
          R.vars = { i: i, key: key, j: j };
          R.snap({ line: 3, icls: ic, cls: c, lift: { id: kid, slot: j + 1 }, ptr: [{ s: j, t: 'j', c: 'cmp' }],
            msg: 'So sánh a[' + j + '] = <b>' + R.v(j) + '</b> với key = <b>' + key + '</b> → ' +
              (big ? R.v(j) + ' &gt; ' + key + ': dịch ' + R.v(j) + ' sang phải' : R.v(j) + ' ≤ ' + key + ': dừng lại') });
          if (!big) break;
          R.order[j + 1] = R.order[j]; R.order[j] = null; R.stats['Số lần dịch']++;
          var c2 = {}; c2[j + 1] = 'swap';
          R.snap({ line: 4, icls: ic, cls: c2, lift: { id: kid, slot: j }, ptr: [{ s: j + 1, t: 'j+1' }],
            msg: 'a[' + (j + 1) + '] = a[' + j + ']: <b>' + R.v(j + 1) + '</b> dịch sang phải một ô.' });
          j--;
        }
        R.order[j + 1] = kid; R.part[kid] = 1;
        R.vars = { i: i, key: key, j: j };
        R.snap({ line: 7, icls: ic, ptr: [{ s: j + 1, t: 'j+1', c: 'key' }],
          msg: 'Chèn key = <b>' + key + '</b> vào vị trí ' + (j + 1) + '. Đoạn a[0..' + i + '] đã có thứ tự.' });
      }
      R.allSorted(); R.vars = {};
      R.snap({ line: 9, msg: 'Hoàn tất! Dãy tăng dần: <b>' + R.arrStr() + '</b>' });
      return R;
    }
  };

  ALG.bubble = {
    title: 'Sắp xếp nổi bọt (Bubble Sort)',
    legend: ['cmp', 'swap', 'sorted'],
    code: [
      'void bubbleSort(int a[], int n) {',
      '  for (int i = 0; i < n - 1; i++) {',
      '    bool swapped = false;',
      '    for (int j = 0; j < n - i - 1; j++)',
      '      if (a[j] > a[j + 1]) {',
      '        swap(a[j], a[j + 1]);',
      '        swapped = true;',
      '      }',
      '    if (!swapped) break;',
      '  }',
      '}'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, i, j;
      R.stats = { 'Số phép so sánh': 0, 'Số lần đổi chỗ': 0 };
      R.snap({ line: 0, msg: 'Dãy ban đầu. So sánh <b>hai phần tử kề nhau</b>, sai thứ tự thì đổi chỗ. Sau mỗi lượt, phần tử lớn nhất "nổi" về cuối.' });
      for (i = 0; i < n - 1; i++) {
        var swapped = false;
        R.vars = { 'lượt': i + 1, swapped: 'false' };
        R.snap({ line: 2, range: [0, n - 1 - i], msg: '<b>Lượt ' + (i + 1) + '</b>: duyệt đoạn chưa sắp xếp a[0..' + (n - 1 - i) + '].' });
        for (j = 0; j < n - i - 1; j++) {
          R.stats['Số phép so sánh']++;
          R.vars = { 'lượt': i + 1, j: j, swapped: String(swapped) };
          var gt = R.v(j) > R.v(j + 1), c = {}; c[j] = 'cmp'; c[j + 1] = 'cmp';
          var p = [{ s: j, t: 'j', c: 'cmp' }, { s: j + 1, t: 'j+1', c: 'cmp' }];
          R.snap({ line: 4, range: [0, n - 1 - i], cls: c, ptr: p,
            msg: 'So sánh a[' + j + '] = <b>' + R.v(j) + '</b> và a[' + (j + 1) + '] = <b>' + R.v(j + 1) + '</b> → ' +
              (gt ? R.v(j) + ' &gt; ' + R.v(j + 1) + ': <b>đổi chỗ</b>' : 'đúng thứ tự, không đổi') });
          if (gt) {
            var s = {}; s[j] = 'swap'; s[j + 1] = 'swap';
            R.swap(j, j + 1); R.stats['Số lần đổi chỗ']++; swapped = true;
            R.vars.swapped = 'true';
            R.snap({ line: 5, range: [0, n - 1 - i], cls: s, ptr: p, msg: 'Đã đổi chỗ: <b>' + R.v(j) + '</b> ↔ <b>' + R.v(j + 1) + '</b>' });
          }
        }
        R.markSorted(n - 1 - i);
        R.snap({ line: 8, range: [0, n - 1 - i],
          msg: 'Kết thúc lượt ' + (i + 1) + ': <b>' + R.v(n - 1 - i) + '</b> đã nổi về đúng vị trí ' + (n - 1 - i) + '.' +
            (swapped ? '' : ' Lượt này <b>không có đổi chỗ</b> → dãy đã sắp xếp, dừng sớm.') });
        if (!swapped) break;
      }
      R.allSorted(); R.vars = {};
      R.snap({ line: 10, msg: 'Hoàn tất! Dãy tăng dần: <b>' + R.arrStr() + '</b>' });
      return R;
    }
  };

  ALG.quick = {
    title: 'Sắp xếp nhanh (Quick Sort – chốt là phần tử cuối)',
    legend: ['pivot', 'cmp', 'swap', 'sorted'],
    code: [
      'int partition(int a[], int l, int r) {',
      '  int pivot = a[r];',
      '  int i = l - 1;',
      '  for (int j = l; j < r; j++)',
      '    if (a[j] < pivot) {',
      '      i++; swap(a[i], a[j]);',
      '    }',
      '  swap(a[i + 1], a[r]);',
      '  return i + 1;',
      '}',
      'void quickSort(int a[], int l, int r) {',
      '  if (l < r) {',
      '    int p = partition(a, l, r);',
      '    quickSort(a, l, p - 1);',
      '    quickSort(a, p + 1, r);',
      '  }',
      '}'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length;
      R.stats = { 'Số phép so sánh': 0, 'Số lần đổi chỗ': 0 };
      R.snap({ line: 10, msg: 'Dãy ban đầu. Chọn <b>pivot</b>, đưa phần tử nhỏ hơn sang trái, lớn hơn sang phải, rồi gọi đệ quy hai nửa.' });
      function qs(l, r) {
        if (l > r) return;
        if (l === r) {
          R.markSorted(l); R.vars = { l: l, r: r };
          R.snap({ line: 11, range: [l, r], msg: 'quickSort(' + l + ', ' + r + '): đoạn chỉ có 1 phần tử → <b>' + R.v(l) + '</b> đã đúng vị trí.' });
          return;
        }
        R.vars = { l: l, r: r };
        R.snap({ line: 11, range: [l, r], ptr: [{ s: l, t: 'l' }, { s: r, t: 'r' }],
          msg: 'Gọi <b>quickSort(' + l + ', ' + r + ')</b>: phân hoạch đoạn a[' + l + '..' + r + '].' });
        var pid = R.order[r], pv = R.items[pid], i = l - 1, j, pc = {}; pc[pid] = 'pivot';
        R.vars = { l: l, r: r, pivot: pv, i: i };
        R.snap({ line: 1, range: [l, r], icls: pc, ptr: [{ s: r, t: 'pivot', c: 'pivot' }],
          msg: 'Chọn <b>pivot = a[' + r + '] = ' + pv + '</b>. Đặt i = ' + i + ' (cuối vùng "nhỏ hơn pivot").' });
        for (j = l; j < r; j++) {
          R.stats['Số phép so sánh']++;
          var lt = R.v(j) < pv, c = {}; c[j] = 'cmp';
          R.vars = { l: l, r: r, pivot: pv, i: i, j: j };
          R.snap({ line: 4, range: [l, r], icls: pc, cls: c,
            ptr: [i >= l ? { s: i, t: 'i' } : null, { s: j, t: 'j', c: 'cmp' }, { s: r, t: 'pivot', c: 'pivot' }],
            msg: 'a[' + j + '] = <b>' + R.v(j) + '</b> ' + (lt ? '&lt;' : '≥') + ' pivot ' + pv + ' → ' +
              (lt ? 'i++ (i = ' + (i + 1) + ') rồi đổi a[i] với a[j]' : 'bỏ qua') });
          if (lt) {
            i++;
            if (i !== j) {
              var s = {}; s[i] = 'swap'; s[j] = 'swap';
              R.swap(i, j); R.stats['Số lần đổi chỗ']++;
              R.vars.i = i;
              R.snap({ line: 5, range: [l, r], icls: pc, cls: s, ptr: [{ s: i, t: 'i' }, { s: j, t: 'j' }, { s: r, t: 'pivot', c: 'pivot' }],
                msg: 'Đổi chỗ: <b>' + R.v(i) + '</b> sang vị trí ' + i + ', <b>' + R.v(j) + '</b> sang vị trí ' + j + '.' });
            }
          }
        }
        if (i + 1 !== r) {
          var s2 = {}; s2[i + 1] = 'swap';
          R.snap({ line: 7, range: [l, r], icls: pc, cls: s2, ptr: [{ s: i + 1, t: 'i+1', c: 'red' }, { s: r, t: 'pivot', c: 'pivot' }],
            msg: 'Đưa pivot về giữa: đổi chỗ a[' + (i + 1) + '] = ' + R.v(i + 1) + ' và pivot a[' + r + '] = ' + pv + '.' });
          R.swap(i + 1, r); R.stats['Số lần đổi chỗ']++;
        }
        R.markSorted(i + 1);
        R.vars = { l: l, r: r, pivot: pv, p: i + 1 };
        R.snap({ line: 8, range: [l, r], ptr: [{ s: i + 1, t: 'p', c: 'pivot' }],
          msg: 'Pivot <b>' + pv + '</b> đã đúng vị trí p = ' + (i + 1) + '. Bên trái đều &lt; ' + pv + ', bên phải đều ≥ ' + pv + '.' });
        qs(l, i);
        qs(i + 2, r);
      }
      qs(0, n - 1);
      R.allSorted(); R.vars = {};
      R.snap({ line: 16, msg: 'Hoàn tất! Dãy tăng dần: <b>' + R.arrStr() + '</b>' });
      return R;
    }
  };

  ALG.merge = {
    title: 'Sắp xếp trộn (Merge Sort)',
    legend: ['cmp', 'part', 'sorted'],
    code: [
      'void merge(int a[], int l, int m, int r) {',
      '  int i = l, j = m + 1, k = 0;',
      '  while (i <= m && j <= r)',
      '    if (a[i] <= a[j]) tmp[k++] = a[i++];',
      '    else              tmp[k++] = a[j++];',
      '  while (i <= m) tmp[k++] = a[i++];',
      '  while (j <= r) tmp[k++] = a[j++];',
      '  for (k = 0; k < r - l + 1; k++)',
      '    a[l + k] = tmp[k];',
      '}',
      'void mergeSort(int a[], int l, int r) {',
      '  if (l < r) {',
      '    int m = (l + r) / 2;',
      '    mergeSort(a, l, m);',
      '    mergeSort(a, m + 1, r);',
      '    merge(a, l, m, r);',
      '  }',
      '}'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length;
      R.buf = new Array(n).fill(null);
      R.stats = { 'Số phép so sánh': 0 };
      R.snap({ line: 10, msg: 'Dãy ban đầu. Chia đôi liên tục đến khi mỗi đoạn còn 1 phần tử, rồi <b>trộn</b> các đoạn đã sắp xếp. Hàng dưới là mảng phụ <b>tmp</b>.' });
      function ms(l, r) {
        if (l >= r) return;
        var m = Math.floor((l + r) / 2);
        R.vars = { l: l, m: m, r: r };
        R.snap({ line: 12, range: [l, r], ptr: [{ s: l, t: 'l' }, { s: m, t: 'm' }, { s: r, t: 'r' }],
          msg: 'mergeSort(' + l + ', ' + r + '): chia thành <b>[' + l + '..' + m + ']</b> và <b>[' + (m + 1) + '..' + r + ']</b>.' });
        ms(l, m);
        ms(m + 1, r);
        var i = l, j = m + 1, k = l;
        R.vars = { l: l, m: m, r: r };
        R.snap({ line: 15, range: [l, r], msg: 'Trộn hai đoạn đã có thứ tự a[' + l + '..' + m + '] và a[' + (m + 1) + '..' + r + '].' });
        function move(src, line, why) {
          var val = R.v(src);
          R.buf[k] = R.order[src]; R.order[src] = null;
          var bc = {}; bc[k] = 'cmp';
          R.vars = { k: k - l };
          R.snap({ line: line, range: [l, r], bcls: bc, msg: why + ' → tmp[' + (k - l) + '] = <b>' + val + '</b>' });
          k++;
        }
        while (i <= m && j <= r) {
          R.stats['Số phép so sánh']++;
          var takeI = R.v(i) <= R.v(j), c = {}; c[i] = 'cmp'; c[j] = 'cmp';
          R.vars = { i: i, j: j, k: k - l };
          R.snap({ line: 2, range: [l, r], cls: c, ptr: [{ s: i, t: 'i', c: 'cmp' }, { s: j, t: 'j', c: 'cmp' }, { s: k, t: 'k', row: 1 }],
            msg: 'So sánh a[' + i + '] = <b>' + R.v(i) + '</b> và a[' + j + '] = <b>' + R.v(j) + '</b> → lấy số nhỏ hơn: <b>' + (takeI ? R.v(i) : R.v(j)) + '</b>' });
          if (takeI) { move(i, 3, 'Lấy a[' + i + ']'); i++; } else { move(j, 4, 'Lấy a[' + j + ']'); j++; }
        }
        while (i <= m) { move(i, 5, 'Đoạn phải đã hết, chép nốt a[' + i + ']'); i++; }
        while (j <= r) { move(j, 6, 'Đoạn trái đã hết, chép nốt a[' + j + ']'); j++; }
        for (var t = l; t <= r; t++) { R.order[t] = R.buf[t]; R.buf[t] = null; R.part[R.order[t]] = 1; }
        R.vars = { l: l, r: r };
        R.snap({ line: 8, range: [l, r], msg: 'Chép tmp trở lại a[' + l + '..' + r + '] → đoạn này đã có thứ tự.' });
      }
      ms(0, n - 1);
      R.allSorted(); R.vars = {};
      R.snap({ line: 17, msg: 'Hoàn tất! Dãy tăng dần: <b>' + R.arrStr() + '</b>' });
      return R;
    }
  };

  ALG.linear = {
    title: 'Tìm kiếm tuần tự (Linear Search)',
    legend: ['cmp', 'no', 'found'],
    useX: true,
    code: [
      'int linearSearch(int a[], int n, int x) {',
      '  for (int i = 0; i < n; i++)',
      '    if (a[i] == x)',
      '      return i;     // tìm thấy',
      '  return -1;        // không tìm thấy',
      '}'
    ],
    run: function (a, x) {
      var R = new Rec(a), n = a.length, no = {}, i;
      R.stats = { 'Số phép so sánh': 0 };
      R.snap({ line: 0, msg: 'Tìm <b>x = ' + x + '</b>: kiểm tra lần lượt từng phần tử từ trái sang phải.' });
      for (i = 0; i < n; i++) {
        R.stats['Số phép so sánh']++;
        var eq = R.v(i) === x, c = {}, k; for (k in no) c[k] = 'no'; c[i] = 'cmp';
        R.vars = { i: i, x: x };
        R.snap({ line: 2, cls: c, ptr: [{ s: i, t: 'i', c: 'cmp' }],
          msg: 'i = ' + i + ': a[' + i + '] = <b>' + R.v(i) + '</b> ' + (eq ? '== ' : '≠ ') + x + (eq ? '' : ' → xét tiếp') });
        if (eq) {
          c[i] = 'found';
          R.snap({ line: 3, cls: c, ptr: [{ s: i, t: 'i', c: 'found' }], msg: 'Tìm thấy <b>' + x + '</b> tại vị trí <b>' + i + '</b> sau ' + (i + 1) + ' lần so sánh.' });
          return R;
        }
        no[i] = 1;
      }
      var c2 = {}; for (i = 0; i < n; i++) c2[i] = 'no';
      R.vars = { x: x };
      R.snap({ line: 4, cls: c2, msg: 'Đã duyệt hết dãy: <b>không tìm thấy ' + x + '</b>, trả về -1.' });
      return R;
    }
  };

  ALG.binary = {
    title: 'Tìm kiếm nhị phân (Binary Search)',
    legend: ['cmp', 'no', 'found'],
    useX: true,
    needSorted: true,
    code: [
      'int binarySearch(int a[], int n, int x) {',
      '  int l = 0, r = n - 1;',
      '  while (l <= r) {',
      '    int mid = (l + r) / 2;',
      '    if (a[mid] == x) return mid;',
      '    if (x < a[mid]) r = mid - 1;',
      '    else            l = mid + 1;',
      '  }',
      '  return -1;',
      '}'
    ],
    run: function (a, x) {
      var R = new Rec(a), n = a.length, l = 0, r = n - 1, step = 0;
      R.stats = { 'Số phép so sánh': 0 };
      function noCls() { var c = {}; for (var t = 0; t < n; t++) if (t < l || t > r) c[t] = 'no'; return c; }
      R.vars = { l: l, r: r, x: x };
      R.snap({ line: 1, range: [l, r], ptr: [{ s: l, t: 'l' }, { s: r, t: 'r' }], msg: 'Dãy đã sắp xếp tăng dần. Tìm <b>x = ' + x + '</b> trong đoạn [l, r] = [0, ' + r + '].' });
      while (l <= r) {
        var mid = Math.floor((l + r) / 2), c = noCls(); c[mid] = 'cmp'; step++;
        R.stats['Số phép so sánh']++;
        R.vars = { l: l, r: r, mid: mid, x: x };
        var p = [{ s: l, t: 'l' }, { s: r, t: 'r' }, { s: mid, t: 'mid', c: 'cmp' }];
        if (R.v(mid) === x) {
          c[mid] = 'found';
          R.snap({ line: 4, range: [l, r], cls: c, ptr: p, msg: 'Bước ' + step + ': mid = (' + l + ' + ' + r + ') / 2 = ' + mid + ', a[mid] = <b>' + R.v(mid) + '</b> == x → <b>Tìm thấy tại vị trí ' + mid + '</b>.' });
          return R;
        }
        var goLeft = x < R.v(mid);
        R.snap({ line: goLeft ? 5 : 6, range: [l, r], cls: c, ptr: p,
          msg: 'Bước ' + step + ': mid = (' + l + ' + ' + r + ') / 2 = ' + mid + ', a[mid] = <b>' + R.v(mid) + '</b>. ' +
            x + (goLeft ? ' &lt; ' : ' &gt; ') + R.v(mid) + ' → <b>bỏ nửa ' + (goLeft ? 'phải' : 'trái') + '</b>, ' + (goLeft ? 'r = mid - 1 = ' + (mid - 1) : 'l = mid + 1 = ' + (mid + 1)) });
        if (goLeft) r = mid - 1; else l = mid + 1;
        R.vars = { l: l, r: r, x: x };
        if (l <= r) R.snap({ line: 2, range: [l, r], cls: noCls(), ptr: [{ s: l, t: 'l' }, { s: r, t: 'r' }], msg: 'Phạm vi tìm kiếm còn lại: [' + l + ', ' + r + '] (' + (r - l + 1) + ' phần tử).' });
      }
      var c3 = {}; for (var t = 0; t < n; t++) c3[t] = 'no';
      R.snap({ line: 8, cls: c3, msg: 'l = ' + l + ' &gt; r = ' + r + ': hết phạm vi → <b>không tìm thấy ' + x + '</b>, trả về -1.' });
      return R;
    }
  };

  ALG.max = {
    title: 'Tìm số lớn nhất',
    legend: ['cmp', 'max', 'no'],
    code: [
      'int max = a[0];',
      'for (int i = 1; i < n; i++)',
      '  if (a[i] > max)',
      '    max = a[i];',
      'cout << "Max = " << max;'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, b = 0, i;
      R.vars = { max: R.v(0) };
      R.snap({ line: 0, cls: mk(0, 'max'), ptr: [{ s: 0, t: 'max', c: 'pivot' }], msg: 'Khởi tạo: coi phần tử đầu là lớn nhất, <b>max = a[0] = ' + R.v(0) + '</b>.' });
      for (i = 1; i < n; i++) {
        var gt = R.v(i) > R.v(b), c = {}; c[b] = 'max'; c[i] = 'cmp';
        R.vars = { i: i, max: R.v(b) };
        R.snap({ line: 2, cls: c, ptr: [{ s: i, t: 'i', c: 'cmp' }, { s: b, t: 'max', c: 'pivot' }],
          msg: 'a[' + i + '] = <b>' + R.v(i) + '</b> ' + (gt ? '&gt;' : '≤') + ' max = ' + R.v(b) + (gt ? ' → <b>cập nhật max = ' + R.v(i) + '</b>' : ' → giữ nguyên') });
        if (gt) b = i;
      }
      R.vars = { max: R.v(b) };
      R.snap({ line: 4, cls: mk(b, 'found'), ptr: [{ s: b, t: 'max', c: 'found' }], msg: 'Duyệt xong. <b>Số lớn nhất = ' + R.v(b) + '</b> (vị trí ' + b + ').' });
      return R;
    }
  };

  ALG.sum = {
    title: 'Tính tổng các phần tử',
    legend: ['cmp', 'seen'],
    code: [
      'int sum = 0;',
      'for (int i = 0; i < n; i++)',
      '  sum = sum + a[i];',
      'cout << "Tong = " << sum;'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, s = 0, seen = {}, i, k;
      R.vars = { sum: 0 };
      R.snap({ line: 0, msg: 'Khởi tạo <b>sum = 0</b>.' });
      for (i = 0; i < n; i++) {
        var c = {}; for (k in seen) c[k] = 'seen'; c[i] = 'cmp';
        var old = s; s += R.v(i);
        R.vars = { i: i, sum: s };
        R.snap({ line: 2, cls: c, ptr: [{ s: i, t: 'i', c: 'cmp' }], msg: 'Cộng a[' + i + ']: sum = ' + old + ' + ' + R.v(i) + ' = <b>' + s + '</b>' });
        seen[i] = 1;
      }
      var c2 = {}; for (k in seen) c2[k] = 'seen';
      R.vars = { sum: s };
      R.snap({ line: 3, cls: c2, msg: 'Kết quả: <b>Tổng = ' + s + '</b>' });
      return R;
    }
  };

  ALG.counteven = {
    title: 'Đếm số chẵn',
    legend: ['cmp', 'found', 'no'],
    code: [
      'int count = 0;',
      'for (int i = 0; i < n; i++)',
      '  if (a[i] % 2 == 0)',
      '    count++;',
      'cout << "Co " << count << " so chan";'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, cnt = 0, mark = {}, i, k;
      R.vars = { count: 0 };
      R.snap({ line: 0, msg: 'Khởi tạo <b>count = 0</b>.' });
      for (i = 0; i < n; i++) {
        var even = R.v(i) % 2 === 0, c = {};
        for (k in mark) c[k] = mark[k]; c[i] = 'cmp';
        if (even) cnt++;
        mark[i] = even ? 'found' : 'no';
        R.vars = { i: i, count: cnt };
        R.snap({ line: even ? 3 : 2, cls: c, ptr: [{ s: i, t: 'i', c: 'cmp' }],
          msg: 'a[' + i + '] = <b>' + R.v(i) + '</b>, ' + R.v(i) + ' % 2 = ' + (R.v(i) % 2) + ' → ' + (even ? '<b>chẵn</b>, count = ' + cnt : 'lẻ, bỏ qua') });
      }
      R.vars = { count: cnt };
      R.snap({ line: 4, cls: mark, msg: 'Kết quả: dãy có <b>' + cnt + ' số chẵn</b> (các ô màu xanh).' });
      return R;
    }
  };

  ALG.minmax = {
    title: 'Tìm đồng thời Min và Max',
    legend: ['cmp', 'min', 'max'],
    code: [
      'int min = a[0], max = a[0];',
      'for (int i = 1; i < n; i++) {',
      '  if (a[i] < min) min = a[i];',
      '  if (a[i] > max) max = a[i];',
      '}',
      'cout << min << " " << max;'
    ],
    run: function (a) {
      var R = new Rec(a), n = a.length, mi = 0, ma = 0, i;
      function cl(extra) { var c = {}; c[mi] = 'min'; c[ma] = 'max'; if (extra != null) c[extra] = 'cmp'; return c; }
      function pp(extra) { var p = [{ s: mi, t: 'min', c: 'min' }, { s: ma, t: 'max', c: 'pivot' }]; if (extra != null) p.unshift({ s: extra, t: 'i', c: 'cmp' }); return p; }
      R.vars = { min: R.v(0), max: R.v(0) };
      R.snap({ line: 0, cls: mk(0, 'min'), ptr: pp(), msg: 'Khởi tạo: <b>min = max = a[0] = ' + R.v(0) + '</b>.' });
      for (i = 1; i < n; i++) {
        var v = R.v(i), t = [];
        if (v < R.v(mi)) t.push(v + ' &lt; min (' + R.v(mi) + ') → <b>min = ' + v + '</b>');
        if (v > R.v(ma)) t.push(v + ' &gt; max (' + R.v(ma) + ') → <b>max = ' + v + '</b>');
        R.vars = { i: i, min: R.v(mi), max: R.v(ma) };
        R.snap({ line: 2, cls: cl(i), ptr: pp(i), msg: 'Xét a[' + i + '] = <b>' + v + '</b>: ' + (t.length ? t.join('; ') : 'không thay đổi min, max') });
        if (v < R.v(mi)) mi = i;
        if (v > R.v(ma)) ma = i;
      }
      R.vars = { min: R.v(mi), max: R.v(ma) };
      R.snap({ line: 5, cls: cl(), ptr: pp(), msg: 'Kết quả: <b>Min = ' + R.v(mi) + '</b>, <b>Max = ' + R.v(ma) + '</b>.' });
      return R;
    }
  };

  function mk(s, c) { var o = {}; o[s] = c; return o; }

  /* ---------------- Cấu trúc tương tác: danh sách, ngăn xếp, hàng đợi ---------------- */
  var INTER = {};

  INTER.list = {
    title: 'Danh sách đặc (mảng) – Thêm / Xóa phần tử',
    legend: ['newv', 'swap', 'out'],
    cap: 8,
    code: [
      'void them(int a[], int &n, int x, int vt) {',
      '  for (int i = n; i > vt; i--)',
      '    a[i] = a[i - 1];     // dịch phải',
      '  a[vt] = x;',
      '  n++;',
      '}',
      'void xoa(int a[], int &n, int vt) {',
      '  for (int i = vt; i < n - 1; i++)',
      '    a[i] = a[i + 1];     // dịch trái',
      '  n--;',
      '}'
    ],
    init: function (R) { R.n = R.order.filter(Boolean).length; R.vars = { n: R.n, MAX: R.order.length }; R.snap({ line: -1, msg: 'Mảng lưu danh sách, đang dùng <b>n = ' + R.n + '</b> ô (a[0]..a[n-1]). Chọn thao tác Thêm hoặc Xóa bên dưới.' }); },
    ops: [
      { name: 'Thêm', cls: 'op', args: ['x', 'vt'], fn: function (R, x, vt) {
        var n = R.n, cap = R.order.length;
        if (isNaN(x)) return R.snap({ msg: 'Nhập giá trị x cần thêm.' });
        if (isNaN(vt)) vt = n;
        if (n >= cap) return R.snap({ line: 0, msg: '<b>Danh sách đầy</b> (n = MAX = ' + cap + '), không thêm được.' });
        if (vt < 0 || vt > n) return R.snap({ line: 0, msg: 'Vị trí vt = ' + vt + ' không hợp lệ (cần 0 ≤ vt ≤ n = ' + n + ').' });
        R.vars = { n: n, x: x, vt: vt };
        R.snap({ line: 0, ptr: [{ s: vt, t: 'vt', c: 'key' }], msg: 'Thêm <b>' + x + '</b> vào vị trí <b>' + vt + '</b>: trước hết dịch các phần tử từ a[' + (n - 1) + '] về a[' + vt + '] sang phải.' });
        for (var i = n; i > vt; i--) {
          R.order[i] = R.order[i - 1]; R.order[i - 1] = null;
          R.vars = { n: n, x: x, vt: vt, i: i };
          R.snap({ line: 2, cls: mk(i, 'swap'), ptr: [{ s: i, t: 'i' }, { s: vt, t: 'vt', c: 'key' }], msg: 'i = ' + i + ': a[' + i + '] = a[' + (i - 1) + '] → <b>' + R.v(i) + '</b> dịch sang phải.' });
        }
        var id = R.newItem(x); R.order[vt] = id;
        R.snap({ line: 3, icls: mk(id, 'newv'), ptr: [{ s: vt, t: 'vt', c: 'key' }], msg: 'a[' + vt + '] = <b>' + x + '</b>' });
        R.n = n + 1; R.vars = { n: R.n, MAX: cap };
        R.snap({ line: 4, icls: mk(id, 'newv'), msg: 'n++ → <b>n = ' + R.n + '</b>. Đã thêm xong.' });
      } },
      { name: 'Xóa', cls: 'op red', args: ['vt'], fn: function (R, _, vt) {
        var n = R.n;
        if (n === 0) return R.snap({ line: 6, msg: '<b>Danh sách rỗng</b>, không có gì để xóa.' });
        if (isNaN(vt) || vt < 0 || vt >= n) return R.snap({ line: 6, msg: 'Vị trí không hợp lệ (cần 0 ≤ vt ≤ n-1 = ' + (n - 1) + ').' });
        R.vars = { n: n, vt: vt };
        R.snap({ line: 6, cls: mk(vt, 'out'), ptr: [{ s: vt, t: 'vt', c: 'red' }], msg: 'Xóa phần tử a[' + vt + '] = <b>' + R.v(vt) + '</b>.' });
        R.order[vt] = null;
        R.snap({ line: 7, ptr: [{ s: vt, t: 'vt', c: 'red' }], msg: 'Ô a[' + vt + '] trống → dịch các phần tử phía sau sang trái để lấp chỗ.' });
        for (var i = vt; i < n - 1; i++) {
          R.order[i] = R.order[i + 1]; R.order[i + 1] = null;
          R.vars = { n: n, vt: vt, i: i };
          R.snap({ line: 8, cls: mk(i, 'swap'), ptr: [{ s: i, t: 'i' }], msg: 'i = ' + i + ': a[' + i + '] = a[' + (i + 1) + '] → <b>' + R.v(i) + '</b> dịch sang trái.' });
        }
        R.n = n - 1; R.vars = { n: R.n, MAX: R.order.length };
        R.snap({ line: 9, msg: 'n-- → <b>n = ' + R.n + '</b>. Đã xóa xong.' });
      } }
    ]
  };

  INTER.stack = {
    title: 'Ngăn xếp (Stack) cài đặt bằng mảng – LIFO',
    legend: ['newv', 'out'],
    cap: 6,
    vertical: true,
    code: [
      'void push(Stack &s, int x) {',
      '  if (s.top == MAX - 1) return; // đầy',
      '  s.top++;',
      '  s.a[s.top] = x;',
      '}',
      'int pop(Stack &s) {',
      '  if (s.top == -1) return -1;  // rỗng',
      '  int x = s.a[s.top];',
      '  s.top--;',
      '  return x;',
      '}'
    ],
    ptrs: function (R) { return R.top >= 0 ? [{ s: R.top, t: 'top', c: 'key' }] : []; },
    init: function (R) { R.top = R.order.filter(Boolean).length - 1; R.vars = { top: R.top, MAX: R.order.length }; R.snap({ ptr: this.ptrs(R), msg: 'Ngăn xếp có <b>top = ' + R.top + '</b>. Thêm (push) và lấy (pop) đều chỉ thực hiện ở <b>đỉnh</b>.' }); },
    ops: [
      { name: 'Push', cls: 'op', args: ['x'], fn: function (R, x, _, me) {
        var cap = R.order.length;
        if (isNaN(x)) return R.snap({ msg: 'Nhập giá trị x cần push.' });
        if (R.top === cap - 1) { R.snap({ line: 1, ptr: me.ptrs(R), msg: '<b>Ngăn xếp đầy</b> (top = MAX - 1 = ' + (cap - 1) + '), không push được.' }); return; }
        R.top++; R.vars = { top: R.top, x: x };
        R.snap({ line: 2, ptr: me.ptrs(R), msg: 'push(' + x + '): top++ → <b>top = ' + R.top + '</b>' });
        var id = R.newItem(x); R.order[R.top] = id;
        R.snap({ line: 3, icls: mk(id, 'newv'), ptr: me.ptrs(R), msg: 'a[top] = a[' + R.top + '] = <b>' + x + '</b>. Phần tử mới nằm trên đỉnh.' });
      } },
      { name: 'Pop', cls: 'op red', args: [], fn: function (R, _, __, me) {
        if (R.top === -1) { R.snap({ line: 6, msg: '<b>Ngăn xếp rỗng</b> (top = -1), không pop được.' }); return; }
        var v = R.v(R.top);
        R.vars = { top: R.top, x: v };
        R.snap({ line: 7, cls: mk(R.top, 'out'), ptr: me.ptrs(R), msg: 'pop(): x = a[top] = a[' + R.top + '] = <b>' + v + '</b>' });
        R.order[R.top] = null; R.top--; R.vars = { top: R.top, 'trả về': v };
        R.snap({ line: 8, ptr: me.ptrs(R), msg: 'top-- → <b>top = ' + R.top + '</b>. Trả về <b>' + v + '</b> (phần tử vào <b>sau cùng</b> ra <b>trước</b>).' });
      } }
    ]
  };

  INTER.queue = {
    title: 'Hàng đợi (Queue) cài đặt bằng mảng – FIFO',
    legend: ['newv', 'out'],
    cap: 7,
    code: [
      'void enqueue(Queue &q, int x) {',
      '  if (q.rear == MAX - 1) return; // đầy',
      '  q.rear++;',
      '  q.a[q.rear] = x;',
      '}',
      'int dequeue(Queue &q) {',
      '  if (q.front > q.rear) return -1; // rỗng',
      '  int x = q.a[q.front];',
      '  q.front++;',
      '  return x;',
      '}'
    ],
    ptrs: function (R) {
      var p = [];
      if (R.front <= R.order.length - 1) p.push({ s: R.front, t: 'front', c: 'found' });
      if (R.rear >= 0) p.push({ s: R.rear, t: 'rear', c: 'key' });
      return p;
    },
    init: function (R) { R.front = 0; R.rear = R.order.filter(Boolean).length - 1; R.vars = { front: R.front, rear: R.rear, MAX: R.order.length }; R.snap({ ptr: this.ptrs(R), msg: 'Thêm vào ở cuối (<b>rear</b>), lấy ra ở đầu (<b>front</b>). Vào trước – ra trước.' }); },
    ops: [
      { name: 'Enqueue', cls: 'op', args: ['x'], fn: function (R, x, _, me) {
        var cap = R.order.length;
        if (isNaN(x)) return R.snap({ msg: 'Nhập giá trị x cần thêm.' });
        if (R.rear === cap - 1) {
          R.snap({ line: 1, ptr: me.ptrs(R), msg: '<b>Hàng đợi đầy</b> (rear = MAX - 1).' + (R.front > 0 ? ' Dù đầu mảng còn <b>' + R.front + ' ô trống</b> nhưng không dùng lại được → hiện tượng <b>tràn giả</b>. Khắc phục bằng hàng đợi vòng.' : '') });
          return;
        }
        R.rear++; R.vars = { front: R.front, rear: R.rear, x: x };
        R.snap({ line: 2, ptr: me.ptrs(R), msg: 'enqueue(' + x + '): rear++ → <b>rear = ' + R.rear + '</b>' });
        var id = R.newItem(x); R.order[R.rear] = id;
        R.snap({ line: 3, icls: mk(id, 'newv'), ptr: me.ptrs(R), msg: 'a[rear] = a[' + R.rear + '] = <b>' + x + '</b>, xếp vào cuối hàng.' });
      } },
      { name: 'Dequeue', cls: 'op red', args: [], fn: function (R, _, __, me) {
        if (R.front > R.rear) { R.snap({ line: 6, ptr: me.ptrs(R), msg: '<b>Hàng đợi rỗng</b> (front &gt; rear), không lấy được.' }); return; }
        var v = R.v(R.front);
        R.vars = { front: R.front, rear: R.rear, x: v };
        R.snap({ line: 7, cls: mk(R.front, 'out'), ptr: me.ptrs(R), msg: 'dequeue(): x = a[front] = a[' + R.front + '] = <b>' + v + '</b>' });
        R.order[R.front] = null; R.front++; R.vars = { front: R.front, rear: R.rear, 'trả về': v };
        R.snap({ line: 8, ptr: me.ptrs(R), msg: 'front++ → <b>front = ' + R.front + '</b>. Trả về <b>' + v + '</b> (vào <b>trước</b> ra <b>trước</b>).' });
      } }
    ]
  };

  /* ---------------- Tiện ích ---------------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function hl(line) {
    var re = /(\/\/.*$)|\b(int|void|bool|float|char|return|for|while|if|else|true|false)\b|\b(\d+)\b|(Stack|Queue)\b/g, out = '', last = 0, m;
    while ((m = re.exec(line))) {
      out += esc(line.slice(last, m.index));
      if (m[1]) out += '<span class="cm">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="' + (/^(int|void|bool|float|char)$/.test(m[2]) ? 'ty' : 'kw') + '">' + m[2] + '</span>';
      else if (m[3]) out += '<span class="nu">' + m[3] + '</span>';
      else out += '<span class="ty">' + m[4] + '</span>';
      last = re.lastIndex;
    }
    return out + esc(line.slice(last));
  }
  function parseArr(s) {
    return String(s || '').split(/[\s,;]+/).filter(function (t) { return t !== ''; }).map(Number).filter(function (v) { return !isNaN(v); }).map(function (v) { return Math.round(v); });
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------------- Thành phần hiển thị ---------------- */
  function Viz(root) {
    this.root = root;
    this.algoName = root.dataset.algo;
    this.inter = INTER[this.algoName];
    this.alg = this.inter || ALG[this.algoName];
    if (!this.alg) { root.textContent = 'Không có mô phỏng: ' + this.algoName; return; }
    this.values = parseArr(root.dataset.array || '5 3 8 1 9 2');
    this.x = root.dataset.x != null ? Number(root.dataset.x) : null;
    this.cap = Number(root.dataset.cap) || (this.inter ? this.inter.cap : 0);
    this.speed = Number(root.dataset.speed) || 1100;
    this.cur = 0; this.timer = null; this.itemEls = {}; this.ptrEls = {};
    this.build();
    this.compute();
    var self = this;
    if (window.ResizeObserver) new ResizeObserver(function () { self.render(true); }).observe(this.stageWrap);
  }

  Viz.prototype.build = function () {
    var r = this.root, self = this, A = this.alg;
    r.innerHTML = '';
    r.classList.add('has-code');
    if (r.dataset.code === 'off') r.classList.add('code-hidden');
    var head = el('div', 'viz-head');
    head.appendChild(el('div', 'viz-title', '▶ Mô phỏng: ' + (r.dataset.title || A.title)));
    this.legendEl = el('div', 'viz-legend');
    head.appendChild(this.legendEl);
    r.appendChild(head);
    var body = el('div', 'viz-body'), left = el('div', 'viz-left');
    this.stageWrap = el('div', 'viz-stage-wrap');
    this.stage = el('div', 'viz-stage');
    this.stageWrap.appendChild(this.stage);
    left.appendChild(this.stageWrap);
    this.msgEl = el('div', 'viz-msg');
    left.appendChild(this.msgEl);
    this.varsEl = el('div', 'viz-vars');
    left.appendChild(this.varsEl);
    body.appendChild(left);
    this.codeEl = el('pre', 'viz-code');
    this.codeLines = A.code.map(function (ln) { var s = el('span', 'ln', hl(ln) || ' '); self.codeEl.appendChild(s); return s; });
    body.appendChild(this.codeEl);
    r.appendChild(body);

    var c = el('div', 'viz-ctrl');
    function btn(label, cls, fn, title) { var b = el('button', cls || '', label); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', fn); c.appendChild(b); return b; }
    this.bFirst = btn('⏮ Đầu', '', function () { self.stop(); self.go(0); }, 'Về bước đầu');
    this.bPrev = btn('◀ Lùi', '', function () { self.stop(); self.go(self.cur - 1); });
    this.bPlay = btn('▶ Chạy', 'primary', function () { self.toggle(); });
    this.bNext = btn('Tiến ▶', '', function () { self.stop(); self.go(self.cur + 1); });
    this.stepEl = el('span', 'step'); c.appendChild(this.stepEl);
    var sp = el('select'); [['Chậm', 1900], ['Vừa', 1100], ['Nhanh', 550]].forEach(function (o) {
      var op = el('option', '', o[0]); op.value = o[1]; if (o[1] === self.speed) op.selected = true; sp.appendChild(op);
    });
    sp.title = 'Tốc độ';
    sp.addEventListener('change', function () { self.speed = Number(sp.value); self.applySpeed(); });
    c.appendChild(sp);
    btn('{ } Code', '', function () { r.classList.toggle('code-hidden'); self.render(true); }, 'Ẩn / hiện mã nguồn');
    c.appendChild(el('span', 'sep'));

    if (this.inter) {
      var I = this.inter, inputs = {};
      ['x', 'vt'].forEach(function (k) {
        if (!I.ops.some(function (o) { return o.args.indexOf(k) >= 0; })) return;
        c.appendChild(el('label', '', k === 'x' ? 'x =' : 'vt ='));
        var inp = el('input', 'num'); inp.type = 'number'; inp.value = k === 'x' ? 10 : 1; inputs[k] = inp; c.appendChild(inp);
      });
      I.ops.forEach(function (o) {
        btn(o.name, o.cls, function () {
          var x = inputs.x ? Number(inputs.x.value) : NaN, vt = inputs.vt ? Number(inputs.vt.value) : NaN;
          if (inputs.x && inputs.x.value === '') x = NaN;
          if (inputs.vt && inputs.vt.value === '') vt = NaN;
          self.operate(o, x, vt);
          if (inputs.x && o.args.indexOf('x') >= 0) inputs.x.value = Math.floor(Math.random() * 90) + 10;
        });
      });
      btn('⟲ Làm lại', '', function () { self.stop(); self.compute(); });
    } else {
      this.inArr = el('input', 'arr'); this.inArr.value = this.values.join(' '); this.inArr.title = 'Dãy số (2–10 số nguyên, cách nhau bởi dấu cách)';
      c.appendChild(el('label', '', 'Dãy:'));
      c.appendChild(this.inArr);
      if (A.useX) {
        c.appendChild(el('label', '', 'x ='));
        this.inX = el('input', 'num'); this.inX.type = 'number'; this.inX.value = this.x; c.appendChild(this.inX);
      }
      btn('Áp dụng', '', function () { self.applyInput(false); });
      btn('🎲 Ngẫu nhiên', '', function () { self.applyInput(true); });
    }
    c.addEventListener('keydown', function (e) { e.stopPropagation(); });
    r.appendChild(c);
  };

  Viz.prototype.applyInput = function (random) {
    var v = parseArr(this.inArr.value);
    if (random) {
      var n = Math.min(Math.max(v.length || 6, 5), 9), seen = {};
      v = [];
      while (v.length < n) { var t = Math.floor(Math.random() * 90) + 1; if (!seen[t]) { seen[t] = 1; v.push(t); } }
      if (this.alg.useX) this.inX.value = Math.random() < 0.75 ? v[Math.floor(Math.random() * n)] : Math.floor(Math.random() * 90) + 1;
    }
    if (v.length < 2) { this.msgEl.innerHTML = 'Hãy nhập ít nhất 2 số, cách nhau bởi dấu cách.'; return; }
    if (v.length > 10) v = v.slice(0, 10);
    this.values = v;
    if (this.alg.useX) this.x = Number(this.inX.value);
    this.stop();
    this.compute();
  };

  Viz.prototype.compute = function () {
    var A = this.alg, vals = this.values.slice(), note = '';
    this.stage.innerHTML = ''; this.itemEls = {}; this.ptrEls = {};
    if (this.inter) {
      this.R = new Rec(vals, this.cap);
      A.init.call(A, this.R);
    } else {
      if (A.needSorted) {
        var s = sortedAsc(vals);
        if (s.join() !== vals.join()) note = ' <i>(Dãy nhập vào đã được sắp xếp tăng dần trước khi tìm nhị phân.)</i>';
        vals = s;
      }
      if (this.inArr) this.inArr.value = vals.join(' ');
      this.R = A.run(vals, this.x);
      if (note) this.R.frames[0].msg += note;
    }
    this.frames = this.R.frames;
    this.hasBuf = this.frames.some(function (f) { return f.buf; });
    var used = {};
    this.frames.forEach(function (f) { for (var k in f.cls) used[f.cls[k]] = 1; });
    var inter = !!this.inter;
    var leg = (A.legend || []).filter(function (k) { return used[k] || inter; });
    this.legendEl.innerHTML = leg.map(function (k) { return '<span><i style="background:' + LEGEND[k][1] + '"></i>' + LEGEND[k][0] + '</span>'; }).join('');
    this.cur = 0;
    this.render(false);
  };

  Viz.prototype.operate = function (op, x, vt) {
    this.stop();
    var start = this.frames.length;
    this.cur = this.frames.length - 1;
    op.fn(this.R, x, vt, this.alg);
    this.frames = this.R.frames;
    if (this.frames.length > start) { this.go(start); if (this.frames.length - 1 > start) this.play(); }
  };

  Viz.prototype.applySpeed = function () {
    this.root.style.setProperty('--viz-dur', Math.round(Math.min(650, this.speed * 0.55)) + 'ms');
  };

  Viz.prototype.go = function (k) {
    if (k < 0 || k >= this.frames.length) return;
    this.cur = k;
    this.render(false);
  };
  Viz.prototype.toggle = function () { if (this.timer) this.stop(); else this.play(); };
  Viz.prototype.play = function () {
    var self = this;
    if (this.cur >= this.frames.length - 1 && !this.inter) this.go(0);
    this.bPlay.innerHTML = '⏸ Dừng';
    clearTimeout(this.timer);
    this.timer = setTimeout(function tick() {
      if (self.cur >= self.frames.length - 1) { self.stop(); return; }
      self.go(self.cur + 1);
      self.timer = setTimeout(tick, self.speed);
    }, this.inter ? 350 : this.speed * 0.6);
  };
  Viz.prototype.stop = function () { clearTimeout(this.timer); this.timer = null; if (this.bPlay) this.bPlay.innerHTML = '▶ Chạy'; };

  Viz.prototype.render = function (instant) {
    if (!this.frames) return;
    var f = this.frames[this.cur], A = this.alg, self = this;
    this.applySpeed();
    var availW = this.stageWrap.clientWidth;
    if (!availW) return; // slide đang ẩn – sẽ vẽ lại khi hiện
    var cap = f.order.length, G = 12, W, H, pad = 18, vertical = !!A.vertical;
    var maxPtr = 1;
    var ptrCount = {};
    f.ptr.forEach(function (p) { var key = (p.row || 0) + ':' + p.s; ptrCount[key] = (ptrCount[key] || 0) + 1; maxPtr = Math.max(maxPtr, ptrCount[key]); });
    maxPtr = Math.max(maxPtr, 2);
    var geo = {};
    if (vertical) {
      W = 120; H = 50; G = 8;
      var top0 = A.lift ? H + 20 : 46;
      geo.w = Math.max(availW - 4, 320);
      geo.x0 = Math.round(geo.w / 2 - W / 2);
      geo.h = top0 + cap * (H + G) + 16;
      geo.pos = function (s) { return { x: geo.x0, y: top0 + (cap - 1 - s) * (H + G) }; };
    } else {
      W = Math.floor((availW - 2 * pad) / cap) - G;
      W = Math.max(34, Math.min(W, 70)); H = W;
      var lift = A.lift ? H + 22 : 14;
      var ptrH = maxPtr * 26 + 8;
      geo.w = Math.max(cap * (W + G) - G + 2 * pad, availW - 2);
      geo.x0 = Math.round((geo.w - (cap * (W + G) - G)) / 2);
      geo.row0 = lift;
      geo.row1 = lift + H + 20 + ptrH + 18;
      geo.h = (this.hasBuf ? geo.row1 + H + 20 + 40 : lift + H + 20 + ptrH) + 4;
      geo.pos = function (s, row) { return { x: geo.x0 + s * (W + G), y: row ? geo.row1 : geo.row0 }; };
    }
    this.stage.style.width = geo.w + 'px';
    this.stage.style.height = geo.h + 'px';

    // ô nền + chỉ số
    Array.prototype.slice.call(this.stage.querySelectorAll('.viz-slot,.viz-idx,.viz-rowlabel')).forEach(function (e) { e.remove(); });
    var frag = document.createDocumentFragment();
    var rng = f.range;
    var rows = this.hasBuf ? [0, 1] : [0];
    rows.forEach(function (row) {
      for (var s = 0; s < cap; s++) {
        var p = geo.pos(s, row), inR = rng && s >= rng[0] && s <= rng[1];
        var sl = el('div', 'viz-slot' + (inR ? ' in-range' : ''));
        sl.style.cssText = 'left:' + p.x + 'px;top:' + p.y + 'px;width:' + W + 'px;height:' + H + 'px';
        frag.appendChild(sl);
        var ix = el('div', 'viz-idx' + (inR ? ' in-range' : ''), (row ? 'tmp' : '') + '[' + s + ']');
        if (vertical) ix.style.cssText = 'left:' + (p.x - 54) + 'px;top:' + (p.y + H / 2 - 9) + 'px;width:48px;text-align:right';
        else ix.style.cssText = 'left:' + (p.x - 6) + 'px;top:' + (p.y + H + 3) + 'px;width:' + (W + 12) + 'px;font-size:' + (row ? 11 : 13) + 'px';
        frag.appendChild(ix);
      }
    });
    if (vertical) {
      var base = geo.pos(0);
      var fl = el('div', 'viz-rowlabel', '▔▔ đáy ▔▔');
      fl.style.cssText = 'left:' + base.x + 'px;top:' + (base.y + H + 4) + 'px;width:' + W + 'px;text-align:center';
      frag.appendChild(fl);
    }
    this.stage.appendChild(frag);

    // phần tử
    var where = {};
    f.order.forEach(function (id, s) { if (id) where[id] = { s: s, row: 0 }; });
    if (f.buf) f.buf.forEach(function (id, s) { if (id) where[id] = { s: s, row: 1 }; });
    if (f.lift) where[f.lift.id] = { s: f.lift.slot, row: 0, lift: true };
    var allIds = Object.keys(this.R.items);
    allIds.forEach(function (id) {
      var e = self.itemEls[id];
      var w = where[id];
      if (!e) {
        e = el('div', 'viz-item hidden', String(self.R.items[id]));
        e.dataset.hidden = '1';
        self.stage.appendChild(e);
        self.itemEls[id] = e;
      } else if (!e.parentNode) self.stage.appendChild(e);
      e.style.width = W + 'px'; e.style.height = H + 'px';
      e.style.fontSize = Math.round(vertical ? 22 : Math.max(15, W * 0.4)) + 'px';
      if (!w) {
        if (e.dataset.hidden !== '1') { e.className = 'viz-item hidden'; e.dataset.hidden = '1'; }
        return;
      }
      var p = geo.pos(w.s, w.row);
      var y = w.lift ? p.y - H - 14 : p.y;
      var cls = f.cls[id] || '';
      var dim = rng && w.row === 0 && !w.lift && (w.s < rng[0] || w.s > rng[1]) && cls !== 'sorted';
      var cn = 'viz-item' + (cls ? ' ' + cls : '') + (dim ? ' dim' : '');
      if (e.dataset.hidden === '1' || instant) {
        e.style.transition = 'none';
        e.style.left = p.x + 'px'; e.style.top = y + 'px';
        if (e.dataset.hidden === '1') { e.className = 'viz-item hidden'; }
        void e.offsetWidth;
        e.style.transition = '';
        e.dataset.hidden = '0';
      }
      e.style.left = p.x + 'px'; e.style.top = y + 'px';
      e.className = cn;
    });

    // con trỏ
    var seenPtr = {}, stackIdx = {};
    f.ptr.forEach(function (p) {
      var key = p.t + '|' + (p.row || 0);
      seenPtr[key] = 1;
      var e = self.ptrEls[key];
      if (!e) {
        e = el('div', 'viz-ptr' + (vertical ? ' side' : ''));
        self.stage.appendChild(e); self.ptrEls[key] = e;
        e.style.transition = 'none';
      }
      e.className = 'viz-ptr' + (vertical ? ' side' : '') + (p.c ? ' c-' + p.c : '');
      e.innerHTML = vertical ? '<span class="arr">◀</span><b>' + p.t + '</b>' : '<span class="arr">▲</span><b>' + p.t + '</b>';
      var pos = geo.pos(p.s, p.row || 0), sk = (p.row || 0) + ':' + p.s, n = stackIdx[sk] = (stackIdx[sk] || 0) + 1;
      if (vertical) { e.style.left = (pos.x + W + 10 + (n - 1) * 70) + 'px'; e.style.top = (pos.y + H / 2 - 12) + 'px'; e.style.width = 'auto'; }
      else { e.style.left = (pos.x - 20) + 'px'; e.style.width = (W + 40) + 'px'; e.style.top = (pos.y + H + 20 + (n - 1) * 26) + 'px'; }
      e.style.opacity = 1;
      void e.offsetWidth; e.style.transition = '';
    });
    Object.keys(this.ptrEls).forEach(function (k) { if (!seenPtr[k]) { self.ptrEls[k].remove(); delete self.ptrEls[k]; } });

    // thông tin
    this.msgEl.innerHTML = f.msg;
    var vh = '';
    for (var k in f.vars) vh += '<span>' + k + ' = ' + f.vars[k] + '</span>';
    for (k in f.stats) vh += '<span class="stat">' + k + ': ' + f.stats[k] + '</span>';
    this.varsEl.innerHTML = vh;
    this.codeLines.forEach(function (ln, i) { ln.classList.toggle('on', i === f.line); });
    this.stepEl.textContent = 'Bước ' + (this.cur + 1) + ' / ' + this.frames.length;
    this.bFirst.disabled = this.bPrev.disabled = this.cur === 0;
    this.bNext.disabled = this.cur >= this.frames.length - 1;
  };

  function initAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.viz'), function (e) {
      if (!e.__viz) e.__viz = new Viz(e);
    });
  }
  window.VizCTDL = { init: initAll, ALG: ALG, INTER: INTER };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
