interface Person { name: string; }
interface Graded { marks: number; getResult(): string; }
class Student implements Person, Graded {
  constructor(public name: string, public department: string, public marks: number) {}
  getResult(): string { return this.marks >= 50 ? 'Pass' : 'Fail'; }
}
class ScholarshipStudent extends Student {
  constructor(name: string, department: string, marks: number, public stipend: number) {
    super(name, department, marks);
  }
}
const students: Student[] = [
  new Student('Maya', 'Computing', 82),
  new Student('Arun', 'Design', 75),
  new ScholarshipStudent('Sara', 'Science', 91, 500)
];
function average(items: Student[]): number {
  if (!items.length) return 0;
  let sum = 0;
  for (const student of items) sum += student.marks;
  return sum / items.length;
}
const department: string = 'Computing';
const active: boolean = true;
const scores: number[] = students.map(s => s.marks);
for (const student of students) {
  console.log(student.name, student.department, student.marks, student.getResult());
  if (active && student.department === department) console.log('Department match');
}
console.log({ scores, average: average(students) });
