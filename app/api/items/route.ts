import fs from "fs/promises";
import path from "path";

// 定義旅遊紀錄的 TypeScript 介面
export interface TravelJournal {
  id: string;
  title: string;
  date: string;
  location: string;
  category: string;
  rating: number;
  content: string;
  imageUrl: string;
  createdAt: string;
}

// 定義資料檔案儲存路徑
const filePath = path.join(process.cwd(), "data", "data.json");

// 讀取資料的輔助函式
async function readData(): Promise<TravelJournal[]> {
  try {
    const fileContent = await fs.readFile(filePath, "utf-8");
    return JSON.parse(fileContent);
  } catch (error: any) {
    // 如果檔案或目錄不存在 (ENOENT)，自動建立並初始化為空陣列
    if (error.code === "ENOENT") {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, "[]", "utf-8");
      return [];
    }
    throw error;
  }
}

// 寫入資料的輔助函式
async function writeData(data: TravelJournal[]): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// 2. GET 方法 - 讀取 data.json 中的所有旅遊紀錄
export async function GET() {
  try {
    const data = await readData();
    return Response.json(data);
  } catch (error) {
    console.error("GET Error:", error);
    return Response.json({ error: "無法讀取資料" }, { status: 500 });
  }
}

// 3. POST 方法 - 新增旅遊紀錄並儲存至 data.json
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, date, location, category, rating, content, imageUrl } = body;

    // 基本欄位驗證
    if (!title || !date || !location || !category || !content) {
      return Response.json(
        { error: "缺少必要欄位（標題、日期、地點、分類、內容）" },
        { status: 400 }
      );
    }

    const data = await readData();

    // 建立新旅遊紀錄
    const newEntry: TravelJournal = {
      id: Date.now().toString(),
      title,
      date,
      location,
      category,
      rating: Number(rating) || 5,
      content,
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop",
      createdAt: new Date().toISOString(),
    };

    // 新增至陣列並寫入 JSON 檔案
    data.push(newEntry);
    await writeData(data);

    return Response.json(newEntry, { status: 201 });
  } catch (error) {
    console.error("POST Error:", error);
    return Response.json({ error: "無法新增資料" }, { status: 500 });
  }
}
