import { Lesson } from '@/content/types';

export const day04: Lesson = {
  id: 'day-04',
  orderLabel: '04',
  title: "Toán tử và ép kiểu cơ bản",
  estimatedMinutes: 25,
  objectives: [
    "Sử dụng toán tử số học, so sánh và logic.",
    "Hiểu khác biệt == và ===.",
    "Nhận biết ép kiểu khi kết hợp chuỗi và số.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Toán tử số học và so sánh",
      content: "Toán tử số học gồm +, -, *, /, %. Toán tử so sánh trả về boolean. === so sánh cả giá trị lẫn kiểu.",
      codeExample: "const price = 120;\nconst quantity = 3;\nconsole.log(price * quantity);\nconsole.log(5 === \"5\");",
      explanation: "Ưu tiên === thay vì == để tránh ép kiểu ngầm.",
    },
    {
      id: 'sec-2',
      title: "Toán tử logic và chuyển kiểu",
      content: "&& là AND, || là OR, ! là NOT. Dùng Number() hoặc String() để chuyển kiểu tường minh.",
      codeExample: "console.log(true && false);\nconsole.log(Number(\"25\") + 5);\nconsole.log(\"25\" + 5);",
      explanation: "Chuyển đổi tường minh giúp kết quả dễ dự đoán.",
    },
  ],
  exercise: {
    title: "Tính tổng đơn hàng",
    instructions: "Viết calculateTotal(price: number, quantity: number): number trả về giá nhân số lượng.",
    starterCode: "function calculateTotal(price: number, quantity: number): number {\n  return 0;\n}",
    hints: [
      "Dùng toán tử nhân *.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Tính đúng tổng tiền",
        assertion: "if (calculateTotal(120, 3) !== 360) throw new Error(\"Sai tổng\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Toán tử nào so sánh cả giá trị và kiểu?",
      options: [
        "==",
        "===",
        "=",
        "!=",
      ],
      correctIndex: 1,
      explanation: "=== là so sánh nghiêm ngặt.",
    },
  ],
  summary: [
    "Ưu tiên === và !==.",
    "Dùng Number() hoặc String() khi cần chuyển kiểu rõ ràng.",
  ],
};
