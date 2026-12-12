import { Lesson } from '@/content/types';

export const day26: Lesson = {
  id: 'day-26',
  orderLabel: '26',
  title: "Mini-project: Thêm và hiển thị Task",
  estimatedMinutes: 35,
  objectives: [
    "Viết hàm tạo Task.",
    "Sử dụng array lưu danh sách trong bộ nhớ.",
    "Viết hàm lấy danh sách.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Kiểu đầu vào khi tạo task",
      content: "Không nên yêu cầu người dùng truyền id và createdAt nếu hệ thống tự tạo. Dùng Pick và Partial để tạo NewTask.",
      codeExample: "type NewTask = Pick<Task, \"title\"> & Partial<Pick<Task, \"status\">>;",
      explanation: "Kiểu input nên phản ánh dữ liệu người gọi cần cung cấp.",
    },
    {
      id: 'sec-2',
      title: "Thêm và lấy danh sách",
      content: "addTask tạo id, thời gian và trạng thái mặc định rồi thêm vào mảng. getTasks trả danh sách hiện tại.",
      codeExample: "function addTask(input: NewTask): Task {\n  const task = { id: String(Date.now()), title: input.title, status: input.status ?? \"todo\", createdAt: new Date().toISOString() };\n  tasks.push(task); return task;\n}",
      explanation: "Đây là lưu trong bộ nhớ; refresh trang sẽ mất dữ liệu.",
    },
  ],
  exercise: {
    title: "Viết addTask",
    instructions: "Viết addTask(input: NewTask): Task tạo id, mặc định status todo và thêm task vào mảng.",
    starterCode: "type TaskStatus = \"todo\" | \"in-progress\" | \"done\";\ninterface Task { id:string; title:string; status:TaskStatus; createdAt:string; }\ntype NewTask = Pick<Task,\"title\"> & Partial<Pick<Task,\"status\">>;\nconst tasks: Task[] = [];\nfunction addTask(input: NewTask): Task {\n  const task: Task = { id:\"1\", title:input.title, status:input.status ?? \"todo\", createdAt:\"now\" };\n  tasks.push(task); return task;\n}",
    hints: [
      "Tạo object đủ bốn thuộc tính; dùng input.status ?? \"todo\".",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Thêm task và trạng thái mặc định",
        assertion: "const t = addTask({title:\"Learn\"}); if (t.status !== \"todo\" || tasks.length !== 1) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Mảng lưu Task nên có kiểu nào?",
      options: [
        "Task",
        "Task[]",
        "string",
        "unknown",
      ],
      correctIndex: 1,
      explanation: "Task[] mô tả mảng gồm các phần tử Task.",
    },
  ],
  summary: [
    "Dùng input type riêng cho thao tác tạo.",
    "addTask tạo và lưu task; getTasks trả danh sách.",
  ],
};
