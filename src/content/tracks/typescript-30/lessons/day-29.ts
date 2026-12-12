import { Lesson } from '@/content/types';

export const day29: Lesson = {
  id: 'day-29',
  orderLabel: '29',
  title: "Kiểm thử, refactor và edge cases",
  estimatedMinutes: 35,
  objectives: [
    "Kiểm tra các trường hợp biên.",
    "Hiểu test thủ công và test tự động.",
    "Refactor mà không đổi hành vi.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Test case và edge case",
      content: "Ngoài luồng bình thường, hãy thử dữ liệu rỗng, id không tồn tại, từ khóa chỉ có khoảng trắng và dữ liệu sai định dạng.",
      codeExample: "function findTask(id: string): Task | undefined { return tasks.find(task => task.id === id); }\nif (findTask(\"missing\") !== undefined) throw new Error(\"Expected undefined\");",
      explanation: "Test cần đầu vào, hành động và kết quả mong đợi rõ ràng.",
    },
    {
      id: 'sec-2',
      title: "Refactor và strict typing",
      content: "Refactor cải thiện cấu trúc code mà không đổi kết quả. Đặt tên dễ hiểu, tách hàm một trách nhiệm và bỏ any không cần thiết.",
      codeExample: "function normalizeKeyword(keyword: string): string { return keyword.trim().toLowerCase(); }",
      explanation: "Hàm nhỏ dễ test và giảm lặp logic.",
    },
  ],
  exercise: {
    title: "Kiểm tra tiêu đề hợp lệ",
    instructions: "Viết isValidTitle(title: string): boolean trả true nếu title sau trim có ít nhất 3 ký tự.",
    starterCode: "function isValidTitle(title: string): boolean { return false; }",
    hints: [
      "Dùng title.trim().length >= 3.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Validate tiêu đề theo độ dài sau trim",
        assertion: "if (!isValidTitle(\"Desk\") || isValidTitle(\"  \") || isValidTitle(\"ab\")) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Edge case là gì?",
      options: [
        "Lỗi compiler",
        "Trường hợp biên hoặc ít gặp cần kiểm tra",
        "Một loại biến",
        "Một thư viện",
      ],
      correctIndex: 1,
      explanation: "Edge case là trường hợp biên như dữ liệu rỗng hoặc id không tồn tại.",
    },
  ],
  summary: [
    "Test cả luồng thành công và trường hợp biên.",
    "Refactor cải thiện cấu trúc nhưng giữ hành vi.",
  ],
};
