import { Lesson } from '@/content/types';

export const day13: Lesson = {
  id: 'day-13',
  orderLabel: '13',
  title: "Object Types, Optional và Readonly",
  estimatedMinutes: 30,
  objectives: [
    "Mô tả cấu trúc object bằng object type.",
    "Dùng optional property và readonly.",
    "Hiểu kiểm tra thuộc tính cơ bản.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Mô tả object",
      content: "Object type mô tả thuộc tính cần có và kiểu của từng thuộc tính.",
      codeExample: "function printUser(user: { name: string; age: number }): string {\n  return `${user.name} (${user.age})`;\n}",
      explanation: "Type object giúp IDE gợi ý tên thuộc tính và phát hiện lỗi chính tả.",
    },
    {
      id: 'sec-2',
      title: "Optional và readonly",
      content: "Dấu ? làm thuộc tính tùy chọn. readonly ngăn gán lại thuộc tính qua kiểu đó.",
      codeExample: "type Product = { readonly id: string; name: string; description?: string };\nconst product: Product = { id: \"p1\", name: \"Desk\" };",
      explanation: "readonly là bảo vệ ở mức type, không tự đóng băng object runtime.",
    },
  ],
  exercise: {
    title: "Tạo nhãn sản phẩm",
    instructions: "Tạo Product có id, name, price và description tùy chọn. Viết getProductLabel trả về `name - price`.",
    starterCode: "type Product = { id: string; name: string; price: number; description?: string };\nfunction getProductLabel(product: Product): string { return \"\"; }",
    hints: [
      "Dùng template literal.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Tạo đúng nhãn sản phẩm",
        assertion: "if (getProductLabel({id:\"1\",name:\"Desk\",price:100}) !== \"Desk - 100\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Dấu ? sau thuộc tính có ý nghĩa gì?",
      options: [
        "readonly",
        "Bắt buộc",
        "Tùy chọn",
        "private",
      ],
      correctIndex: 2,
      explanation: "Optional property có thể không xuất hiện trong object.",
    },
  ],
  summary: [
    "Object type mô tả cấu trúc dữ liệu.",
    "Optional và readonly diễn tả chính xác hơn ý nghĩa thuộc tính.",
  ],
};
