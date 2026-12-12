import { Lesson } from '@/content/types';

export const day16: Lesson = {
  id: 'day-16',
  orderLabel: '16',
  title: "Generic Interface và keyof",
  estimatedMinutes: 30,
  objectives: [
    "Dùng generic trong interface và type alias.",
    "Dùng keyof để lấy key của kiểu.",
    "Ràng buộc generic bằng extends keyof.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Generic interface",
      content: "Interface có thể nhận type parameter để mô tả cấu trúc dùng lại với nhiều kiểu dữ liệu.",
      codeExample: "interface ApiResponse<T> { data: T; success: boolean; }\ntype User = { id: number; name: string };\nconst response: ApiResponse<User> = { data: {id:1,name:\"An\"}, success:true };",
      explanation: "ApiResponse<User> cho biết data chứa User.",
    },
    {
      id: 'sec-2',
      title: "Ràng buộc bằng keyof",
      content: "keyof T tạo union các key của T. K extends keyof T giúp chỉ nhận key tồn tại.",
      codeExample: "function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }\nconst user = { name: \"An\", age: 20 };",
      explanation: "T[K] giữ được kiểu chính xác của thuộc tính được chọn.",
    },
  ],
  exercise: {
    title: "Viết getProperty",
    instructions: "Viết getProperty<T, K extends keyof T>(obj, key) trả về đúng thuộc tính.",
    starterCode: "function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}\nconst book = { title: \"TS Basics\", pages: 120 };",
    hints: [
      "Dùng cú pháp obj[key]; constraint đã đảm bảo key hợp lệ.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Truy cập đúng thuộc tính generic",
        assertion: "if (getProperty({title:\"TS\",pages:120}, \"title\") !== \"TS\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "keyof T tạo ra kiểu gì?",
      options: [
        "Giá trị T",
        "Union các key của T",
        "Mảng T",
        "Class",
      ],
      correctIndex: 1,
      explanation: "keyof T tạo union các tên thuộc tính của T.",
    },
  ],
  summary: [
    "Generic dùng được trong function, interface và type alias.",
    "keyof kết hợp extends giúp truy cập thuộc tính an toàn.",
  ],
};
