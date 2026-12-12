import { Lesson } from '@/content/types';

export const day05: Lesson = {
  id: 'day-05',
  orderLabel: '05',
  title: "Câu điều kiện if / else",
  estimatedMinutes: 20,
  objectives: [
    "Dùng if, else if và else.",
    "Kết hợp điều kiện bằng toán tử logic.",
    "Viết logic phân loại dữ liệu.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Rẽ nhánh với if / else",
      content: "Câu lệnh điều kiện giúp chương trình chọn hành động dựa trên biểu thức boolean.",
      codeExample: "const score = 8;\nif (score >= 8) console.log(\"Giỏi\");\nelse if (score >= 6.5) console.log(\"Khá\");\nelse console.log(\"Cần cố gắng\");",
      explanation: "Các nhánh được kiểm tra từ trên xuống.",
    },
    {
      id: 'sec-2',
      title: "Kết hợp nhiều điều kiện",
      content: "Dùng && khi tất cả điều kiện phải đúng; dùng || khi chỉ cần một điều kiện đúng.",
      codeExample: "const age = 22;\nconst hasTicket = true;\nif (age >= 18 && hasTicket) console.log(\"Được vào\");",
      explanation: "Đặt tên biến boolean có ý nghĩa giúp điều kiện dễ đọc.",
    },
  ],
  exercise: {
    title: "Kiểm tra miễn phí vận chuyển",
    instructions: "Viết getShippingMessage(total: number): string. Nếu total >= 500000 trả về Free shipping, ngược lại Shipping fee applies.",
    starterCode: "function getShippingMessage(total: number): string {\n  return \"\";\n}",
    hints: [
      "Dùng if (total >= 500000).",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Phân loại đúng điều kiện vận chuyển",
        assertion: "if (getShippingMessage(500000) !== \"Free shipping\" || getShippingMessage(100) !== \"Shipping fee applies\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Biểu thức nào yêu cầu cả A và B đều đúng?",
      options: [
        "A || B",
        "A && B",
        "!A",
        "A ?? B",
      ],
      correctIndex: 1,
      explanation: "&& là toán tử AND.",
    },
  ],
  summary: [
    "Dùng if/else để mô tả các nhánh xử lý.",
    "Chia điều kiện phức tạp thành biểu thức dễ đọc.",
  ],
};
