import test from 'node:test';
import assert from 'node:assert/strict';

test('Fee calculation: computes net amount, balance, and partial payments accurately', () => {
  const baseAmount = 1200.00;
  const concessionPct = 20; // 20%
  const concessionAmount = (baseAmount * concessionPct) / 100;
  const netAmount = baseAmount - concessionAmount;

  assert.equal(concessionAmount, 240.00);
  assert.equal(netAmount, 960.00);

  // Partial payment of 500
  const payment1 = 500.00;
  const bal1 = netAmount - payment1;
  assert.equal(bal1, 460.00);
  assert.equal(bal1 > 0, true);

  // Second payment clearing balance
  const payment2 = 460.00;
  const bal2 = bal1 - payment2;
  assert.equal(bal2, 0.00);
});

test('Grading calculation: evaluates score percentages and assigns correct letter grades', () => {
  const gradingScale = [
    { grade: 'A+', min: 90 },
    { grade: 'A', min: 80 },
    { grade: 'B', min: 70 },
    { grade: 'C', min: 60 },
    { grade: 'D', min: 50 },
    { grade: 'F', min: 0 }
  ];

  const getGrade = (marks: number, max: number): { pct: number; grade: string; passed: boolean } => {
    const pct = Math.round((marks / max) * 100);
    const matched = gradingScale.find(s => pct >= s.min);
    return {
      pct,
      grade: matched ? matched.grade : 'F',
      passed: marks >= (max * 0.40)
    };
  };

  const r1 = getGrade(95, 100);
  assert.equal(r1.grade, 'A+');
  assert.equal(r1.passed, true);

  const r2 = getGrade(84, 100);
  assert.equal(r2.grade, 'A');

  const r3 = getGrade(73, 100);
  assert.equal(r3.grade, 'B');

  const r4 = getGrade(35, 100);
  assert.equal(r4.grade, 'F');
  assert.equal(r4.passed, false);
});

test('Permission evaluator: verifies role and granular capability checks', () => {
  const adminPermissions = ['student.read', 'student.create', 'fee.collect', 'exam.publish'];
  const teacherPermissions = ['student.read', 'attendance.mark', 'exam.manage', 'exam.publish'];
  const studentPermissions = ['student.read', 'attendance.read'];

  const hasAccess = (userRole: string, userPerms: string[], requiredPerm: string) => {
    if (userRole === 'ADMIN') return true;
    return userPerms.includes(requiredPerm);
  };

  assert.equal(hasAccess('ADMIN', adminPermissions, 'fee.collect'), true);
  assert.equal(hasAccess('TEACHER', teacherPermissions, 'exam.manage'), true);
  assert.equal(hasAccess('TEACHER', teacherPermissions, 'fee.collect'), false);
  assert.equal(hasAccess('STUDENT', studentPermissions, 'student.create'), false);
});
