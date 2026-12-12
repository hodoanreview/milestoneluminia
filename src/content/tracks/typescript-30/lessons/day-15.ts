import { Lesson } from '@/content/types';

export const day15: Lesson = {
  id: 'day-15',
  orderLabel: '15',
  title: "Generics cơ bản",
  estimatedMinutes: 30,
  objectives: [
    "Hiểu tái sử dụng hàm/kiểu mà không mất thông tin kiểu.",
    "Khai báo Generic Type Parameter <T>.",
    "Áp dụng ràng buộc extends.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Tại sao cần Generics?",
      content: "Nếu dùng any[] để lấy phần tử đầu tiên, bạn mất gợi ý kiểu. Generics <T> giữ nguyên kiểu đầu vào cho đầu ra.",
      codeExample: "function getFirst<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst firstNum = getFirst([10, 20, 30]);\nconst firstStr = getFirst([\"a\", \"b\"]);",
      explanation: "T đóng vai trò như biến chứa kiểu dữ liệu, được truyền vào lúc gọi hàm.",
    },
    {
      id: 'sec-2',
      title: "Ràng buộc Generic với extends",
      content: "Muốn T có ít nhất thuộc tính length, dùng T extends { length: number }.",
      codeExample: "function logLength<T extends { length: number }>(item: T): number {\n  return item.length;\n}\nlogLength(\"hello\");\nlogLength([1, 2, 3]);",
      explanation: "Ràng buộc extends cho phép truy cập an toàn thuộc tính đã cam kết.",
    },
  ],
  exercise: {
    title: "Viết hàm wrapInArray<T>",
    instructions: "Viết wrapInArray<T>(value: T): T[] nhận giá trị bất kỳ và trả về mảng chứa đúng một phần tử đó.",
    starterCode: "function wrapInArray<T>(value: T): T[] {\n  // Viết code tại đây\n  return [];\n}",
    hints: [
      "Chỉ cần trả về [value].",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "wrapInArray giữ đúng kiểu và giá trị đầu vào",
        assertion: "const a = wrapInArray(42); const b = wrapInArray(\"TS\"); if (a.length !== 1 || a[0] !== 42 || b[0] !== \"TS\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Ký hiệu <T> trong hàm generic có ý nghĩa gì?",
      options: [
        "Kiểu Text",
        "Type Parameter giữ kiểu đầu vào đến đầu ra",
        "Tuple",
        "Class tên T",
      ],
      correctIndex: 1,
      explanation: "<T> là Type Parameter giúp hàm linh hoạt nhưng vẫn an toàn kiểu.",
    },
  ],
  summary: [
    "Generics tái sử dụng code mà không đánh đổi bằng any.",
    "Có thể đặt ràng buộc cho Generic bằng extends.",
  ],
};
