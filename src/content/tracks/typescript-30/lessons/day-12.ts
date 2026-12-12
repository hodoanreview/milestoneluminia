import { Lesson } from '@/content/types';

export const day12: Lesson = {
  id: 'day-12',
  orderLabel: '12',
  title: "Kiểu cho Function",
  estimatedMinutes: 30,
  objectives: [
    "Khai báo kiểu tham số và kiểu trả về.",
    "Hiểu void, optional và default parameter.",
    "Mô tả kiểu của một hàm.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Tham số và kiểu trả về",
      content: "Ghi kiểu cho tham số và kiểu trả về sau dấu hai chấm. TypeScript kiểm tra lời gọi hàm và kết quả.",
      codeExample: "function add(a: number, b: number): number {\n  return a + b;\n}",
      explanation: "Kiểu trả về giúp phát hiện hàm trả sai kiểu hoặc quên return.",
    },
    {
      id: 'sec-2',
      title: "Optional, default và function type",
      content: "Tham số có dấu ? là tùy chọn. Tham số default dùng giá trị mặc định. Function type mô tả hình dạng hàm.",
      codeExample: "function greet(name: string, prefix = \"Hello\"): string {\n  return `${prefix}, ${name}`;\n}\ntype MathOperation = (a: number, b: number) => number;",
      explanation: "Tham số optional nên đứng sau tham số bắt buộc.",
    },
  ],
  exercise: {
    title: "Tính phí dịch vụ",
    instructions: "Viết calculateFee(amount: number, rate?: number): number. Nếu rate bỏ qua, dùng 0.1.",
    starterCode: "function calculateFee(amount: number, rate?: number): number {\n  return 0;\n}",
    hints: [
      "Dùng rate ?? 0.1 rồi nhân với amount.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Tính đúng phí mặc định và phí truyền vào",
        assertion: "if (calculateFee(100) !== 10 || calculateFee(100, 0.2) !== 20) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Tham số optional được ký hiệu bằng gì?",
      options: [
        "!",
        "?",
        "*",
        "&",
      ],
      correctIndex: 1,
      explanation: "Dấu ? sau tên tham số cho biết có thể bỏ qua.",
    },
  ],
  summary: [
    "Khai báo kiểu tham số và kiểu trả về để hàm có hợp đồng rõ ràng.",
    "Dùng default parameter khi có giá trị mặc định hợp lý.",
  ],
};
