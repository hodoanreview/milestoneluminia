import { Lesson } from '@/content/types';

export const day25: Lesson = {
  id: 'day-25',
  orderLabel: '25',
  title: "Mini-project: Thiết kế Task Manager",
  estimatedMinutes: 35,
  objectives: [
    "Thiết kế model Task.",
    "Dùng union literal cho trạng thái.",
    "Chia code thành types, data và services.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Xác định model",
      content: "Task Manager quản lý id, title, mô tả tùy chọn, trạng thái và thời gian tạo. Trạng thái nên là union literal.",
      codeExample: "type TaskStatus = \"todo\" | \"in-progress\" | \"done\";\ninterface Task { id: string; title: string; description?: string; status: TaskStatus; createdAt: string; }",
      explanation: "Model là hợp đồng dữ liệu dùng chung giữa UI và logic.",
    },
    {
      id: 'sec-2',
      title: "Tách module",
      content: "Đặt kiểu trong types/task.ts, logic trong services/task-service.ts và dữ liệu mẫu trong data/seed.ts.",
      codeExample: "// types/task.ts\nexport type TaskStatus = \"todo\" | \"in-progress\" | \"done\";\nexport interface Task { id: string; title: string; status: TaskStatus; }",
      explanation: "Tách module sớm giúp tránh một file quá lớn.",
    },
  ],
  exercise: {
    title: "Khai báo model Task",
    instructions: "Tạo TaskStatus gồm todo, in-progress, done và interface Task gồm id, title, status, createdAt.",
    starterCode: "type TaskStatus = \"todo\" | \"in-progress\" | \"done\";\ninterface Task { id: string; title: string; status: TaskStatus; createdAt: string; }\nconst firstTask: Task = { id:\"1\", title:\"Learn TS\", status:\"todo\", createdAt:\"today\" };",
    hints: [
      "Đảm bảo đủ thuộc tính bắt buộc và status đúng union.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Object Task hợp lệ",
        assertion: "if (firstTask.status !== \"todo\" || firstTask.id !== \"1\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Vì sao TaskStatus nên là union literal?",
      options: [
        "Mọi chuỗi đều hợp lệ",
        "Giới hạn trạng thái hợp lệ",
        "Lưu ảnh",
        "Tạo database",
      ],
      correctIndex: 1,
      explanation: "Union literal giúp compiler từ chối trạng thái ngoài danh sách.",
    },
  ],
  summary: [
    "Thiết kế model trước khi viết CRUD.",
    "Dùng union literal cho các trạng thái hợp lệ.",
  ],
};
