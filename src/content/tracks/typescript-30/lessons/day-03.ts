import { Lesson } from '@/content/types';

export const day03: Lesson = {
  id: 'day-03',
  orderLabel: '03',
  title: "Kiểu dữ liệu JavaScript cơ bản",
  estimatedMinutes: 20,
  objectives: [
    "Nhận biết string, number, boolean, null và undefined.",
    "Dùng typeof để kiểm tra kiểu.",
    "Phân biệt null và undefined.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Các kiểu thường gặp",
      content: "Các kiểu thường gặp gồm string, number, boolean, undefined và null. Typeof trả về tên kiểu dưới dạng chuỗi.",
      codeExample: "const productName = \"Bàn gỗ\";\nconst price = 2500000;\nconst inStock = true;\nconsole.log(typeof productName, typeof price, typeof inStock);",
      explanation: "Lưu ý ngoại lệ lịch sử: typeof null trả về object.",
    },
    {
      id: 'sec-2',
      title: "null và undefined",
      content: "undefined thường xuất hiện khi biến chưa được gán; null thường biểu thị chủ ý không có giá trị.",
      codeExample: "let selected;\nconst selectedUser = null;\nconsole.log(selected, selectedUser);",
      explanation: "Hãy thống nhất cách dùng null và undefined trong dự án.",
    },
  ],
  exercise: {
    title: "Mô tả kiểu dữ liệu",
    instructions: "Viết describeValue(value: string | number | boolean): string trả về tên kiểu bằng typeof.",
    starterCode: "function describeValue(value: string | number | boolean): string {\n  return \"\";\n}",
    hints: [
      "Dùng typeof value và trả về trực tiếp kết quả.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Nhận diện đúng string, number, boolean",
        assertion: "if (describeValue(42) !== \"number\" || describeValue(\"TS\") !== \"string\" || describeValue(true) !== \"boolean\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "typeof 42 trả về gì?",
      options: [
        "number",
        "integer",
        "string",
        "object",
      ],
      correctIndex: 0,
      explanation: "JavaScript dùng number cho các giá trị số.",
    },
  ],
  summary: [
    "typeof giúp kiểm tra kiểu lúc chạy.",
    "null và undefined có ý nghĩa khác nhau.",
  ],
};
