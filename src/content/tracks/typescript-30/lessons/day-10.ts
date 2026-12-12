import { Lesson } from '@/content/types';

export const day10: Lesson = {
  id: 'day-10',
  orderLabel: '10',
  title: "Kiểu dữ liệu nguyên thủy trong TypeScript",
  estimatedMinutes: 25,
  objectives: [
    "Khai báo string, number và boolean.",
    "Hiểu annotation và inference.",
    "Nhận biết void, null và undefined.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Khai báo kiểu nguyên thủy",
      content: "TypeScript dùng string, number và boolean để kiểm tra dữ liệu. Có thể ghi annotation hoặc để compiler tự suy luận.",
      codeExample: "let username: string = \"An\";\nlet age: number = 21;\nlet isActive: boolean = true;\nconst course = \"TypeScript\";",
      explanation: "Tên kiểu dùng chữ thường: string, number, boolean.",
    },
    {
      id: 'sec-2',
      title: "void, null và undefined",
      content: "void thường dùng cho hàm không trả về giá trị hữu ích. Với strictNullChecks, cần xử lý null và undefined rõ ràng.",
      codeExample: "function logMessage(message: string): void {\n  console.log(message);\n}\nlet selectedId: number | null = null;",
      explanation: "Bật strictNullChecks giúp tránh dùng null như giá trị chắc chắn tồn tại.",
    },
  ],
  exercise: {
    title: "Tạo hàm mô tả người dùng",
    instructions: "Viết formatUser(name: string, age: number, active: boolean): string trả về chuỗi mô tả người dùng.",
    starterCode: "function formatUser(name: string, age: number, active: boolean): string {\n  return \"\";\n}",
    hints: [
      "Dùng template literal và điều kiện cho active.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Tạo đúng chuỗi mô tả",
        assertion: "if (formatUser(\"An\", 20, true) !== \"An, 20 tuổi - đang hoạt động\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Kiểu nào dùng cho giá trị đúng/sai?",
      options: [
        "string",
        "number",
        "boolean",
        "void",
      ],
      correctIndex: 2,
      explanation: "boolean chỉ có true và false.",
    },
  ],
  summary: [
    "Dùng string, number, boolean cho kiểu nguyên thủy.",
    "Bật strictNullChecks để xử lý null/undefined.",
  ],
};
