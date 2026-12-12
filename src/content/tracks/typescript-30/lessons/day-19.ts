import { Lesson } from '@/content/types';

export const day19: Lesson = {
  id: 'day-19',
  orderLabel: '19',
  title: "Class và OOP cơ bản",
  estimatedMinutes: 30,
  objectives: [
    "Khai báo class, constructor, property và method.",
    "Hiểu public, private và protected.",
    "Biết implements và kế thừa cơ bản.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Class và constructor",
      content: "Class là khuôn mẫu tạo object có dữ liệu và hành vi. Constructor chạy khi tạo instance bằng new.",
      codeExample: "class User {\n  constructor(public name: string) {}\n  greet(): string { return `Hello ${this.name}`; }\n}\nconst user = new User(\"An\");",
      explanation: "this tham chiếu đến instance hiện tại.",
    },
    {
      id: 'sec-2',
      title: "Access modifier và implements",
      content: "public truy cập từ ngoài; private chỉ trong class; protected dùng trong class và lớp con. implements yêu cầu class tuân theo interface.",
      codeExample: "interface Printable { print(): string }\nclass Invoice implements Printable {\n  constructor(private total: number) {}\n  print(): string { return `Total: ${this.total}`; }\n}",
      explanation: "Dùng access modifier để giới hạn truy cập phù hợp.",
    },
  ],
  exercise: {
    title: "Tạo Counter",
    instructions: "Viết class Counter có private value bắt đầu bằng 0; increment tăng 1 và trả giá trị mới; getValue trả giá trị hiện tại.",
    starterCode: "class Counter {\n  private value = 0;\n  increment(): number { return this.value; }\n  getValue(): number { return this.value; }\n}",
    hints: [
      "Dùng this.value += 1 rồi return this.value.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Counter tăng và đọc giá trị đúng",
        assertion: "const c = new Counter(); if (c.increment() !== 1 || c.getValue() !== 1) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Từ khóa nào tạo instance từ class?",
      options: [
        "make",
        "new",
        "create",
        "this",
      ],
      correctIndex: 1,
      explanation: "new gọi constructor và tạo instance.",
    },
  ],
  summary: [
    "Class đóng gói dữ liệu và hành vi.",
    "Access modifier giới hạn quyền truy cập.",
  ],
};
