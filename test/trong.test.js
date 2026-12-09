const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { personalReport } = require('../src/report');
// Test của giảng viên, viết từ tiêu chí hoàn thành: phần nào trống thì ghi "- Không có việc nào".
const now = new Date(2026, 11, 11, 17, 0);
const lines = name => personalReport(tasks, now, name).split('\n');
test('báo cáo riêng của Nam: phần Sắp đến hạn trống ghi Không có việc nào', () =>
  assert.deepStrictEqual(lines('Nam').slice(-2), ['Sắp đến hạn (thứ Bảy – thứ Hai):', '- Không có việc nào']));
test('báo cáo riêng của Bình: Quá hạn trống, Sắp đến hạn có việc của Bình', () =>
  assert.deepStrictEqual(lines('Bình').slice(1), ['Quá hạn: 0', '- Không có việc nào', 'Sắp đến hạn (thứ Bảy – thứ Hai):', '- Chuẩn bị demo · Bình · 14/12']));
