import { Lesson } from '@/content/types';

export const day07: Lesson = {
  id: 'day-07',
  orderLabel: '07',
  title: "Hàm JavaScript",
  estimatedMinutes: 25,
  objectives: [
    "Khai báo hàm, tham số và giá trị trả về.",
    "Phân biệt function và arrow function.",
    "Tách chương trình thành các hàm nhỏ.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Hàm và return",
      content: "Hàm là khối lệnh có thể gọi lại. Tham số nhận dữ liệu; return gửi kết quả ra nơi gọi.",
      codeExample: "function add(a, b) { return a + b; }\nconsole.log(add(2, 3));",
      explanation: "Nếu không return, hàm trả về undefined.",
    },
    {
      id: 'sec-2',
      title: "Arrow function",
      content: "Arrow function là cú pháp hàm ngắn gọn, thường dùng cho callback.",
      codeExample: "const double = (value) => value * 2;\nconst isEven = (value) => value % 2 === 0;",
      explanation: "Hàm một biểu thức có thể bỏ ngoặc nhọn và return.",
    },
  ],
  exercise: {
    title: "Tính tiền sau giảm giá",
    instructions: "Viết calculateDiscount(price: number, percent: number): number trả về số tiền sau giảm giá.",
    starterCode: "function calculateDiscount(price: number, percent: number): number {\n  return 0;\n}",
    hints: [
      "Tiền giảm = price * percent / 100; kết quả = price - tiền giảm.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Tính đúng giá sau giảm",
        assertion: "if (calculateDiscount(100000, 10) !== 90000) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Từ khóa nào trả kết quả từ hàm?",
      options: [
        "console",
        "return",
        "break",
        "yield",
      ],
      correctIndex: 1,
      explanation: "return trả giá trị và kết thúc lần gọi hàm.",
    },
  ],
  summary: [
    "Hàm chia chương trình thành phần nhỏ có thể tái sử dụng.",
    "Dùng return để trả kết quả, không chỉ in console.",
  ],
};
