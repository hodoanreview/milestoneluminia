import { Lesson } from '@/content/types';

export const day14: Lesson = {
  id: 'day-14',
  orderLabel: '14',
  title: "Type Alias, Interface và Union",
  estimatedMinutes: 30,
  objectives: [
    "Tạo kiểu tái sử dụng bằng type và interface.",
    "Hiểu union type.",
    "Narrowing trước khi thao tác.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "type và interface",
      content: "type tạo bí danh cho kiểu bất kỳ, gồm union. interface thường mô tả hình dạng object và có thể extends.",
      codeExample: "interface User { id: string; name: string; }\ntype UserRole = \"admin\" | \"member\";\ntype Account = User & { role: UserRole };",
      explanation: "Chọn cách dễ đọc và thống nhất trong dự án.",
    },
    {
      id: 'sec-2',
      title: "Union và narrowing",
      content: "Union A | B cho phép giá trị thuộc một trong các kiểu. Kiểm tra kiểu trước khi dùng thành viên riêng của một nhánh.",
      codeExample: "function formatId(id: string | number): string {\n  if (typeof id === \"number\") return id.toFixed(0);\n  return id.toUpperCase();\n}",
      explanation: "typeof guard giúp compiler narrow kiểu trong từng nhánh.",
    },
  ],
  exercise: {
    title: "Kiểm tra quyền quản trị",
    instructions: "Khai báo Role = admin | member, interface Account có name và role. Viết canManage trả true khi role là admin.",
    starterCode: "type Role = \"admin\" | \"member\";\ninterface Account { name: string; role: Role; }\nfunction canManage(account: Account): boolean { return false; }",
    hints: [
      "So sánh account.role với admin.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Phân quyền admin chính xác",
        assertion: "if (!canManage({name:\"An\",role:\"admin\"}) || canManage({name:\"Bình\",role:\"member\"})) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Kiểu nào có thể mô tả union literal?",
      options: [
        "interface",
        "type alias",
        "class",
        "namespace",
      ],
      correctIndex: 1,
      explanation: "type alias có thể tạo union như admin | member.",
    },
  ],
  summary: [
    "type linh hoạt để đặt tên union và kiểu kết hợp.",
    "interface thường phù hợp để mô tả cấu trúc object.",
  ],
};
