import { Lesson } from '@/content/types';

export const day17: Lesson = {
  id: 'day-17',
  orderLabel: '17',
  title: "Utility Types: Partial, Pick, Omit, Record",
  estimatedMinutes: 30,
  objectives: [
    "Hiểu utility types tích hợp sẵn.",
    "Dùng Partial, Pick, Omit và Record.",
    "Giảm khai báo kiểu trùng lặp.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Partial, Pick và Omit",
      content: "Partial<T> biến mọi thuộc tính thành tùy chọn. Pick<T,K> chọn thuộc tính. Omit<T,K> loại thuộc tính.",
      codeExample: "type User = { id: string; name: string; email: string };\ntype UserUpdate = Partial<User>;\ntype UserCard = Pick<User, \"id\" | \"name\">;\ntype PublicUser = Omit<User, \"email\">;",
      explanation: "Utility types giúp tái sử dụng model gốc.",
    },
    {
      id: 'sec-2',
      title: "Record và Readonly",
      content: "Record<K,T> tạo object có key thuộc K và value thuộc T. Readonly<T> biến thuộc tính thành chỉ đọc ở mức type.",
      codeExample: "type Role = \"admin\" | \"member\";\nconst permissions: Record<Role, string[]> = { admin:[\"read\",\"write\"], member:[\"read\"] };",
      explanation: "Record hữu ích khi cần đảm bảo đủ các key trong tập xác định.",
    },
  ],
  exercise: {
    title: "Tạo kiểu cập nhật hồ sơ",
    instructions: "Tạo ProfileUpdate = Partial<Omit<Profile, \"id\">> để name và email tùy chọn, không cập nhật id.",
    starterCode: "interface Profile { id: string; name: string; email: string; }\ntype ProfileUpdate = Partial<Omit<Profile, \"id\">>;\nconst update: ProfileUpdate = { name: \"Bình\" };",
    hints: [
      "Omit loại id trước, Partial biến phần còn lại thành optional.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Kiểu cập nhật không chứa id",
        assertion: "const update: ProfileUpdate = { email: \"a@b.com\" }; if (\"id\" in update) throw new Error(\"Không được cập nhật id\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Utility type nào biến mọi thuộc tính thành optional?",
      options: [
        "Pick",
        "Partial",
        "Record",
        "Readonly",
      ],
      correctIndex: 1,
      explanation: "Partial<T> biến mọi thuộc tính trong T thành tùy chọn.",
    },
  ],
  summary: [
    "Utility types biến đổi kiểu đã có.",
    "Chọn Partial, Pick, Omit, Record theo đúng mục đích.",
  ],
};
