import { Lesson } from '@/content/types';

export const day30: Lesson = {
  id: 'day-30',
  orderLabel: '30',
  title: "Tổng kết và đánh giá cuối khóa",
  estimatedMinutes: 45,
  objectives: [
    "Ôn khái niệm cốt lõi TypeScript.",
    "Áp dụng type, interface, union, generic và async.",
    "Đánh giá mini-project và hướng học tiếp.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Bản đồ kiến thức 30 ngày",
      content: "Bạn đã đi từ cách chạy JavaScript, biến, điều kiện, vòng lặp, hàm, object đến TypeScript: annotation, inference, union, interface, generics, utility types, type guard, module và async.",
      codeExample: "type Result<T> = { data: T; error?: string };\nasync function loadResult(): Promise<Result<string>> { return { data: \"TypeScript complete\" }; }",
      explanation: "Hãy lần theo kiểu dữ liệu từ đầu vào, qua xử lý, đến kết quả.",
    },
    {
      id: 'sec-2',
      title: "Tự đánh giá mini-project",
      content: "Kiểm tra Task Manager: thêm, xem, cập nhật, xóa, lọc, tìm kiếm, lưu và khôi phục. Đảm bảo validate dữ liệu và không dùng any tùy tiện.",
      codeExample: "// Checklist:\n// 1. CRUD hoạt động?\n// 2. Union giới hạn status?\n// 3. Input được validate?\n// 4. Dữ liệu được lưu?\n// 5. Code chia module và bật strict?",
      explanation: "Không cần thuộc mọi cú pháp; cần biết tra tài liệu, đọc lỗi và giải quyết vấn đề.",
    },
  ],
  exercise: {
    title: "Viết hàm groupByStatus",
    instructions: "Viết generic groupByStatus<T extends { status: string }>(items: T[]): Record<string,T[]> gom các phần tử theo status.",
    starterCode: "function groupByStatus<T extends { status: string }>(items: T[]): Record<string, T[]> {\n  const result: Record<string, T[]> = {};\n  for (const item of items) {\n    if (!result[item.status]) result[item.status] = [];\n    result[item.status].push(item);\n  }\n  return result;\n}",
    hints: [
      "Duyệt items; khởi tạo mảng nếu chưa có key; push item.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Nhóm phần tử chính xác theo status",
        assertion: "const grouped = groupByStatus([{status:\"todo\",id:1},{status:\"done\",id:2},{status:\"todo\",id:3}]); if (grouped.todo.length !== 2 || grouped.done.length !== 1) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Kiểu nào giúp tái sử dụng hàm mà vẫn giữ kiểu dữ liệu?",
      options: [
        "any",
        "Generics",
        "CSS",
        "enum",
      ],
      correctIndex: 1,
      explanation: "Generics giữ mối liên hệ kiểu giữa đầu vào và đầu ra.",
    },
  ],
  summary: [
    "TypeScript giúp phát hiện nhiều lỗi kiểu trước khi chạy.",
    "Tiếp tục học bằng cách đọc code thật và xây dự án.",
  ],
};
