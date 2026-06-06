"use client";

import React, { useState, useEffect } from "react";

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

// 預先準備的精美旅遊圖片清單，方便使用者點選隨機產生
const RANDOM_TRAVEL_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop", // 海灘
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&auto=format&fit=crop", // 湖畔小船
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&auto=format&fit=crop", // 山水仙境
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&auto=format&fit=crop", // 公路旅行
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop", // 地圖與指南針
  "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=800&auto=format&fit=crop", // 希臘聖托里尼
  "https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=800&auto=format&fit=crop", // 森林瀑布
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop", // 溫泉泳池
  "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=800&auto=format&fit=crop", // 翠綠森林
  "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&auto=format&fit=crop"  // 街角人文
];

export default function Home() {
  // 1. 狀態定義
  const [journals, setJournals] = useState<TravelJournal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("newest");

  // 彈窗開關狀態
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);
  const [selectedJournal, setSelectedJournal] = useState<TravelJournal | null>(null);

  // 編輯模式
  const [editingId, setEditingId] = useState<string | null>(null);

  // 表單資料狀態
  const [formTitle, setFormTitle] = useState<string>("");
  const [formDate, setFormDate] = useState<string>("");
  const [formLocation, setFormLocation] = useState<string>("");
  const [formCategory, setFormCategory] = useState<string>("景點");
  const [formRating, setFormRating] = useState<number>(5);
  const [formContent, setFormContent] = useState<string>("");
  const [formImageUrl, setFormImageUrl] = useState<string>("");

  // 提示訊息狀態
  const [toastMessage, setToastMessage] = useState<string>("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // 2. 串接 API：取得資料 (GET)
  const fetchJournals = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error("讀取資料失敗");
      const data = await res.json();
      setJournals(data);
    } catch (error) {
      console.error(error);
      showToast("無法載入旅遊紀錄，請重試", "error");
    } finally {
      setLoading(false);
    }
  };

  // 頁面載入時取得最新資料
  useEffect(() => {
    fetchJournals();
  }, []);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // 3. 表單送出 (新增透過 POST，編輯暫用前端更新以防 route.ts 被修改)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle.trim() || !formDate || !formLocation.trim() || !formContent.trim()) {
      showToast("請填寫所有必填欄位", "error");
      return;
    }

    const imageUrlValue = formImageUrl.trim() || RANDOM_TRAVEL_IMAGES[Math.floor(Math.random() * RANDOM_TRAVEL_IMAGES.length)];

    const payload = {
      title: formTitle,
      date: formDate,
      location: formLocation,
      category: formCategory,
      rating: formRating,
      content: formContent,
      imageUrl: imageUrlValue,
    };

    try {
      if (editingId) {
        // 編輯模式：由於 route.ts 目前僅提供 GET/POST，因此編輯先以前端 useState 暫存更新
        setJournals((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? {
                  ...item,
                  ...payload,
                }
              : item
          )
        );
        showToast("✨ 旅遊紀錄更新成功 (前端暫存)！");
      } else {
        // 新增模式：使用 POST 將資料寫入後端 JSON
        const res = await fetch("/api/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!res.ok) throw new Error("新增失敗");

        showToast("🎉 成功新增一筆旅遊紀錄！");
        
        // 新增成功後，重新取得最新資料以重新整理畫面
        await fetchJournals();
      }

      closeFormModal();
    } catch (error) {
      console.error(error);
      showToast("送出失敗，請重新嘗試", "error");
    }
  };

  // 4. 刪除旅遊紀錄 (由於 route.ts 不修改，刪除先以前端 useState 刪除更新)
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // 避免觸發點擊卡片開啟詳情

    if (!confirm("確定要刪除這筆精彩的回憶嗎？刪除後無法復原喔！")) {
      return;
    }

    setJournals((prev) => prev.filter((item) => item.id !== id));
    showToast("🗑️ 成功刪除該筆旅遊紀錄 (前端暫存)！");

    if (selectedJournal?.id === id) {
      setIsDetailsOpen(false);
    }
  };

  // 5. 彈窗控制
  const openCreateModal = () => {
    setEditingId(null);
    setFormTitle("");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormLocation("");
    setFormCategory("景點");
    setFormRating(5);
    setFormContent("");
    setFormImageUrl("");
    setIsFormOpen(true);
  };

  const openEditModal = (journal: TravelJournal, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(journal.id);
    setFormTitle(journal.title);
    setFormDate(journal.date);
    setFormLocation(journal.location);
    setFormCategory(journal.category);
    setFormRating(journal.rating);
    setFormContent(journal.content);
    setFormImageUrl(journal.imageUrl);
    setIsFormOpen(true);
  };

  const closeFormModal = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  const openDetailsModal = (journal: TravelJournal) => {
    setSelectedJournal(journal);
    setIsDetailsOpen(true);
  };

  // 隨機選取一張美圖
  const handleRandomImage = () => {
    const randomIndex = Math.floor(Math.random() * RANDOM_TRAVEL_IMAGES.length);
    setFormImageUrl(RANDOM_TRAVEL_IMAGES[randomIndex]);
    showToast("📸 已隨機套用一張精美封面圖！");
  };

  // 6. 搜尋、篩選與排序邏輯
  const filteredJournals = journals
    .filter((item) => {
      // 搜尋關鍵字：標題、地點、內容
      const matchKeyword =
        item.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.location.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        item.content.toLowerCase().includes(searchKeyword.toLowerCase());
      
      // 分類篩選
      const matchCategory = selectedCategory === "All" || item.category === selectedCategory;

      return matchKeyword && matchCategory;
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      if (sortBy === "rating-desc") {
        return b.rating - a.rating;
      }
      if (sortBy === "rating-asc") {
        return a.rating - b.rating;
      }
      return 0;
    });

  // 7. 計算統計數據 (Stats Dashboard)
  const totalCount = journals.length;
  const avgRating = totalCount
    ? (journals.reduce((sum, item) => sum + item.rating, 0) / totalCount).toFixed(1)
    : "0.0";
  const categoryCounts = journals.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // 找出最常去的分類
  let topCategory = "無";
  let maxCatCount = 0;
  Object.entries(categoryCounts).forEach(([cat, count]) => {
    if (count > maxCatCount) {
      maxCatCount = count;
      topCategory = cat;
    }
  });

  return (
    <div className="flex flex-col flex-1 bg-slate-50 text-slate-800 font-sans antialiased min-h-screen selection:bg-indigo-150 selection:text-indigo-900">
      {/* Toast 提示通知 */}
      {toastMessage && (
        <div
          id="toast-notification"
          className={`fixed top-6 right-6 z-55 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-xl shadow-slate-200/50 border backdrop-blur-md transition-all duration-300 transform translate-y-0 ${
            toastType === "success"
              ? "bg-emerald-50/95 text-emerald-800 border-emerald-200/70"
              : "bg-rose-50/95 text-rose-800 border-rose-200/70"
          }`}
        >
          <span className="text-lg">{toastType === "success" ? "✨" : "⚠️"}</span>
          <p className="text-sm font-semibold tracking-wide">{toastMessage}</p>
        </div>
      )}

      {/* 頁首 / 導覽列 */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md shadow-sm shadow-slate-100/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">✈️</span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-650 via-purple-650 to-pink-650 bg-clip-text text-transparent sm:text-2xl">
                我的旅遊足跡
              </h1>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">記錄青春、地圖與那些美好的時光</p>
            </div>
          </div>
          <button
            id="btn-add-new"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 shadow-md shadow-purple-200 hover:shadow-lg hover:shadow-purple-300 hover:scale-[1.03] active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>撰寫紀錄</span>
          </button>
        </div>
      </header>

      {/* 主內容區 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* 1. 數據統計儀表板 (Stats Cards) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-350 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-2xl group-hover:scale-105 transition-transform duration-350">
              🗺️
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold tracking-wider">總旅程次數</p>
              <h3 className="text-2xl font-extrabold text-indigo-600 mt-0.5">{totalCount} 次</h3>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-amber-100 transition-all duration-350 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-500 text-2xl group-hover:scale-105 transition-transform duration-350">
              ⭐
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold tracking-wider">平均旅遊評價</p>
              <h3 className="text-2xl font-extrabold text-amber-500 mt-0.5">{avgRating} / 5.0</h3>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-purple-100 transition-all duration-350 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 text-2xl group-hover:scale-105 transition-transform duration-350">
              🏷️
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold tracking-wider">最愛分類項目</p>
              <h3 className="text-2xl font-extrabold text-purple-600 mt-0.5">{topCategory}</h3>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-rose-100 transition-all duration-350 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 text-2xl group-hover:scale-105 transition-transform duration-350">
              📅
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold tracking-wider">最新探索日期</p>
              <h3 className="text-lg font-extrabold text-rose-500 mt-0.5 truncate max-w-[140px]">
                {journals.length > 0
                  ? [...journals].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0].date
                  : "尚未開始"}
              </h3>
            </div>
          </div>
        </section>

        {/* 2. 搜尋與篩選控制區 (Filter Bar) */}
        <section className="bg-white border border-slate-200/60 rounded-2xl p-5 mb-8 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
          {/* 搜尋框 */}
          <div className="relative w-full lg:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              id="search-input"
              type="text"
              placeholder="搜尋標題、地點或日記心得..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all text-slate-800"
            />
          </div>

          {/* 篩選與排序 */}
          <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
            {/* 分類篩選按鈕 */}
            <div className="flex flex-wrap bg-slate-100/80 border border-slate-200/35 p-1 rounded-xl w-full sm:w-auto justify-start sm:justify-center">
              {["All", "景點", "美食", "住宿", "其他"].map((cat) => (
                <button
                  key={cat}
                  id={`filter-cat-${cat}`}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-white text-indigo-650 shadow-sm border border-slate-200/30"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/50"
                  }`}
                >
                  {cat === "All" ? "全部" : cat}
                </button>
              ))}
            </div>

            {/* 排序選單 */}
            <div className="relative flex-1 sm:flex-initial w-full sm:w-auto">
              <select
                id="filter-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
              >
                <option value="newest">最新發布</option>
                <option value="rating-desc">評分：由高到低</option>
                <option value="rating-asc">評分：由低到高</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3. 旅遊紀錄卡片列表 (Grid) */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400 gap-4">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-semibold tracking-wide text-slate-500">正在載入專屬的旅遊紀錄...</p>
          </div>
        ) : filteredJournals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-dashed border-slate-200 rounded-3xl p-8 shadow-sm">
            <span className="text-5xl mb-4 opacity-70">🏜️</span>
            <h3 className="text-lg font-bold text-slate-700">目前沒有旅遊紀錄</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-sm leading-relaxed">
              {searchKeyword || selectedCategory !== "All"
                ? "沒有符合搜尋或篩選條件的紀錄，試試其他關鍵字吧！"
                : "點擊右上角的「撰寫紀錄」按鈕，寫下你的第一趟美好旅程吧！"}
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredJournals.map((item) => (
              <article
                key={item.id}
                onClick={() => openDetailsModal(item)}
                className="group relative flex flex-col bg-white border border-slate-100 rounded-2xl overflow-hidden hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer shadow-sm animate-fade-in"
              >
                {/* 封面圖片 */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {/* 分類標籤 */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider bg-white/95 border border-slate-200/40 text-indigo-650 backdrop-blur-md uppercase shadow-sm">
                    {item.category}
                  </span>

                  {/* 星等評分 */}
                  <div className="absolute bottom-3 right-3 flex gap-0.5 bg-white/95 border border-slate-200/40 px-2 py-1 rounded-lg backdrop-blur-md shadow-sm">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <span
                        key={index}
                        className={`text-xs ${
                          index < item.rating ? "text-amber-400" : "text-slate-200"
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                {/* 卡片內容 */}
                <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2.5 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span>{item.date}</span>
                      </div>
                      <div className="flex items-center gap-1 text-slate-500">
                        <svg className="w-3.5 h-3.5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="truncate max-w-[120px]">{item.location}</span>
                      </div>
                    </div>

                    <h4 className="text-lg font-bold text-slate-800 group-hover:text-indigo-650 transition-colors line-clamp-1">
                      {item.title}
                    </h4>
                    <p className="text-sm text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                      {item.content}
                    </p>
                  </div>

                  {/* 動作按鈕 */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                    <button
                      id={`btn-edit-${item.id}`}
                      onClick={(e) => openEditModal(item, e)}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-400 transition-colors cursor-pointer"
                      title="編輯紀錄"
                    >
                      <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      id={`btn-delete-${item.id}`}
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-400 transition-colors cursor-pointer"
                      title="刪除紀錄"
                    >
                      <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      {/* 頁尾 */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-8 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 我的旅遊足跡. 期末專題作品 | Next.js 教練指導製作</p>
        </div>
      </footer>

      {/* 彈窗 A: 填寫表單彈窗 (新增/編輯) */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div
            id="form-modal"
            className="w-full max-w-xl bg-white border border-slate-100 rounded-3xl shadow-2xl overflow-hidden animate-scale-up"
          >
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? "✏️ 編輯旅遊回憶" : "📝 撰寫新旅程"}
              </h3>
              <button
                onClick={closeFormModal}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 標題 */}
                <div className="space-y-1.5">
                  <label htmlFor="input-title" className="block text-xs font-bold text-slate-655">
                    旅遊標題 <span className="text-pink-500 font-bold">*</span>
                  </label>
                  <input
                    id="input-title"
                    type="text"
                    required
                    placeholder="例如：熱血台北兩天一夜"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
                  />
                </div>

                {/* 日期 */}
                <div className="space-y-1.5">
                  <label htmlFor="input-date" className="block text-xs font-bold text-slate-655">
                    出發日期 <span className="text-pink-500 font-bold">*</span>
                  </label>
                  <input
                    id="input-date"
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 地點 */}
                <div className="space-y-1.5">
                  <label htmlFor="input-location" className="block text-xs font-bold text-slate-655">
                    地點/縣市 <span className="text-pink-500 font-bold">*</span>
                  </label>
                  <input
                    id="input-location"
                    type="text"
                    required
                    placeholder="例如：花蓮縣瑞穗鄉"
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
                  />
                </div>

                {/* 分類 */}
                <div className="space-y-1.5">
                  <label htmlFor="input-category" className="block text-xs font-bold text-slate-655">
                    分類標籤 <span className="text-pink-500 font-bold">*</span>
                  </label>
                  <select
                    id="input-category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
                  >
                    <option value="景點">景點 ⛰️</option>
                    <option value="美食">美食 🍜</option>
                    <option value="住宿">住宿 🏨</option>
                    <option value="其他">其他 🏷️</option>
                  </select>
                </div>
              </div>

              {/* 評分（互動式星星選擇器） */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-655">
                  旅遊評分 (推薦度)：<span className="text-indigo-600 font-bold">{formRating} 星</span>
                </label>
                <div className="flex gap-2 bg-slate-50 border border-slate-200/80 p-2.5 rounded-xl justify-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormRating(star)}
                      className="text-2xl transition-transform hover:scale-120 duration-150 focus:outline-none cursor-pointer"
                    >
                      <span className={star <= formRating ? "text-amber-400" : "text-slate-200"}>
                        ★
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 圖片連結 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="input-image-url" className="text-xs font-bold text-slate-655">
                    封面圖片網址 (可選)
                  </label>
                  <button
                    type="button"
                    onClick={handleRandomImage}
                    className="px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-100 hover:bg-indigo-100 text-[10px] font-bold text-indigo-600 transition-colors cursor-pointer"
                  >
                    ✨ 隨機生圖
                  </button>
                </div>
                <input
                  id="input-image-url"
                  type="url"
                  placeholder="可貼上公開的圖片連結，或使用右側按鈕自動生成"
                  value={formImageUrl}
                  onChange={(e) => setFormImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
                />
              </div>

              {/* 心得內容 */}
              <div className="space-y-1.5">
                <label htmlFor="input-content" className="block text-xs font-bold text-slate-655">
                  旅程心得日記 <span className="text-pink-500 font-bold">*</span>
                </label>
                <textarea
                  id="input-content"
                  required
                  rows={4}
                  placeholder="寫下你在這趟旅程中，看見的風景、吃到的美食，或是有趣的故事吧..."
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all resize-none leading-relaxed"
                />
              </div>

              {/* 表單提交/取消按鈕 */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  id="btn-cancel"
                  type="button"
                  onClick={closeFormModal}
                  className="px-5 py-2 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  id="btn-save"
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-lg shadow-purple-200"
                >
                  儲存回憶
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 彈窗 B: 詳細資料彈窗 (Details) */}
      {isDetailsOpen && selectedJournal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in">
          <div
            id="details-modal"
            className="w-full max-w-2xl bg-white border border-slate-100 rounded-3xl shadow-2xl overflow-hidden animate-scale-up"
          >
            {/* 頂部圖片 */}
            <div className="relative h-64 w-full bg-slate-100">
              <img
                src={selectedJournal.imageUrl}
                alt={selectedJournal.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setIsDetailsOpen(false)}
                className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full bg-white/90 hover:bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer text-sm shadow-md"
              >
                ✕
              </button>
              <span className="absolute bottom-4 left-4 px-3.5 py-1.5 rounded-full text-xs font-bold bg-indigo-600 text-white shadow-lg">
                {selectedJournal.category}
              </span>
            </div>

            {/* 本體細節 */}
            <div className="p-6 md:p-8 space-y-6">
              <div>
                {/* 地點與時間 */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-400 mb-2">
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>出發日期：{selectedJournal.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>旅遊地點：{selectedJournal.location}</span>
                  </div>
                </div>

                {/* 標題與評價 */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <h3 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-800">
                    {selectedJournal.title}
                  </h3>
                  <div className="flex gap-1 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl w-fit">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <span
                        key={index}
                        className={`text-sm ${
                          index < selectedJournal.rating ? "text-amber-400" : "text-slate-200"
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 心得 */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600">旅程故事點滴</h4>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 md:p-6 text-sm text-slate-650 leading-relaxed max-h-56 overflow-y-auto whitespace-pre-wrap">
                  {selectedJournal.content}
                </div>
              </div>

              {/* 底欄動作 */}
              <div className="pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span>紀錄建立時間：{new Date(selectedJournal.createdAt).toLocaleString("zh-TW")}</span>
                <div className="flex items-center gap-3">
                  <button
                    id="btn-detail-edit"
                    onClick={(e) => {
                      setIsDetailsOpen(false);
                      openEditModal(selectedJournal, e);
                    }}
                    className="flex items-center gap-1 px-4 py-2 rounded-xl text-slate-650 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 border border-slate-100 transition-colors font-semibold cursor-pointer"
                  >
                    編輯紀錄
                  </button>
                  <button
                    id="btn-detail-delete"
                    onClick={(e) => handleDelete(selectedJournal.id, e)}
                    className="flex items-center gap-1 px-4 py-2 rounded-xl text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100/50 border border-rose-100/30 transition-all font-semibold cursor-pointer"
                  >
                    刪除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
